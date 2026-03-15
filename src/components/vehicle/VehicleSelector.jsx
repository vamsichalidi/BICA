import React, { useState } from 'react';
import { ChevronDown, Check, Car, Bike } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

const VEHICLE_DATA = {
  makes: [
    "Maruti Suzuki",
    "Tata Motors",
    "Mahindra",
    "Hyundai",
    "Kia",
    "Toyota",
    "Honda",
    "Renault",
    "Nissan",
    "Volkswagen",
    "Skoda",
    "MG Motor",
    "Jeep",
    "Citroen",
    "BYD",
    "Isuzu",
    "Force Motors",
    "Mercedes-Benz",
    "BMW",
    "Audi",
    "Volvo",
    "Jaguar",
    "Land Rover",
    "Mini",
    "Porsche",
    "Lexus"
  ],

  models: {
    "Maruti Suzuki": ["Alto", "WagonR", "Swift", "Baleno", "Dzire", "Brezza", "Ertiga", "Fronx", "Grand Vitara", "Jimny", "Ciaz"],
    "Tata Motors": ["Tiago", "Tigor", "Altroz", "Punch", "Nexon", "Harrier", "Safari"],
    "Mahindra": ["Bolero", "Thar", "Scorpio", "Scorpio-N", "XUV300", "XUV400", "XUV700"],
    "Hyundai": ["Grand i10 Nios", "i20", "Aura", "Exter", "Venue", "Creta", "Verna", "Alcazar", "Tucson"],
    "Kia": ["Sonet", "Seltos", "Carens"],
    "Toyota": ["Glanza", "Urban Cruiser Hyryder", "Innova Crysta", "Innova Hycross", "Fortuner", "Hilux", "Camry"],
    "Honda": ["Amaze", "City", "Elevate"],
    "Renault": ["Kwid", "Triber", "Kiger"],
    "Nissan": ["Magnite", "X-Trail"],

    "Volkswagen": ["Polo", "Vento", "Virtus", "Taigun", "T-Roc", "Tiguan", "Passat"],
    "Skoda": ["Rapid", "Slavia", "Kushaq", "Octavia", "Superb", "Kodiaq"],
    "MG Motor": ["Comet", "Astor", "Hector", "Gloster", "ZS EV"],
    "Jeep": ["Compass", "Meridian", "Wrangler"],
    "Citroen": ["C3", "C3 Aircross", "C5 Aircross"],
    "BYD": ["Atto 3", "e6", "Seal"],
    "Isuzu": ["D-Max", "MU-X"],
    "Force Motors": ["Gurkha", "Traveller"],

    "Mercedes-Benz": ["A-Class", "C-Class", "E-Class", "GLA", "GLC", "GLE"],
    "BMW": ["1 Series", "2 Series", "3 Series", "5 Series", "X1", "X3", "X5"],
    "Audi": ["A3", "A4", "A6", "Q3", "Q5", "Q7"],
    "Volvo": ["XC40", "XC60", "XC90", "S60", "V60"],

    "Jaguar": ["XE", "XF", "F-Pace", "I-Pace"],
    "Land Rover": ["Defender", "Discovery Sport", "Discovery", "Range Rover Evoque", "Range Rover Velar", "Range Rover Sport", "Range Rover"],
    "Mini": ["Cooper", "Countryman", "Clubman"],
    "Porsche": ["Macan", "Cayenne", "911", "Panamera", "Taycan"],
    "Lexus": ["ES", "NX", "RX", "LX"]
  },

  years: Array.from({ length: 21 }, (_, i) => 2026 - i), // 2026 down to 2006

  // engine variants per model (engine string + cc)
  engineVariants: {
    // Maruti Suzuki
    "Alto":          [{ label: "0.8L Petrol (796cc)", cc: 796 }, { label: "1.0L Petrol (998cc)", cc: 998 }],
    "WagonR":        [{ label: "1.0L Petrol (998cc)", cc: 998 }, { label: "1.2L Petrol (1197cc)", cc: 1197 }, { label: "CNG (998cc)", cc: 998 }],
    "Swift":         [{ label: "1.2L Petrol (1197cc)", cc: 1197 }, { label: "1.3L Diesel (1248cc)", cc: 1248 }, { label: "1.5L Diesel (1498cc)", cc: 1498 }],
    "Baleno":        [{ label: "1.2L Petrol (1197cc)", cc: 1197 }, { label: "1.2L Petrol Hybrid (1197cc)", cc: 1197 }],
    "Dzire":         [{ label: "1.2L Petrol (1197cc)", cc: 1197 }, { label: "1.3L Diesel (1248cc)", cc: 1248 }],
    "Brezza":        [{ label: "1.5L Petrol (1462cc)", cc: 1462 }, { label: "1.3L Diesel (1248cc)", cc: 1248 }],
    "Ertiga":        [{ label: "1.5L Petrol (1462cc)", cc: 1462 }, { label: "1.3L Diesel (1248cc)", cc: 1248 }, { label: "CNG (1462cc)", cc: 1462 }],
    "Fronx":         [{ label: "1.0L Turbo Petrol (998cc)", cc: 998 }, { label: "1.2L Petrol (1197cc)", cc: 1197 }],
    "Grand Vitara":  [{ label: "1.5L Petrol (1490cc)", cc: 1490 }, { label: "1.5L Strong Hybrid (1490cc)", cc: 1490 }, { label: "1.5L Diesel (1462cc)", cc: 1462 }],
    "Jimny":         [{ label: "1.5L Petrol (1462cc)", cc: 1462 }],
    "Ciaz":          [{ label: "1.5L Petrol (1462cc)", cc: 1462 }, { label: "1.3L Diesel (1248cc)", cc: 1248 }],
    // Tata
    "Tiago":         [{ label: "1.2L Petrol (1199cc)", cc: 1199 }, { label: "1.05L Diesel (1047cc)", cc: 1047 }, { label: "Electric", cc: 0 }],
    "Tigor":         [{ label: "1.2L Petrol (1199cc)", cc: 1199 }, { label: "1.05L Diesel (1047cc)", cc: 1047 }, { label: "Electric", cc: 0 }],
    "Altroz":        [{ label: "1.2L Petrol (1199cc)", cc: 1199 }, { label: "1.5L Diesel (1497cc)", cc: 1497 }, { label: "1.2L Turbo (1199cc)", cc: 1199 }],
    "Punch":         [{ label: "1.2L Petrol (1199cc)", cc: 1199 }, { label: "Electric", cc: 0 }],
    "Nexon":         [{ label: "1.2L Turbo Petrol (1199cc)", cc: 1199 }, { label: "1.5L Diesel (1497cc)", cc: 1497 }, { label: "Electric", cc: 0 }],
    "Harrier":       [{ label: "2.0L Diesel (1956cc)", cc: 1956 }],
    "Safari":        [{ label: "2.0L Diesel (1956cc)", cc: 1956 }],
    // Mahindra
    "Bolero":        [{ label: "1.5L Diesel (1493cc)", cc: 1493 }, { label: "2.5L Diesel (2523cc)", cc: 2523 }],
    "Thar":          [{ label: "2.0L Turbo Petrol (1997cc)", cc: 1997 }, { label: "2.2L Diesel (2179cc)", cc: 2179 }],
    "Scorpio":       [{ label: "2.2L Diesel (2179cc)", cc: 2179 }, { label: "2.0L Turbo Petrol (1997cc)", cc: 1997 }],
    "Scorpio-N":     [{ label: "2.0L Turbo Petrol (1997cc)", cc: 1997 }, { label: "2.2L Diesel (2179cc)", cc: 2179 }],
    "XUV300":        [{ label: "1.2L Turbo Petrol (1197cc)", cc: 1197 }, { label: "1.5L Diesel (1497cc)", cc: 1497 }],
    "XUV400":        [{ label: "Electric", cc: 0 }],
    "XUV700":        [{ label: "2.0L Turbo Petrol (1997cc)", cc: 1997 }, { label: "2.2L Diesel (2179cc)", cc: 2179 }],
    // Hyundai
    "Grand i10 Nios":[{ label: "1.2L Petrol (1197cc)", cc: 1197 }, { label: "1.2L Diesel (1186cc)", cc: 1186 }, { label: "CNG (1197cc)", cc: 1197 }],
    "i20":           [{ label: "1.2L Petrol (1197cc)", cc: 1197 }, { label: "1.0L Turbo Petrol (998cc)", cc: 998 }, { label: "1.5L Diesel (1493cc)", cc: 1493 }],
    "Aura":          [{ label: "1.2L Petrol (1197cc)", cc: 1197 }, { label: "1.2L Diesel (1186cc)", cc: 1186 }, { label: "CNG (1197cc)", cc: 1197 }],
    "Exter":         [{ label: "1.2L Petrol (1197cc)", cc: 1197 }, { label: "CNG (1197cc)", cc: 1197 }],
    "Venue":         [{ label: "1.2L Petrol (1197cc)", cc: 1197 }, { label: "1.0L Turbo Petrol (998cc)", cc: 998 }, { label: "1.5L Diesel (1493cc)", cc: 1493 }],
    "Creta":         [{ label: "1.5L Petrol (1497cc)", cc: 1497 }, { label: "1.4L Turbo Petrol (1353cc)", cc: 1353 }, { label: "1.5L Diesel (1493cc)", cc: 1493 }],
    "Verna":         [{ label: "1.5L Petrol (1497cc)", cc: 1497 }, { label: "1.5L Turbo Petrol (1482cc)", cc: 1482 }, { label: "1.5L Diesel (1493cc)", cc: 1493 }],
    "Alcazar":       [{ label: "1.5L Petrol (1497cc)", cc: 1497 }, { label: "1.5L Diesel (1493cc)", cc: 1493 }],
    "Tucson":        [{ label: "2.0L Petrol (1998cc)", cc: 1998 }, { label: "2.0L Diesel (1995cc)", cc: 1995 }],
    // Kia
    "Sonet":         [{ label: "1.2L Petrol (1197cc)", cc: 1197 }, { label: "1.0L Turbo Petrol (998cc)", cc: 998 }, { label: "1.5L Diesel (1493cc)", cc: 1493 }],
    "Seltos":        [{ label: "1.5L Petrol (1497cc)", cc: 1497 }, { label: "1.4L Turbo Petrol (1353cc)", cc: 1353 }, { label: "1.5L Diesel (1493cc)", cc: 1493 }],
    "Carens":        [{ label: "1.5L Petrol (1497cc)", cc: 1497 }, { label: "1.4L Turbo Petrol (1353cc)", cc: 1353 }, { label: "1.5L Diesel (1493cc)", cc: 1493 }],
    // Toyota
    "Glanza":        [{ label: "1.2L Petrol (1197cc)", cc: 1197 }],
    "Urban Cruiser Hyryder": [{ label: "1.5L Petrol (1490cc)", cc: 1490 }, { label: "1.5L Strong Hybrid (1490cc)", cc: 1490 }],
    "Innova Crysta": [{ label: "2.4L Diesel (2393cc)", cc: 2393 }, { label: "2.7L Petrol (2694cc)", cc: 2694 }],
    "Innova Hycross":[{ label: "2.0L Hybrid (1987cc)", cc: 1987 }],
    "Fortuner":      [{ label: "2.7L Petrol (2694cc)", cc: 2694 }, { label: "2.8L Diesel (2755cc)", cc: 2755 }],
    "Hilux":         [{ label: "2.8L Diesel (2755cc)", cc: 2755 }],
    "Camry":         [{ label: "2.5L Hybrid (2487cc)", cc: 2487 }],
    // Honda
    "Amaze":         [{ label: "1.2L Petrol (1199cc)", cc: 1199 }, { label: "1.5L Diesel (1498cc)", cc: 1498 }],
    "City":          [{ label: "1.5L Petrol (1498cc)", cc: 1498 }, { label: "1.5L Diesel (1498cc)", cc: 1498 }, { label: "1.5L Hybrid (1498cc)", cc: 1498 }],
    "Elevate":       [{ label: "1.5L Petrol (1498cc)", cc: 1498 }],
    // Renault
    "Kwid":          [{ label: "0.8L Petrol (799cc)", cc: 799 }, { label: "1.0L Petrol (999cc)", cc: 999 }],
    "Triber":        [{ label: "1.0L Petrol (999cc)", cc: 999 }],
    "Kiger":         [{ label: "1.0L Petrol (999cc)", cc: 999 }, { label: "1.0L Turbo Petrol (999cc)", cc: 999 }],
    // Nissan
    "Magnite":       [{ label: "1.0L Petrol (999cc)", cc: 999 }, { label: "1.0L Turbo Petrol (999cc)", cc: 999 }],
    "X-Trail":       [{ label: "1.5L Turbo Petrol (1497cc)", cc: 1497 }],
    // Volkswagen
    "Polo":          [{ label: "1.0L Petrol (999cc)", cc: 999 }, { label: "1.5L Diesel (1498cc)", cc: 1498 }],
    "Vento":         [{ label: "1.0L Turbo Petrol (999cc)", cc: 999 }, { label: "1.5L Diesel (1498cc)", cc: 1498 }],
    "Virtus":        [{ label: "1.0L Turbo Petrol (999cc)", cc: 999 }, { label: "1.5L Turbo Petrol (1498cc)", cc: 1498 }],
    "Taigun":        [{ label: "1.0L Turbo Petrol (999cc)", cc: 999 }, { label: "1.5L Turbo Petrol (1498cc)", cc: 1498 }],
    "T-Roc":         [{ label: "1.5L Turbo Petrol (1498cc)", cc: 1498 }],
    "Tiguan":        [{ label: "2.0L Turbo Petrol (1984cc)", cc: 1984 }],
    "Passat":        [{ label: "2.0L Turbo Petrol (1984cc)", cc: 1984 }],
    // Skoda
    "Rapid":         [{ label: "1.0L Turbo Petrol (999cc)", cc: 999 }, { label: "1.5L Diesel (1498cc)", cc: 1498 }],
    "Slavia":        [{ label: "1.0L Turbo Petrol (999cc)", cc: 999 }, { label: "1.5L Turbo Petrol (1498cc)", cc: 1498 }],
    "Kushaq":        [{ label: "1.0L Turbo Petrol (999cc)", cc: 999 }, { label: "1.5L Turbo Petrol (1498cc)", cc: 1498 }],
    "Octavia":       [{ label: "2.0L Turbo Petrol (1984cc)", cc: 1984 }],
    "Superb":        [{ label: "2.0L Turbo Petrol (1984cc)", cc: 1984 }],
    "Kodiaq":        [{ label: "2.0L Turbo Petrol (1984cc)", cc: 1984 }],
    // MG
    "Comet":         [{ label: "Electric", cc: 0 }],
    "Astor":         [{ label: "1.5L Petrol (1490cc)", cc: 1490 }, { label: "1.5L Turbo Petrol (1498cc)", cc: 1498 }],
    "Hector":        [{ label: "1.5L Turbo Petrol (1451cc)", cc: 1451 }, { label: "2.0L Diesel (1956cc)", cc: 1956 }, { label: "Hybrid (1451cc)", cc: 1451 }],
    "Gloster":       [{ label: "2.0L Diesel (1996cc)", cc: 1996 }],
    "ZS EV":         [{ label: "Electric", cc: 0 }],
    // Jeep
    "Compass":       [{ label: "1.4L Turbo Petrol (1368cc)", cc: 1368 }, { label: "2.0L Diesel (1956cc)", cc: 1956 }],
    "Meridian":      [{ label: "2.0L Diesel (1956cc)", cc: 1956 }],
    "Wrangler":      [{ label: "2.0L Turbo Petrol (1995cc)", cc: 1995 }],
    // Citroen
    "C3":            [{ label: "1.2L Petrol (1199cc)", cc: 1199 }, { label: "1.2L Turbo (1199cc)", cc: 1199 }],
    "C3 Aircross":   [{ label: "1.2L Turbo (1199cc)", cc: 1199 }],
    "C5 Aircross":   [{ label: "1.6L Turbo Petrol (1598cc)", cc: 1598 }, { label: "2.0L Diesel (1997cc)", cc: 1997 }],
    // BYD
    "Atto 3":        [{ label: "Electric", cc: 0 }],
    "e6":            [{ label: "Electric", cc: 0 }],
    "Seal":          [{ label: "Electric", cc: 0 }],
    // Isuzu
    "D-Max":         [{ label: "1.9L Diesel (1898cc)", cc: 1898 }, { label: "3.0L Diesel (2999cc)", cc: 2999 }],
    "MU-X":          [{ label: "3.0L Diesel (2999cc)", cc: 2999 }],
    // Force
    "Gurkha":        [{ label: "2.6L Diesel (2596cc)", cc: 2596 }],
    "Traveller":     [{ label: "2.6L Diesel (2596cc)", cc: 2596 }],
    // Premium
    "A-Class":       [{ label: "1.3L Petrol (1332cc)", cc: 1332 }, { label: "2.0L Diesel (1950cc)", cc: 1950 }],
    "C-Class":       [{ label: "1.5L Petrol (1496cc)", cc: 1496 }, { label: "2.0L Petrol (1991cc)", cc: 1991 }, { label: "2.0L Diesel (1950cc)", cc: 1950 }],
    "E-Class":       [{ label: "2.0L Petrol (1991cc)", cc: 1991 }, { label: "3.0L Diesel (2925cc)", cc: 2925 }],
    "GLA":           [{ label: "1.3L Petrol (1332cc)", cc: 1332 }, { label: "2.0L Diesel (1950cc)", cc: 1950 }],
    "GLC":           [{ label: "2.0L Petrol (1991cc)", cc: 1991 }, { label: "2.0L Diesel (1950cc)", cc: 1950 }],
    "GLE":           [{ label: "2.0L Petrol (1991cc)", cc: 1991 }, { label: "3.0L Diesel (2925cc)", cc: 2925 }],
    "1 Series":      [{ label: "1.5L Petrol (1499cc)", cc: 1499 }, { label: "2.0L Diesel (1995cc)", cc: 1995 }],
    "2 Series":      [{ label: "2.0L Petrol (1998cc)", cc: 1998 }],
    "3 Series":      [{ label: "2.0L Petrol (1998cc)", cc: 1998 }, { label: "2.0L Diesel (1995cc)", cc: 1995 }],
    "5 Series":      [{ label: "2.0L Petrol (1998cc)", cc: 1998 }, { label: "3.0L Diesel (2993cc)", cc: 2993 }],
    "X1":            [{ label: "1.5L Petrol (1499cc)", cc: 1499 }, { label: "2.0L Diesel (1995cc)", cc: 1995 }],
    "X3":            [{ label: "2.0L Petrol (1998cc)", cc: 1998 }, { label: "2.0L Diesel (1995cc)", cc: 1995 }],
    "X5":            [{ label: "3.0L Petrol (2998cc)", cc: 2998 }, { label: "3.0L Diesel (2993cc)", cc: 2993 }],
    "A3":            [{ label: "1.4L TFSI (1395cc)", cc: 1395 }, { label: "2.0L TDI (1968cc)", cc: 1968 }],
    "A4":            [{ label: "2.0L TFSI (1984cc)", cc: 1984 }, { label: "2.0L TDI (1968cc)", cc: 1968 }],
    "A6":            [{ label: "2.0L TFSI (1984cc)", cc: 1984 }, { label: "3.0L TDI (2967cc)", cc: 2967 }],
    "Q3":            [{ label: "1.4L TFSI (1395cc)", cc: 1395 }, { label: "2.0L TDI (1968cc)", cc: 1968 }],
    "Q5":            [{ label: "2.0L TFSI (1984cc)", cc: 1984 }, { label: "2.0L TDI (1968cc)", cc: 1968 }],
    "Q7":            [{ label: "3.0L TFSI (2995cc)", cc: 2995 }, { label: "3.0L TDI (2967cc)", cc: 2967 }],
    "XC40":          [{ label: "2.0L Petrol (1969cc)", cc: 1969 }, { label: "2.0L Diesel (1969cc)", cc: 1969 }, { label: "Electric", cc: 0 }],
    "XC60":          [{ label: "2.0L Petrol (1969cc)", cc: 1969 }, { label: "2.0L Diesel (1969cc)", cc: 1969 }],
    "XC90":          [{ label: "2.0L Petrol (1969cc)", cc: 1969 }, { label: "2.0L Diesel (1969cc)", cc: 1969 }],
    "S60":           [{ label: "2.0L Petrol (1969cc)", cc: 1969 }],
    "V60":           [{ label: "2.0L Petrol (1969cc)", cc: 1969 }],
    "XE":            [{ label: "2.0L Petrol (1997cc)", cc: 1997 }, { label: "2.0L Diesel (1999cc)", cc: 1999 }],
    "XF":            [{ label: "2.0L Petrol (1997cc)", cc: 1997 }, { label: "2.0L Diesel (1999cc)", cc: 1999 }],
    "F-Pace":        [{ label: "2.0L Petrol (1997cc)", cc: 1997 }, { label: "2.0L Diesel (1999cc)", cc: 1999 }],
    "I-Pace":        [{ label: "Electric", cc: 0 }],
    "Defender":      [{ label: "2.0L Petrol (1997cc)", cc: 1997 }, { label: "3.0L Diesel (2996cc)", cc: 2996 }],
    "Discovery Sport":[{ label: "2.0L Petrol (1997cc)", cc: 1997 }, { label: "2.0L Diesel (1999cc)", cc: 1999 }],
    "Discovery":     [{ label: "3.0L Diesel (2996cc)", cc: 2996 }],
    "Range Rover Evoque": [{ label: "2.0L Petrol (1997cc)", cc: 1997 }, { label: "2.0L Diesel (1999cc)", cc: 1999 }],
    "Range Rover Velar":  [{ label: "2.0L Petrol (1997cc)", cc: 1997 }, { label: "3.0L Diesel (2996cc)", cc: 2996 }],
    "Range Rover Sport":  [{ label: "3.0L Petrol (2996cc)", cc: 2996 }, { label: "3.0L Diesel (2996cc)", cc: 2996 }],
    "Range Rover":        [{ label: "4.4L Petrol (4395cc)", cc: 4395 }, { label: "3.0L Diesel (2996cc)", cc: 2996 }],
    "Cooper":        [{ label: "1.5L Petrol (1499cc)", cc: 1499 }, { label: "2.0L Petrol (1998cc)", cc: 1998 }],
    "Countryman":    [{ label: "2.0L Petrol (1998cc)", cc: 1998 }, { label: "2.0L Diesel (1995cc)", cc: 1995 }],
    "Clubman":       [{ label: "2.0L Petrol (1998cc)", cc: 1998 }],
    "Macan":         [{ label: "2.0L Petrol (1984cc)", cc: 1984 }],
    "Cayenne":       [{ label: "3.0L V6 Petrol (2995cc)", cc: 2995 }],
    "911":           [{ label: "3.0L Flat-6 (2981cc)", cc: 2981 }],
    "Panamera":      [{ label: "2.9L V6 Petrol (2894cc)", cc: 2894 }],
    "Taycan":        [{ label: "Electric", cc: 0 }],
    "ES":            [{ label: "2.5L Hybrid (2487cc)", cc: 2487 }],
    "NX":            [{ label: "2.5L Hybrid (2487cc)", cc: 2487 }],
    "RX":            [{ label: "2.5L Hybrid (2487cc)", cc: 2487 }],
    "LX":            [{ label: "3.5L V6 (3456cc)", cc: 3456 }],
  }
};

export default function VehicleSelector({ onVehicleSelect, initialData = {} }) {
  const [make, setMake] = useState(initialData.make || '');
  const [model, setModel] = useState(initialData.model || '');
  const [year, setYear] = useState(initialData.year || '');
  const [engine, setEngine] = useState(initialData.engine || '');
  const [showMobileConfirm, setShowMobileConfirm] = useState(false);
  const [pendingVehicle, setPendingVehicle] = useState(null);

  const availableModels = make ? VEHICLE_DATA.models[make] || [] : [];
  const allEngines = [...VEHICLE_DATA.engines.petrol, ...VEHICLE_DATA.engines.diesel, ...VEHICLE_DATA.engines.electric, ...VEHICLE_DATA.engines.hybrid];

  const handleSubmit = () => {
    if (make && model && year && engine) {
      const vehicleData = {
        make,
        model,
        year: parseInt(year),
        engine,
        fuel_type: engine.toLowerCase().includes('diesel') ? 'diesel' : 
                   engine.toLowerCase().includes('electric') ? 'electric' :
                   engine.toLowerCase().includes('hybrid') ? 'hybrid' : 'petrol'
      };
      
      // Check if mobile (screen width < 1024px)
      const isMobile = window.innerWidth < 1024;
      
      if (isMobile) {
        // Show confirmation popup on mobile
        setPendingVehicle(vehicleData);
        setShowMobileConfirm(true);
      } else {
        // Desktop: proceed directly
        onVehicleSelect(vehicleData);
      }
    }
  };

  const handleProceed = () => {
    setShowMobileConfirm(false);
    onVehicleSelect(pendingVehicle);
  };

  const handleDecline = () => {
    setShowMobileConfirm(false);
    setPendingVehicle(null);
  };

  const isComplete = make && model && year && engine;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3">
        <Select value={make} onValueChange={(v) => { setMake(v); setModel(''); }}>
          <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
            <SelectValue placeholder="Select Make" />
          </SelectTrigger>
          <SelectContent>
            {VEHICLE_DATA.makes.map((m) => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={model} onValueChange={setModel} disabled={!make}>
          <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
            <SelectValue placeholder="Select Model" />
          </SelectTrigger>
          <SelectContent>
            {availableModels.map((m) => (
              <SelectItem key={m} value={m}>{m}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={year} onValueChange={setYear} disabled={!model}>
          <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
            <SelectValue placeholder="Select Year" />
          </SelectTrigger>
          <SelectContent>
            {VEHICLE_DATA.years.map((y) => (
              <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={engine} onValueChange={setEngine} disabled={!year}>
          <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
            <SelectValue placeholder="Select Engine" />
          </SelectTrigger>
          <SelectContent>
            {allEngines.map((e) => (
              <SelectItem key={e} value={e}>{e}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Button
        onClick={handleSubmit}
        disabled={!isComplete}
        className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg"
      >
        <Check className="w-5 h-5 mr-2" />
        Confirm Vehicle
      </Button>

      {/* Mobile Confirmation Dialog */}
      <Dialog open={showMobileConfirm} onOpenChange={setShowMobileConfirm}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center">Confirm Vehicle</DialogTitle>
            <DialogDescription className="text-center">
              Please verify your vehicle details
            </DialogDescription>
          </DialogHeader>
          
          {pendingVehicle && (
            <div className="py-4">
              <div className="flex justify-center mb-6">
                <div className="w-16 h-16 rounded-full bg-[#003A70]/10 flex items-center justify-center">
                  <Car className="w-8 h-8 text-[#003A70]" />
                </div>
              </div>
              
              <div className="space-y-4 text-center">
                <div>
                  <p className="text-xs text-[#6B6B6B] mb-1">Vehicle</p>
                  <p className="text-lg font-bold text-[#1A1A1A]">
                    {pendingVehicle.make} {pendingVehicle.model}
                  </p>
                </div>
                
                <div>
                  <p className="text-xs text-[#6B6B6B] mb-1">Year</p>
                  <p className="text-base font-semibold text-[#1A1A1A]">
                    {pendingVehicle.year}
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col gap-3 mt-6">
                <Button
                  onClick={handleProceed}
                  className="h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold text-base"
                >
                  Proceed
                </Button>
                <Button
                  onClick={handleDecline}
                  variant="outline"
                  className="h-12 border-[#003A70] text-[#003A70] font-semibold text-base"
                >
                  Decline
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}