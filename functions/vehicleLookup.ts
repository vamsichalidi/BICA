import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const REGCHECK_USERNAME = Deno.env.get("REGCHECK_API_USERNAME");

function normalizeReg(reg) {
  return String(reg || '').trim().toUpperCase().replace(/[\s\-]/g, '');
}

function safeStr(val) {
  if (!val) return null;
  if (typeof val === 'string') return val.trim() || null;
  if (typeof val === 'object' && val !== null) {
    const cv = val.CurrentTextValue;
    if (cv != null) return String(cv).trim() || null;
  }
  return String(val).trim() || null;
}

function parseEngineCC(value) {
  const s = safeStr(value);
  if (!s) return null;
  if (s.toUpperCase() === 'NA' || s.toUpperCase() === 'N/A') return null;
  const match = s.replace(/\s/g, '').match(/^(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

function extractVehicleData(data) {
  const vd = data?.vehicleData || data?.VehicleData || data || {};

  const make = safeStr(vd?.CarMake?.CurrentTextValue ?? vd?.CarMake) || safeStr(vd?.MakeDescription) || safeStr(vd?.Make) || null;
  const model = safeStr(vd?.CarModel?.CurrentTextValue ?? vd?.CarModel) || safeStr(vd?.ModelDescription) || safeStr(vd?.Model) || null;

  const rawYear = vd?.RegistrationYear || vd?.YearOfManufacture || null;
  const year = rawYear ? parseInt(rawYear) || null : null;

  const fuel = safeStr(vd?.FuelType?.CurrentTextValue ?? vd?.FuelType) || null;

  const engineRaw = safeStr(vd?.EngineSize?.CurrentTextValue ?? vd?.EngineSize) || safeStr(vd?.EngineCapacity) || null;
  const engine_cc = parseEngineCC(engineRaw);

  return { make, model, year, fuel_type: fuel, engine_cc };
}

async function callRegCheckAPI(regNormalized) {
  const url = `https://www.regcheck.org.uk/api/json.aspx/CheckIndia/${encodeURIComponent(regNormalized)}`;
  const basicAuth = 'Basic ' + btoa(`${REGCHECK_USERNAME}:`);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  let response;
  try {
    response = await fetch(url, {
      signal: controller.signal,
      headers: { 'Authorization': basicAuth }
    });
  } catch (err) {
    clearTimeout(timeout);
    console.error(`[VehicleLookup] Fetch error for ${regNormalized}: ${err.message}`);
    return { ok: false, reason: 'NETWORK_ERROR' };
  }
  clearTimeout(timeout);

  const status = response.status;
  let text = '';
  try { text = await response.text(); } catch (_) { /* ignore */ }

  console.log(`[VehicleLookup] reg=${regNormalized} status=${status} body_preview=${text.substring(0, 500)}`);

  if (!text || !text.trim()) {
    console.warn(`[VehicleLookup] Empty response for ${regNormalized}`);
    return { ok: false, reason: 'EMPTY_RESPONSE' };
  }

  if (status === 401 || status === 403) {
    console.error(`[VehicleLookup] Auth failed: HTTP ${status}`);
    return { ok: false, reason: 'AUTH_FAILED' };
  }

  if (status >= 400) {
    console.warn(`[VehicleLookup] HTTP ${status} for ${regNormalized}: ${text.substring(0, 200)}`);
    return { ok: false, reason: 'NO_DATA' };
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (_) {
    console.warn(`[VehicleLookup] Non-JSON response for ${regNormalized}: ${text.substring(0, 200)}`);
    return { ok: false, reason: 'PARSE_FAILED' };
  }

  let data;
  try {
    data = (typeof parsed.d === 'string') ? JSON.parse(parsed.d) : (parsed.d || parsed);
  } catch (_) {
    data = (parsed.d && typeof parsed.d === 'object') ? parsed.d : parsed;
  }

  if (!data || typeof data !== 'object') {
    return { ok: false, reason: 'NO_DATA' };
  }

  // Check for auth errors inside body
  const bodyStr = JSON.stringify(data).toLowerCase();
  if (bodyStr.includes('invalid username') || bodyStr.includes('unauthori')) {
    console.error(`[VehicleLookup] Auth rejected in body for ${regNormalized}`);
    return { ok: false, reason: 'AUTH_FAILED' };
  }

  return { ok: true, data };
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    let body = {};
    try { body = await req.json(); } catch (_) { /* ignore */ }

    const rawReg = String(body.reg || body.registration || '').trim();

    if (!rawReg) {
      return Response.json({ ok: false, reason: 'MISSING_REG' }, { status: 400 });
    }

    const regNormalized = normalizeReg(rawReg);

    if (regNormalized.length < 4 || regNormalized.length > 12) {
      return Response.json({ ok: false, reason: 'INVALID_FORMAT' }, { status: 400 });
    }

    // 1. Check cache
    try {
      const cached = await base44.asServiceRole.entities.VehicleLookup.filter({
        registration_normalized: regNormalized
      });
      if (cached && cached.length > 0) {
        const c = cached[0];
        return Response.json({
          ok: true,
          cached: true,
          make: c.make,
          model: c.model,
          year: c.registration_year,
          fuel_type: c.fuel_type,
          engine_cc: c.engine_cc,
          registration: regNormalized
        });
      }
    } catch (cacheErr) {
      console.warn(`[VehicleLookup] Cache read error: ${cacheErr.message}`);
    }

    // 2. Call external API
    if (!REGCHECK_USERNAME) {
      return Response.json({ ok: false, reason: 'NOT_CONFIGURED' }, { status: 503 });
    }

    const apiResult = await callRegCheckAPI(regNormalized);

    if (!apiResult.ok) {
      return Response.json({ ok: false, reason: apiResult.reason || 'NO_DATA' }, { status: 200 });
    }

    const { make, model, year, fuel_type, engine_cc } = extractVehicleData(apiResult.data);

    if (!make && !model && !year) {
      console.warn(`[VehicleLookup] No usable fields for ${regNormalized}`);
      return Response.json({ ok: false, reason: 'NO_DATA' }, { status: 200 });
    }

    // 3. Cache result (only if we have meaningful data)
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
      console.warn(`[VehicleLookup] Cache save failed for ${regNormalized}: ${saveErr.message}`);
    }

    return Response.json({
      ok: true,
      cached: false,
      make,
      model,
      year,
      fuel_type,
      engine_cc,
      registration: regNormalized
    });

  } catch (err) {
    console.error(`[VehicleLookup] Unhandled error: ${err.message}`);
    return Response.json({ ok: false, reason: 'SERVER_ERROR' }, { status: 200 });
  }
});