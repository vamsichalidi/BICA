/**
 * Vehicle data helpers — all brand/model data comes from the VehicleMake entity
 * managed by the admin dashboard. No static data here.
 *
 * Use the useVehicleData() hook in components, or call fetchVehicleData() directly.
 */
import { base44 } from '@/api/base44Client';

let _cache = null;

/**
 * Fetch all active VehicleMake records and return a structured map.
 * Results are cached in-memory for the session lifetime to avoid redundant DB calls.
 * Returns: { car: { BrandName: ['Model1','Model2'] }, bike: { ... } }
 */
export async function fetchVehicleData() {
  if (_cache) return _cache;

  const records = await base44.entities.VehicleMake.filter({ isActive: true });

  const result = { car: {}, bike: {} };
  for (const r of records) {
    const type = r.vehicleType === 'bike' ? 'bike' : 'car';
    if (!result[type][r.brand]) result[type][r.brand] = [];
    if (!result[type][r.brand].includes(r.model)) {
      result[type][r.brand].push(r.model);
    }
  }

  // Sort brands and models alphabetically
  for (const type of ['car', 'bike']) {
    const sorted = {};
    Object.keys(result[type]).sort().forEach(brand => {
      sorted[brand] = result[type][brand].sort();
    });
    result[type] = sorted;
  }

  _cache = result;
  return result;
}

/** Clear cache — call this if admin updates vehicle data */
export function clearVehicleCache() {
  _cache = null;
}

export function getBrandsFromData(data, vehicleType) {
  return Object.keys(data?.[vehicleType] || {});
}

export function getModelsFromData(data, vehicleType, brand) {
  return data?.[vehicleType]?.[brand] || [];
}