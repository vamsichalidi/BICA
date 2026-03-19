import { createClientFromRequest } from "npm:@base44/sdk";
import { PDFDocument, StandardFonts, rgb } from "npm:pdf-lib";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Auth check
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse input — works for both direct invocation and entity automation trigger
    let orderId: string;
    const body = await req.json().catch(() => ({}));

    // Automation trigger sends the full entity record; direct call sends { orderId }
    if (body?.orderId) {
      orderId = body.orderId;
    } else if (body?.id && body?.orderNo) {
      // Automation payload — only proceed if paymentStatus is "paid"
      if (body.paymentStatus !== "paid") {
        return Response.json({ ok: false, skipped: "paymentStatus is not paid" });
      }
      orderId = body.id;
    } else {
      return Response.json({ error: "orderId is required" }, { status: 400 });
    }

    // Fetch the ServiceOrder
    const order = await base44.entities.ServiceOrder.get(orderId);
    if (!order) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }

    // Fetch related entities in parallel
    const [customer, vehicle, combo] = await Promise.all([
      base44.entities.Customer.get(order.customerId).catch(() => null),
      base44.entities.Vehicle.get(order.vehicleId).catch(() => null),
      base44.entities.ServiceCombo.get(order.serviceComboId).catch(() => null),
    ]);

    // ── Build PDF ──────────────────────────────────────────────────────────
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4
    const { width, height } = page.getSize();

    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontReg  = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const BLUE   = rgb(0, 0.227, 0.439); // #003A70
    const YELLOW = rgb(1, 0.82, 0);       // #FFD100
    const BLACK  = rgb(0, 0, 0);
    const GRAY   = rgb(0.42, 0.42, 0.42);
    const WHITE  = rgb(1, 1, 1);

    let y = height - 40;

    // Header bar
    page.drawRectangle({ x: 0, y: height - 80, width, height: 80, color: BLUE });
    page.drawText("BICA", { x: 40, y: height - 55, size: 26, font: fontBold, color: YELLOW });
    page.drawText("Payment Receipt", { x: 40, y: height - 72, size: 11, font: fontReg, color: WHITE });
    page.drawText("Non-GST Receipt", { x: width - 130, y: height - 60, size: 10, font: fontReg, color: WHITE });

    y = height - 110;

    // Receipt meta row
    const receiptDate = order.updated_date
      ? new Date(order.updated_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
      : new Date(order.created_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

    page.drawText(`Receipt No: ${order.orderNo}`, { x: 40, y, size: 10, font: fontBold, color: BLACK });
    page.drawText(`Date: ${receiptDate}`, { x: width - 200, y, size: 10, font: fontReg, color: BLACK });

    y -= 8;
    page.drawLine({ start: { x: 40, y }, end: { x: width - 40, y }, thickness: 0.5, color: GRAY });
    y -= 20;

    // Section helper
    const drawSection = (title: string) => {
      page.drawText(title.toUpperCase(), { x: 40, y, size: 8, font: fontBold, color: BLUE });
      y -= 6;
      page.drawLine({ start: { x: 40, y }, end: { x: width - 40, y }, thickness: 0.3, color: BLUE });
      y -= 14;
    };

    const drawRow = (label: string, value: string, bold = false) => {
      page.drawText(label, { x: 40, y, size: 9, font: fontReg, color: GRAY });
      page.drawText(value || "—", { x: 200, y, size: 9, font: bold ? fontBold : fontReg, color: BLACK });
      y -= 16;
    };

    // Customer
    drawSection("Customer Details");
    drawRow("Name", customer?.fullName || "—");
    drawRow("Phone", customer?.phone || "—");
    if (customer?.email) drawRow("Email", customer.email);
    y -= 6;

    // Vehicle
    drawSection("Vehicle Details");
    drawRow("Type", vehicle?.vehicleType ? vehicle.vehicleType.charAt(0).toUpperCase() + vehicle.vehicleType.slice(1) : "—");
    drawRow("Registration", vehicle?.registrationNumber || "—");
    drawRow("Make / Model", [vehicle?.make, vehicle?.model, vehicle?.variant].filter(Boolean).join(" ") || "—");
    drawRow("Fuel / CC", vehicle?.fuelOrCc || "—");
    y -= 6;

    // Service
    drawSection("Service Details");
    drawRow("Service Combo", combo?.comboName || order.serviceComboId || "—");
    drawRow("Service Mode", order.serviceMode === "home" ? "Home Service" : "Garage / Drop-in");
    y -= 6;

    // Amounts
    drawSection("Amount Breakdown");
    drawRow("Subtotal", `${order.currency || "INR"} ${(order.subtotal || 0).toLocaleString("en-IN")}`);
    if ((order.homeFee || 0) > 0) {
      drawRow("Home Service Fee", `${order.currency || "INR"} ${order.homeFee.toLocaleString("en-IN")}`);
    }

    // Total box
    y -= 4;
    page.drawRectangle({ x: 38, y: y - 4, width: width - 76, height: 26, color: BLUE, borderRadius: 2 });
    page.drawText("TOTAL", { x: 50, y: y + 6, size: 11, font: fontBold, color: WHITE });
    page.drawText(
      `${order.currency || "INR"} ${(order.totalAmount || 0).toLocaleString("en-IN")}`,
      { x: width - 180, y: y + 6, size: 13, font: fontBold, color: YELLOW }
    );
    y -= 36;

    // Payment status badge
    const statusColor = order.paymentStatus === "paid" ? rgb(0.1, 0.6, 0.3) : rgb(0.8, 0.4, 0);
    page.drawText(`Payment Status: ${(order.paymentStatus || "pending").toUpperCase()}`, {
      x: 40, y, size: 10, font: fontBold, color: statusColor
    });
    y -= 30;

    // Footer
    page.drawLine({ start: { x: 40, y }, end: { x: width - 40, y }, thickness: 0.5, color: GRAY });
    y -= 16;
    page.drawText("This is a non-GST receipt.", { x: 40, y, size: 9, font: fontReg, color: GRAY });
    page.drawText("Thank you for choosing BICA!", { x: 40, y: y - 14, size: 9, font: fontReg, color: GRAY });

    const pdfBytes = await pdfDoc.save();

    // ── Upload PDF ─────────────────────────────────────────────────────────
    const blob = new Blob([pdfBytes], { type: "application/pdf" });
    const formData = new FormData();
    formData.append("file", blob, `receipt-${order.orderNo}.pdf`);

    const uploadResult = await base44.integrations.Core.UploadFile({ file: blob });
    const receiptPdfUrl = uploadResult?.file_url || null;
    const receiptPdfFileId = uploadResult?.file_id || null;

    // Save back to ServiceOrder
    await base44.entities.ServiceOrder.update(orderId, {
      receiptPdfUrl,
      receiptPdfFileId,
    });

    return Response.json({ ok: true, receiptPdfUrl, receiptPdfFileId });
  } catch (err) {
    console.error("generateReceiptPdf error:", err);
    return Response.json({ error: String(err) }, { status: 500 });
  }
});