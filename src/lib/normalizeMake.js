export function normalizeMake(make) {
  if (!make) return '';

  const value = make.toLowerCase();

  // CAR BRANDS
  if (value.includes('mahindra')) return 'Mahindra';
  if (value.includes('tata')) return 'Tata';
  if (value.includes('toyota')) return 'Toyota';
  if (value.includes('hyundai')) return 'Hyundai';
  if (value.includes('maruti')) return 'Maruti';
  if (value.includes('suzuki')) return 'Suzuki';
  if (value.includes('honda')) return 'Honda';
  if (value.includes('kia')) return 'Kia';
  if (value.includes('nissan')) return 'Nissan';
  if (value.includes('ford')) return 'Ford';
  if (value.includes('renault')) return 'Renault';
  if (value.includes('skoda')) return 'Skoda';
  if (value.includes('volkswagen') || value.includes('vw')) return 'Volkswagen';
  if (value.includes('bmw')) return 'BMW';
  if (value.includes('audi')) return 'Audi';
  if (value.includes('mercedes') || value.includes('benz')) return 'Mercedes';
  if (value.includes('jeep')) return 'Jeep';
  if (value.includes('mg') || value.includes('morris garages')) return 'MG';
  if (value.includes('citroen')) return 'Citroen';

  // BIKE & SCOOTER BRANDS
  if (value.includes('royal enfield')) return 'Royal Enfield';
  if (value.includes('hero')) return 'Hero';
  if (value.includes('bajaj')) return 'Bajaj';
  if (value.includes('tvs')) return 'TVS';
  if (value.includes('yamaha')) return 'Yamaha';
  if (value.includes('ktm')) return 'KTM';
  if (value.includes('ather')) return 'Ather';
  if (value.includes('ola')) return 'Ola';
  if (value.includes('revolt')) return 'Revolt';
  if (value.includes('jawa')) return 'Jawa';
  if (value.includes('triumph')) return 'Triumph';
  if (value.includes('kawasaki')) return 'Kawasaki';

  // CLEAN FALLBACK — strip noise words, return first meaningful word title-cased
  const cleaned = make
    .replace(/\b(ltd|limited|pvt|private|india|motor|motors|company|auto|automobiles|industries)\b/gi, '')
    .trim();

  const first = cleaned.split(/\s+/)[0] || make.trim();
  return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
}