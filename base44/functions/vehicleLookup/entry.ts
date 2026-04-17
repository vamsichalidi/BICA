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

    // 1. Check DB cache first — only use it if fuel is known good
    let existingCacheId = null;
    try {
      const cached = await base44.asServiceRole.entities.VehicleLookup.filter({
        registration_normalized: reg
      });
      if (cached && cached.length > 0) {
        const c = cached[0];
        existingCacheId = c.id;
        const cachedFuelRaw = String(c.fuel_type || '').toLowerCase();
        let cachedFuel =
          cachedFuelRaw.includes('petrol') ? 'Petrol' :
          cachedFuelRaw.includes('diesel') ? 'Diesel' :
          cachedFuelRaw.includes('cng') ? 'CNG' :
          cachedFuelRaw.includes('electric') ? 'Electric' :
          cachedFuelRaw.includes('hybrid') ? 'Hybrid' :
          null;
        // Fallback: extract from model name
        if (!cachedFuel && c.model) {
          const mLower = c.model.toLowerCase();
          if (mLower.includes('diesel')) cachedFuel = 'Diesel';
          else if (mLower.includes('petrol')) cachedFuel = 'Petrol';
        }
        // Only use cache if fuel is resolved — otherwise fall through to fresh API call
        if (cachedFuel) {
          console.log('[VehicleLookup] Cache hit with good fuel:', cachedFuel);
          return Response.json({
            ok: true,
            cached: true,
            reg: reg,
            make: c.make,
            model: c.model,
            fuel: cachedFuel,
            engine_cc: c.engine_cc,
            year: c.registration_year,
            type: c.vehicle_type || 'car',
          });
        }
        console.log('[VehicleLookup] Cache hit but bad fuel, re-fetching from API for:', reg);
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

    // Debug: log full API payload to inspect field names
    console.log('FULL API RESPONSE:', JSON.stringify(v));

    // --- MAKE: clean company suffixes, return first meaningful word ---
    const make_raw =
      v.vehicleManufacturerName ||
      v.manufacturer ||
      v.make ||
      v.vehicle?.manufacturer ||
      v.vehicleDetails?.manufacturer ||
      '';

    let make = make_raw
      .toLowerCase()
      .replace(/[^a-z\s]/g, '')
      .replace(/\b(limited|ltd|pvt|private|india|motor|motors|corp|corporation|inc|llc|co|company)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .split(' ')[0];

    // Capitalize first letter
    make = make ? make.charAt(0).toUpperCase() + make.slice(1) : '';

    // Fallback to raw if cleaned result is too short
    if (!make || make.length < 2) make = make_raw;

    const model = v.model || null;

    // --- FUEL: try all known key variants ---
    const fuel_raw =
      v.fuel ||
      v.fuel_type ||
      v.fuelType ||
      v.type ||
      v.vehicle?.fuel ||
      v.vehicle?.fuel_type ||
      v.vehicleDetails?.fuel ||
      v.vehicleDetails?.fuel_type ||
      v.rc_data?.fuel ||
      v.rc_data?.fuel_type ||
      data.data?.fuel ||
      data.data?.fuel_type ||
      '';

    console.log('FUEL RAW VALUE:', fuel_raw);

    const fuelLower = String(fuel_raw).toLowerCase();
    let fuel =
      fuelLower.includes('petrol') ? 'Petrol' :
      fuelLower.includes('diesel') ? 'Diesel' :
      fuelLower.includes('cng') ? 'CNG' :
      fuelLower.includes('electric') ? 'Electric' :
      fuelLower.includes('hybrid') ? 'Hybrid' :
      'Not available';

    // Fallback: extract from model name if still unknown
    if (fuel === 'Not available' && model) {
      const mLower = model.toLowerCase();
      if (mLower.includes('diesel')) fuel = 'Diesel';
      else if (mLower.includes('petrol')) fuel = 'Petrol';
    }

    // --- ENGINE CC: try all known key variants, parse float safely ---
    const rawCC =
      v.vehicleCubicCapacity ||
      v.cubicCapacity ||
      v.cubic_capacity ||
      v.engineCapacity ||
      v.engine_capacity ||
      v.vehicle?.cubic_capacity ||
      v.vehicleDetails?.cubic_capacity ||
      v.cc ||
      null;
    const engine_cc = rawCC ? (parseInt(String(rawCC).replace(/[^0-9]/g, ''), 10) || null) : null;

    const year = extractYear(v.vehicleManufacturingMonthYear || v.manufacturingDate || v.manufacturing_date || v.mfg_date || v.regDate);
    const type = mapVehicleClass(v.vehicleClass || v.vehicle_class || v.vehicle_type);

    if (!make && !model) {
      return Response.json({ ok: false, reason: 'NO_DATA' });
    }

    // 3. Cache result — upsert: update stale record or create new
    const cachePayload = {
      registration_raw: rawReg,
      registration_normalized: reg,
      make,
      model,
      registration_year: year,
      fuel_type: fuel,
      engine_cc: engine_cc,
      vehicle_type: type,
      source: 'rcpro',
    };
    try {
      if (existingCacheId) {
        await base44.asServiceRole.entities.VehicleLookup.update(existingCacheId, cachePayload);
        console.log('[VehicleLookup] Cache record updated:', existingCacheId);
      } else {
        await base44.asServiceRole.entities.VehicleLookup.create(cachePayload);
      }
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