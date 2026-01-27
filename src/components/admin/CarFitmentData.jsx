// Indian Car Market - Make and Model Data
export const CAR_BRANDS_MODELS = {
  'Maruti Suzuki': [
    'Alto', 'Alto K10', 'S-Presso', 'Wagon R', 'Celerio', 'Swift', 'Dzire', 
    'Baleno', 'Ignis', 'Fronx', 'Brezza', 'Ertiga', 'XL6', 'Ciaz', 'Grand Vitara', 'Jimny'
  ],
  'Hyundai': [
    'Santro', 'i10', 'i20', 'i20 N Line', 'Aura', 'Verna', 'Venue', 'Venue N Line', 
    'Creta', 'Exter', 'Alcazar', 'Tucson', 'Ioniq 5', 'Kona Electric'
  ],
  'Tata': [
    'Tiago', 'Tigor', 'Altroz', 'Punch', 'Nexon', 'Harrier', 'Safari', 
    'Curvv', 'Nexon EV', 'Tigor EV', 'Tiago EV'
  ],
  'Mahindra': [
    'XUV300', 'XUV400', 'XUV700', 'Scorpio', 'Scorpio N', 'Scorpio Classic', 
    'Thar', 'Bolero', 'Bolero Neo', 'Marazzo', 'XUV 3XO'
  ],
  'Honda': [
    'Amaze', 'City', 'City e:HEV', 'Elevate', 'CR-V', 'Jazz', 'WR-V'
  ],
  'Toyota': [
    'Glanza', 'Urban Cruiser Hyryder', 'Innova Crysta', 'Innova Hycross', 
    'Fortuner', 'Hilux', 'Camry', 'Vellfire', 'Land Cruiser'
  ],
  'Kia': [
    'Sonet', 'Seltos', 'Carens', 'EV6', 'Carnival'
  ],
  'Renault': [
    'Kwid', 'Triber', 'Kiger'
  ],
  'Skoda': [
    'Kushaq', 'Slavia', 'Kodiaq', 'Superb'
  ],
  'Volkswagen': [
    'Polo', 'Vento', 'Taigun', 'Virtus', 'Tiguan'
  ],
  'Nissan': [
    'Magnite', 'X-Trail'
  ],
  'MG': [
    'Hector', 'Hector Plus', 'Astor', 'Gloster', 'ZS EV', 'Comet EV'
  ],
  'Jeep': [
    'Compass', 'Meridian', 'Wrangler'
  ],
  'BMW': [
    '2 Series Gran Coupe', '3 Series', '5 Series', 'X1', 'X3', 'X4', 'X5', 'X7', 'iX', 'i4', 'i7'
  ],
  'Mercedes-Benz': [
    'A-Class Limousine', 'C-Class', 'E-Class', 'S-Class', 'GLA', 'GLB', 'GLC', 
    'GLE', 'GLS', 'EQB', 'EQE', 'EQS'
  ],
  'Audi': [
    'A4', 'A6', 'Q3', 'Q5', 'Q7', 'Q8', 'e-tron', 'e-tron GT'
  ],
  'Volvo': [
    'XC40', 'XC60', 'XC90', 'S90', 'C40 Recharge'
  ],
  'Lexus': [
    'ES', 'NX', 'RX', 'LX'
  ],
  'BYD': [
    'Atto 3', 'e6'
  ],
  'Citroën': [
    'C3', 'C3 Aircross', 'eC3'
  ],
  'Ford': [
    'EcoSport', 'Endeavour', 'Figo', 'Aspire'
  ],
  'Porsche': [
    'Cayenne', 'Macan', 'Panamera', '911', 'Taycan'
  ],
  'Lamborghini': [
    'Urus'
  ],
  'Ferrari': [
    'Roma', 'Portofino', 'F8 Tributo', 'SF90 Stradale'
  ],
  'Maserati': [
    'Levante', 'Ghibli', 'Quattroporte'
  ]
};

export const ENGINE_SIZES_L = [
  '0.8L', '1.0L', '1.2L', '1.3L', '1.4L', '1.5L', '1.6L', '1.8L', '2.0L', 
  '2.2L', '2.4L', '2.5L', '2.7L', '3.0L', '3.5L', '4.0L', '4.4L', '5.0L', '6.0L'
];

export const ENGINE_SIZES_CC = [
  '800cc', '998cc', '1000cc', '1197cc', '1199cc', '1248cc', '1368cc', '1396cc', '1462cc', 
  '1498cc', '1497cc', '1598cc', '1799cc', '1968cc', '1956cc', '1997cc', '2179cc', 
  '2393cc', '2498cc', '2694cc', '2987cc', '2999cc', '3498cc', '3996cc', '4395cc', 
  '4999cc', '5998cc'
];

// Helper function to convert between L and CC
export const convertEngineSize = (value, fromUnit) => {
  if (fromUnit === 'L') {
    const liters = parseFloat(value);
    const cc = Math.round(liters * 1000);
    return { liters: `${liters}L`, cc: `${cc}cc` };
  } else if (fromUnit === 'CC') {
    const cc = parseFloat(value);
    const liters = (cc / 1000).toFixed(1);
    return { liters: `${liters}L`, cc: `${cc}cc` };
  }
  return { liters: '', cc: '' };
};