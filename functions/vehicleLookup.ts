import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const REGCHECK_USERNAME = Deno.env.get("REGCHECK_API_USERNAME");

function normalizeReg(reg) {
  return reg.trim().toUpperCase().replace(/[\s\-]/g, '');
}

function parseEngineCC(value) {
  if (!value) return null;
  // Handle "1998CC", "999 CC", "1.8L" etc.
  const match = String(value).replace(/\s/g, '').match(/^(\d+)/);
  if (match) return parseInt(match[1], 10);
  return null;
}

function extractVehicleData(data) {
  const vd = data.vehicleData || data.VehicleData || data;

  const make =
    vd?.CarMake?.CurrentTextValue ||
    vd?.MakeDescription ||
    vd?.Make ||
    null;

  const model =
    vd?.CarModel?.CurrentTextValue ||
    vd?.ModelDescription ||
    vd?.Model ||
    null;

  const year =
    vd?.RegistrationYear ||
    vd?.YearOfManufacture ||
    null;

  const fuel =
    vd?.FuelType?.CurrentTextValue ||
    vd?.FuelType ||
    null;

  const engineRaw =
    vd?.EngineSize?.CurrentTextValue ||
    vd?.EngineCapacity ||
    vd?.EngineSize ||
    null;

  const engine_cc = parseEngineCC(engineRaw);

  return { make, model, year: year ? parseInt(year) : null, fuel_type: fuel, engine_cc };
}

async function callRegCheckAPI(regNormalized) {
  const url = `https://www.regcheck.org.uk/api/json.aspx/CheckIndia/${encodeURIComponent(regNormalized)}?username=${encodeURIComponent(REGCHECK_USERNAME)}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  let response;
  try {
    response = await fetch(url, { signal: controller.signal });
  } catch (err) {
    // Retry once on transient failure
    clearTimeout(timeout);
    const controller2 = new AbortController();
    const timeout2 = setTimeout(() => controller2.abort(), 8000);
    try {
      response = await fetch(url, { signal: controller2.signal });
      clearTimeout(timeout2);
    } catch (err2) {
      clearTimeout(timeout2);
      throw new Error(`API unreachable after retry: ${err2.message}`);
    }
  } finally {
    clearTimeout(timeout);
  }

  const text = await response.text();

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error(`Non-JSON response from RegCheck: ${text.substring(0, 200)}`);
  }

  // RegCheck wraps data in .d
  const data = parsed.d ? JSON.parse(parsed.d) : parsed;

  return data;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const body = await req.json().catch(() => ({}));
    const rawReg = body.reg || body.registration || '';

    if (!rawReg) {
      return Response.json({ error: 'Registration number is required.' }, { status: 400 });
    }

    const regNormalized = normalizeReg(rawReg);

    if (regNormalized.length < 4 || regNormalized.length > 12) {
      return Response.json({ error: 'Invalid registration number format.' }, { status: 400 });
    }

    // 1. Check cache in DB
    const cached = await base44.asServiceRole.entities.VehicleLookup.filter({
      registration_normalized: regNormalized
    });

    if (cached && cached.length > 0) {
      const c = cached[0];
      return Response.json({
        cached: true,
        make: c.make,
        model: c.model,
        year: c.registration_year,
        fuel_type: c.fuel_type,
        engine_cc: c.engine_cc,
        registration: regNormalized
      });
    }

    // 2. Call external API
    if (!REGCHECK_USERNAME) {
      return Response.json({ error: 'API not configured. Please select vehicle manually.' }, { status: 503 });
    }

    let apiData;
    try {
      apiData = await callRegCheckAPI(regNormalized);
    } catch (apiErr) {
      console.error(`[VehicleLookup] API failed for ${regNormalized} at ${new Date().toISOString()}: ${apiErr.message}`);
      return Response.json({ error: 'Vehicle details not found. Please select manually.' }, { status: 404 });
    }

    const { make, model, year, fuel_type, engine_cc } = extractVehicleData(apiData);

    if (!make && !model) {
      console.error(`[VehicleLookup] No vehicle data for ${regNormalized} at ${new Date().toISOString()}. Response: ${JSON.stringify(apiData).substring(0, 300)}`);
      return Response.json({ error: 'Vehicle details not found. Please select manually.' }, { status: 404 });
    }

    // 3. Save to cache
    try {
      await base44.asServiceRole.entities.VehicleLookup.create({
        registration_raw: rawReg,
        registration_normalized: regNormalized,
        make,
        model,
        registration_year: year,
        fuel_type,
        engine_cc,
        source: 'regcheck_infinite_loop'
      });
    } catch (saveErr) {
      // Non-fatal: log but still return result
      console.warn(`[VehicleLookup] Cache save failed for ${regNormalized}: ${saveErr.message}`);
    }

    return Response.json({
      cached: false,
      make,
      model,
      year,
      fuel_type,
      engine_cc,
      registration: regNormalized
    });

  } catch (error) {
    console.error(`[VehicleLookup] Unexpected error: ${error.message}`);
    return Response.json({ error: 'Vehicle details not found. Please select manually.' }, { status: 500 });
  }
});