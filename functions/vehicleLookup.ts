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

function toStr(val) {
  if (!val) return null;
  if (typeof val === 'string') return val.trim() || null;
  if (typeof val === 'object' && val.CurrentTextValue) return String(val.CurrentTextValue).trim() || null;
  return String(val).trim() || null;
}

function extractVehicleData(data) {
  const vd = data.vehicleData || data.VehicleData || data;

  const make = toStr(vd?.CarMake?.CurrentTextValue ?? vd?.CarMake) || toStr(vd?.MakeDescription) || toStr(vd?.Make) || null;
  const model = toStr(vd?.CarModel?.CurrentTextValue ?? vd?.CarModel) || toStr(vd?.ModelDescription) || toStr(vd?.Model) || null;

  const year =
    vd?.RegistrationYear ||
    vd?.YearOfManufacture ||
    null;

  const fuel = toStr(vd?.FuelType?.CurrentTextValue ?? vd?.FuelType) || null;

  const engineRaw = toStr(vd?.EngineSize?.CurrentTextValue ?? vd?.EngineSize) || toStr(vd?.EngineCapacity) || null;

  const engine_cc = parseEngineCC(engineRaw);

  return { make, model, year: year ? parseInt(year) : null, fuel_type: fuel, engine_cc };
}

async function callRegCheckAPI(regNormalized) {
  const url = `https://www.regcheck.org.uk/api/json.aspx/CheckIndia/${encodeURIComponent(regNormalized)}`;

  const safeUrl = `https://www.regcheck.org.uk/api/json.aspx/CheckIndia/${encodeURIComponent(regNormalized)}`;
  const debugInfo = {
    url: safeUrl,
    usernameConfigured: REGCHECK_USERNAME ? `YES (len=${REGCHECK_USERNAME.length})` : 'NO',
    authMethod: 'Basic HTTP Auth'
  };

  // RegCheck uses HTTP Basic Auth: username in Authorization header, empty password
  const basicAuth = 'Basic ' + btoa(`${REGCHECK_USERNAME}:`);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  let response;
  const fetchOptions = { signal: controller.signal, headers: { 'Authorization': basicAuth } };

  try {
    response = await fetch(url, fetchOptions);
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      throw Object.assign(new Error('Request timed out'), { code: 'TIMEOUT', debugInfo });
    }
    const controller2 = new AbortController();
    const timeout2 = setTimeout(() => controller2.abort(), 8000);
    try {
      response = await fetch(url, { signal: controller2.signal, headers: { 'Authorization': basicAuth } });
      clearTimeout(timeout2);
    } catch (err2) {
      clearTimeout(timeout2);
      throw Object.assign(new Error(`API unreachable after retry: ${err2.message}`), { code: 'TIMEOUT', debugInfo });
    }
  } finally {
    clearTimeout(timeout);
  }

  debugInfo.httpStatus = response.status;
  console.log(`[DEBUG] HTTP status: ${response.status}`);

  let text;
  try {
    text = await response.text();
  } catch (readErr) {
    throw Object.assign(new Error(`Failed to read response body: ${readErr.message}`), { code: 'PARSE_FAILED' });
  }
  debugInfo.rawResponse = text.substring(0, 2000);
  console.log(`[DEBUG] Raw response (first 2000 chars): ${text.substring(0, 2000)}`);

  if (response.status === 401 || response.status === 403) {
    throw Object.assign(new Error(`Auth failed: HTTP ${response.status}`), { code: 'AUTH_FAILED' });
  }

  // RegCheck often returns HTTP 500 for errors — check body for auth errors first
  if (response.status >= 400) {
    console.error(`[DEBUG] Non-2xx response ${response.status}: ${text.substring(0, 500)}`);
    if (text.toLowerCase().includes('invalid username') || text.toLowerCase().includes('unauthori')) {
      throw Object.assign(new Error(`Auth rejected: ${text.substring(0, 100)}`), { code: 'AUTH_FAILED', debugInfo });
    }
    throw Object.assign(new Error(`HTTP ${response.status}: ${text.substring(0, 100)}`), { code: 'NO_DATA', debugInfo });
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw Object.assign(new Error(`Non-JSON response: ${text.substring(0, 200)}`), { code: 'PARSE_FAILED' });
  }

  // RegCheck may wrap data in .d as a JSON string
  console.log(`[DEBUG] parsed.d type: ${typeof parsed.d}, value preview: ${String(parsed.d).substring(0, 500)}`);
  let data;
  try {
    data = (typeof parsed.d === 'string') ? JSON.parse(parsed.d) : (parsed.d || parsed);
  } catch {
    data = (parsed.d && typeof parsed.d === 'object') ? parsed.d : parsed;
    console.log(`[DEBUG] Fell back to raw .d object: ${JSON.stringify(data).substring(0, 300)}`);
  }
  console.log(`[DEBUG] Final data object keys: ${Object.keys(data || {}).join(', ')}`);
  debugInfo.finalDataKeys = Object.keys(data || {}).join(', ');

  // Check for auth errors in response body
  const bodyStr = JSON.stringify(data).toLowerCase();
  if (bodyStr.includes('invalid username') || bodyStr.includes('unauthorised') || bodyStr.includes('unauthorized')) {
    throw Object.assign(new Error('Auth rejected by API'), { code: 'AUTH_FAILED', debugInfo });
  }

  data.__debugInfo = debugInfo;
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
    let debugDump = {};
    try {
      apiData = await callRegCheckAPI(regNormalized);
      debugDump = apiData.__debugInfo || {};
    } catch (apiErr) {
      const code = apiErr.code || 'API_ERROR';
      debugDump = apiErr.debugInfo || {};
      return Response.json({
        error: 'Vehicle details not found. Please select manually.',
        debug_code: code,
        _debug: { ...debugDump, errMsg: apiErr.message }
      }, { status: 404 });
    }

    const { make, model, year, fuel_type, engine_cc } = extractVehicleData(apiData);

    if (!make && !model) {
      return Response.json({
        error: 'Vehicle details not found. Please select manually.',
        debug_code: 'NO_DATA',
        _debug: debugDump
      }, { status: 404 });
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