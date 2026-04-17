import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const RCPRO_API_KEY = Deno.env.get('RCPRO_API_KEY');

function normalizeReg(reg) {
  return String(reg || '').trim().toUpperCase().replace(/[\s\-]/g, '');
}

function mapVehicleClass(vehicleClass) {
  if (!vehicleClass) return 'car';
  const vc = vehicleClass.toUpperCase();
  return (vc.includes('MOTOR CYCLE') || vc.includes('M-CYCLE') || vc.includes('MCYCLE') || vc.includes('MOTORCYCLE') || vc.includes('SCOOTER') || vc.includes('2WN') || vc.includes('TWO WHEEL')) ? 'bike' : 'car';
}

function extractYear(manufacturingDate) {
  if (!manufacturingDate) return null;
  // Try parsing as date string e.g. "2020-05-01" or "May 2020" or "2020"
  const match = String(manufacturingDate).match(/\b(19|20)\d{2}\b/);
  if (match) return parseInt(match[0]);
  const d = new Date(manufacturingDate);
  if (!isNaN(d.getFullYear())) return d.getFullYear();
  return null;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    let body = {};
    try { body = await req.json(); } catch (_) {}

    const rawReg = String(body.reg || body.registration || '').trim();
    if (!rawReg) {
      return Response.json({ ok: false, reason: 'MISSING_REG' }, { status: 400 });
    }

    const reg = normalizeReg(rawReg);
    if (reg.length < 4 || reg.length > 12) {
      return Response.json({ ok: false, reason: 'INVALID_FORMAT' }, { status: 400 });
    }

    // 1. Check DB cache first
    try {
      const cached = await base44.asServiceRole.entities.VehicleLookup.filter({
        registration_normalized: reg
      });
      if (cached && cached.length > 0) {
        const c = cached[0];
        return Response.json({
          ok: true,
          cached: true,
          reg: reg,
          make: c.make,
          model: c.model,
          fuel: c.fuel_type,
          engine_cc: c.engine_cc,
          year: c.registration_year,
          type: c.vehicle_type || 'car',
        });
      }
    } catch (cacheErr) {
      console.warn('[VehicleLookup] Cache read error:', cacheErr.message);
    }

    // 2. Call RC Pro API
    if (!RCPRO_API_KEY) {
      return Response.json({ ok: false, reason: 'NOT_CONFIGURED' }, { status: 503 });
    }

    const url = `https://api.cuvora.com/car/partner/vehicle/search/v3?apiTag=RC_PRO&vehicle_num=${encodeURIComponent(reg)}`;
    let apiRes;
    try {
      apiRes = await fetch(url, {
        headers: { 'x-api-key': RCPRO_API_KEY }
      });
    } catch (err) {
      console.error('[VehicleLookup] Fetch error:', err.message);
      return Response.json({ ok: false, reason: 'NETWORK_ERROR' });
    }

    let data;
    try {
      data = await apiRes.json();
    } catch (_) {
      return Response.json({ ok: false, reason: 'PARSE_FAILED' });
    }

    console.log('[VehicleLookup] RC Pro response:', JSON.stringify(data).substring(0, 600));

    if (!apiRes.ok || !data) {
      return Response.json({ ok: false, reason: 'API_ERROR' });
    }

    // RC Pro wraps result in data.data or data directly
    const v = data.data || data;

    // Log full API payload so we can verify actual field names
    console.log('[VehicleLookup] Vehicle API Response:', JSON.stringify(v));

    const make = v.vehicleManufacturerName || v.manufacturer || v.make || null;
    const model = v.model || null;

    // Fuel: RC Pro uses 'type' for fuel (PETROL/DIESEL); also handle other key variants
    const fuel =
      v.fuel ||
      v.fuel_type ||
      v.fuelType ||
      v.type ||
      null;

    // Engine CC: try all known key variants, strip non-numeric chars (e.g. "1197cc" → 1197)
    const rawCC =
      v.vehicleCubicCapacity ||
      v.cubicCapacity ||
      v.cubic_capacity ||
      v.engineCapacity ||
      v.engine_capacity ||
      v.cc ||
      null;
    const engine_cc = rawCC ? (parseInt(String(rawCC).replace(/[^0-9]/g, ''), 10) || null) : null;

    const year = extractYear(v.vehicleManufacturingMonthYear || v.manufacturingDate || v.manufacturing_date || v.mfg_date || v.regDate);
    const type = mapVehicleClass(v.vehicleClass || v.vehicle_class || v.vehicle_type);

    if (!make && !model) {
      return Response.json({ ok: false, reason: 'NO_DATA' });
    }

    // 3. Cache result
    try {
      await base44.asServiceRole.entities.VehicleLookup.create({
        registration_raw: rawReg,
        registration_normalized: reg,
        make,
        model,
        registration_year: year,
        fuel_type: fuel,
        engine_cc: engine_cc,
        vehicle_type: type,
        source: 'rcpro',
      });
    } catch (saveErr) {
      console.warn('[VehicleLookup] Cache save failed:', saveErr.message);
    }

    return Response.json({
      ok: true,
      cached: false,
      reg,
      make,
      model,
      fuel,
      engine_cc,
      year,
      type,
    });

  } catch (err) {
    console.error('[VehicleLookup] Unhandled error:', err.message);
    return Response.json({ ok: false, reason: 'SERVER_ERROR' });
  }
});