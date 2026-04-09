// Shared brand → model mapping used across website and app

export const CAR_BRANDS = {
  'Maruti Suzuki': ['Swift', 'Baleno', 'Alto', 'WagonR', 'Dzire', 'Brezza', 'Ertiga', 'Ciaz', 'Ignis'],
  'Hyundai': ['i10', 'i20', 'Creta', 'Venue', 'Verna', 'Aura'],
  'Tata': ['Nexon', 'Punch', 'Tiago', 'Altroz', 'Harrier', 'Safari'],
  'Mahindra': ['Scorpio', 'Thar', 'XUV300', 'XUV700', 'Bolero'],
  'Toyota': ['Innova', 'Fortuner', 'Glanza', 'Urban Cruiser'],
  'Honda': ['City', 'Amaze', 'Jazz', 'Civic'],
  'Kia': ['Seltos', 'Sonet'],
  'Renault': ['Kwid', 'Triber', 'Duster'],
  'Nissan': ['Magnite'],
  'Volkswagen': ['Polo', 'Vento', 'Taigun'],
  'Skoda': ['Rapid', 'Octavia', 'Kushaq'],
  'MG': ['Hector', 'Astor'],
  'Ford': ['EcoSport', 'Endeavour'],
};

export const BIKE_BRANDS = {
  'Hero': ['Splendor', 'HF Deluxe', 'Passion'],
  'Honda': ['Activa', 'Shine', 'Dio'],
  'Bajaj': ['Pulsar', 'Avenger', 'Dominar'],
  'TVS': ['Apache', 'Jupiter', 'NTorq'],
  'Royal Enfield': ['Classic 350', 'Bullet', 'Meteor'],
  'Yamaha': ['R15', 'FZ', 'MT-15'],
  'Suzuki': ['Access', 'Gixxer'],
  'KTM': ['Duke', 'RC'],
  'Kawasaki': ['Ninja'],
  'BMW Motorrad': ['G310R'],
  'Ducati': ['Monster'],
  'Triumph': ['Street Twin'],
  'Ola Electric': ['S1', 'S1 Pro'],
  'Ather': ['450X'],
};

export function getBrandsForType(vehicleType) {
  return vehicleType === 'bike' ? BIKE_BRANDS : CAR_BRANDS;
}

export function getModelsForBrand(vehicleType, brand) {
  const map = getBrandsForType(vehicleType);
  return map[brand] || [];
}

export function getAllBrandNames(vehicleType) {
  return Object.keys(getBrandsForType(vehicleType));
}