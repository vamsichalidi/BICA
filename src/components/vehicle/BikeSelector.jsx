import React, { useState } from 'react';
import { useVehicle } from './VehicleContext';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const BIKE_DATA = {
  makes: ['Hero', 'Bajaj', 'Honda', 'Yamaha', 'TVS', 'Royal Enfield', 'Suzuki', 'KTM', 'Harley-Davidson', 'Kawasaki', 'Jawa', 'Triumph', 'BMW Motorrad', 'Ducati'],

  models: {
    'Hero': ['Splendor Plus', 'Splendor Pro', 'HF Deluxe', 'Passion Plus', 'Glamour', 'Xtreme 160R', 'Xtreme 200S', 'Destini 125', 'Maestro Edge 125', 'Xoom 110'],
    'Bajaj': ['CT 100', 'Platina 100', 'Platina 110', 'Pulsar 125', 'Pulsar 150', 'Pulsar 180', 'Pulsar NS200', 'Pulsar RS200', 'Pulsar N250', 'Avenger Street 160', 'Avenger Cruise 220', 'Dominar 400', 'Chetak (EV)'],
    'Honda': ['CD 110 Dream', 'CB Shine 125', 'CB Unicorn 160', 'Hornet 2.0', 'SP 125', 'SP 160', 'Dio 110', 'Activa 6G', 'Activa 125', 'CB300R', 'CBR650R', 'Africa Twin'],
    'Yamaha': ['Saluto 125', 'FZ-S V3', 'FZ 25', 'MT-15 V2', 'YZF-R15 V4', 'YZF-R3', 'YZF-R7', 'FZ-X', 'Fascino 125', 'Ray ZR 125'],
    'TVS': ['Sport 100', 'Star City+', 'Radeon', 'Apache RTR 160', 'Apache RTR 180', 'Apache RTR 200 4V', 'Apache RR 310', 'Jupiter', 'Ntorq 125', 'iQube (EV)'],
    'Royal Enfield': ['Bullet 350', 'Classic 350', 'Meteor 350', 'Hunter 350', 'Thunderbird 350X', 'Himalayan', 'Scram 411', 'Interceptor 650', 'Continental GT 650', 'Super Meteor 650'],
    'Suzuki': ['Access 125', 'Burgman Street 125', 'Gixxer 150', 'Gixxer 250', 'Gixxer SF 250', 'V-Strom SX 250'],
    'KTM': ['125 Duke', '200 Duke', '250 Duke', '390 Duke', 'RC 125', 'RC 200', 'RC 390', '250 Adventure', '390 Adventure'],
    'Harley-Davidson': ['Street 750', 'Iron 883', 'Forty-Eight', 'Fat Boy', 'Sportster S', 'Nightster', 'Pan America 1250'],
    'Kawasaki': ['Ninja 300', 'Ninja 400', 'Ninja 650', 'Ninja ZX-6R', 'Z650', 'Z900', 'Versys 650', 'W175'],
    'Jawa': ['42', 'Classic', 'Perak', '42 FJ', 'Yezdi Adventure', 'Yezdi Scrambler', 'Yezdi Roadster'],
    'Triumph': ['Trident 660', 'Street Twin 900', 'Bonneville T100', 'Speed Triple 1200', 'Tiger 900', 'Tiger 1200'],
    'BMW Motorrad': ['G 310 R', 'G 310 GS', 'F 900 R', 'S 1000 R', 'S 1000 RR', 'R 1250 GS'],
    'Ducati': ['Monster 937', 'Scrambler 800', 'Panigale V2', 'Panigale V4', 'Multistrada V2', 'DesertX'],
  },

  // engine CC variants per model
  engineVariants: {
    'Splendor Plus':      [{ label: '97.2cc', cc: 97 }],
    'Splendor Pro':       [{ label: '97.2cc', cc: 97 }],
    'HF Deluxe':          [{ label: '97.2cc', cc: 97 }],
    'Passion Plus':       [{ label: '97.2cc', cc: 97 }],
    'Glamour':            [{ label: '124.7cc', cc: 125 }],
    'Xtreme 160R':        [{ label: '163cc', cc: 163 }],
    'Xtreme 200S':        [{ label: '199.6cc', cc: 200 }],
    'Destini 125':        [{ label: '124.6cc', cc: 125 }],
    'Maestro Edge 125':   [{ label: '124.6cc', cc: 125 }],
    'Xoom 110':           [{ label: '110cc', cc: 110 }],
    'CT 100':             [{ label: '102cc', cc: 102 }],
    'Platina 100':        [{ label: '102cc', cc: 102 }],
    'Platina 110':        [{ label: '115cc', cc: 115 }],
    'Pulsar 125':         [{ label: '124.4cc', cc: 124 }],
    'Pulsar 150':         [{ label: '149.5cc', cc: 150 }],
    'Pulsar 180':         [{ label: '178.6cc', cc: 179 }],
    'Pulsar NS200':       [{ label: '199.5cc', cc: 200 }],
    'Pulsar RS200':       [{ label: '199.5cc', cc: 200 }],
    'Pulsar N250':        [{ label: '249.6cc', cc: 250 }],
    'Avenger Street 160': [{ label: '160cc', cc: 160 }],
    'Avenger Cruise 220': [{ label: '220cc', cc: 220 }],
    'Dominar 400':        [{ label: '373cc', cc: 373 }],
    'Chetak (EV)':        [{ label: 'Electric', cc: 0 }],
    'CD 110 Dream':       [{ label: '109.5cc', cc: 110 }],
    'CB Shine 125':       [{ label: '124.7cc', cc: 125 }],
    'CB Unicorn 160':     [{ label: '162.7cc', cc: 163 }],
    'Hornet 2.0':         [{ label: '184.4cc', cc: 184 }],
    'SP 125':             [{ label: '124.7cc', cc: 125 }],
    'SP 160':             [{ label: '162.7cc', cc: 163 }],
    'Dio 110':            [{ label: '109.5cc', cc: 110 }],
    'Activa 6G':          [{ label: '109.5cc', cc: 110 }],
    'Activa 125':         [{ label: '124.9cc', cc: 125 }],
    'CB300R':             [{ label: '293cc', cc: 293 }],
    'CBR650R':            [{ label: '648.7cc', cc: 649 }],
    'Africa Twin':        [{ label: '1084cc', cc: 1084 }],
    'Saluto 125':         [{ label: '125cc', cc: 125 }],
    'FZ-S V3':            [{ label: '149cc', cc: 149 }],
    'FZ 25':              [{ label: '249cc', cc: 249 }],
    'MT-15 V2':           [{ label: '155cc', cc: 155 }],
    'YZF-R15 V4':         [{ label: '155cc', cc: 155 }],
    'YZF-R3':             [{ label: '321cc', cc: 321 }],
    'YZF-R7':             [{ label: '689cc', cc: 689 }],
    'FZ-X':               [{ label: '149cc', cc: 149 }],
    'Fascino 125':        [{ label: '125cc', cc: 125 }],
    'Ray ZR 125':         [{ label: '125cc', cc: 125 }],
    'Sport 100':          [{ label: '99.7cc', cc: 100 }],
    'Star City+':         [{ label: '109.7cc', cc: 110 }],
    'Radeon':             [{ label: '109.7cc', cc: 110 }],
    'Apache RTR 160':     [{ label: '159.7cc', cc: 160 }],
    'Apache RTR 180':     [{ label: '177.4cc', cc: 177 }],
    'Apache RTR 200 4V':  [{ label: '197.75cc', cc: 198 }],
    'Apache RR 310':      [{ label: '312.2cc', cc: 312 }],
    'Jupiter':            [{ label: '109.7cc', cc: 110 }],
    'Ntorq 125':          [{ label: '124.8cc', cc: 125 }],
    'iQube (EV)':         [{ label: 'Electric', cc: 0 }],
    'Bullet 350':         [{ label: '346cc', cc: 346 }],
    'Classic 350':        [{ label: '349cc', cc: 349 }],
    'Meteor 350':         [{ label: '349cc', cc: 349 }],
    'Hunter 350':         [{ label: '349cc', cc: 349 }],
    'Thunderbird 350X':   [{ label: '346cc', cc: 346 }],
    'Himalayan':          [{ label: '411cc', cc: 411 }],
    'Scram 411':          [{ label: '411cc', cc: 411 }],
    'Interceptor 650':    [{ label: '648cc', cc: 648 }],
    'Continental GT 650': [{ label: '648cc', cc: 648 }],
    'Super Meteor 650':   [{ label: '648cc', cc: 648 }],
    'Access 125':         [{ label: '124.6cc', cc: 125 }],
    'Burgman Street 125': [{ label: '124.6cc', cc: 125 }],
    'Gixxer 150':         [{ label: '154.9cc', cc: 155 }],
    'Gixxer 250':         [{ label: '249cc', cc: 249 }],
    'Gixxer SF 250':      [{ label: '249cc', cc: 249 }],
    'V-Strom SX 250':     [{ label: '249cc', cc: 249 }],
    '125 Duke':           [{ label: '124.7cc', cc: 125 }],
    '200 Duke':           [{ label: '199.5cc', cc: 200 }],
    '250 Duke':           [{ label: '248.8cc', cc: 249 }],
    '390 Duke':           [{ label: '373.3cc', cc: 373 }],
    'RC 125':             [{ label: '124.7cc', cc: 125 }],
    'RC 200':             [{ label: '199.5cc', cc: 200 }],
    'RC 390':             [{ label: '373.3cc', cc: 373 }],
    '250 Adventure':      [{ label: '248.8cc', cc: 249 }],
    '390 Adventure':      [{ label: '373.3cc', cc: 373 }],
    'Street 750':         [{ label: '749cc', cc: 749 }],
    'Iron 883':           [{ label: '883cc', cc: 883 }],
    'Forty-Eight':        [{ label: '1202cc', cc: 1202 }],
    'Fat Boy':            [{ label: '1868cc', cc: 1868 }],
    'Sportster S':        [{ label: '1252cc', cc: 1252 }],
    'Nightster':          [{ label: '975cc', cc: 975 }],
    'Pan America 1250':   [{ label: '1252cc', cc: 1252 }],
    'Ninja 300':          [{ label: '296cc', cc: 296 }],
    'Ninja 400':          [{ label: '399cc', cc: 399 }],
    'Ninja 650':          [{ label: '649cc', cc: 649 }],
    'Ninja ZX-6R':        [{ label: '636cc', cc: 636 }],
    'Z650':               [{ label: '649cc', cc: 649 }],
    'Z900':               [{ label: '948cc', cc: 948 }],
    'Versys 650':         [{ label: '649cc', cc: 649 }],
    'W175':               [{ label: '177cc', cc: 177 }],
    '42':                 [{ label: '293cc', cc: 293 }],
    'Classic':            [{ label: '293cc', cc: 293 }],
    'Perak':              [{ label: '334cc', cc: 334 }],
    '42 FJ':              [{ label: '293cc', cc: 293 }],
    'Yezdi Adventure':    [{ label: '334cc', cc: 334 }],
    'Yezdi Scrambler':    [{ label: '334cc', cc: 334 }],
    'Yezdi Roadster':     [{ label: '334cc', cc: 334 }],
    'Trident 660':        [{ label: '660cc', cc: 660 }],
    'Street Twin 900':    [{ label: '900cc', cc: 900 }],
    'Bonneville T100':    [{ label: '900cc', cc: 900 }],
    'Speed Triple 1200':  [{ label: '1160cc', cc: 1160 }],
    'Tiger 900':          [{ label: '888cc', cc: 888 }],
    'Tiger 1200':         [{ label: '1160cc', cc: 1160 }],
    'G 310 R':            [{ label: '313cc', cc: 313 }],
    'G 310 GS':           [{ label: '313cc', cc: 313 }],
    'F 900 R':            [{ label: '895cc', cc: 895 }],
    'S 1000 R':           [{ label: '999cc', cc: 999 }],
    'S 1000 RR':          [{ label: '999cc', cc: 999 }],
    'R 1250 GS':          [{ label: '1254cc', cc: 1254 }],
    'Monster 937':        [{ label: '937cc', cc: 937 }],
    'Scrambler 800':      [{ label: '803cc', cc: 803 }],
    'Panigale V2':        [{ label: '955cc', cc: 955 }],
    'Panigale V4':        [{ label: '1103cc', cc: 1103 }],
    'Multistrada V2':     [{ label: '937cc', cc: 937 }],
    'DesertX':            [{ label: '937cc', cc: 937 }],
  }
};

const YEARS = Array.from({ length: 21 }, (_, i) => 2026 - i); // 2026 to 2006

export default function BikeSelector({ onSelect }) {
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [engineIdx, setEngineIdx] = useState('');

  const models = make ? BIKE_DATA.models[make] || [] : [];
  const engineVariants = model ? (BIKE_DATA.engineVariants[model] || []) : [];
  const selectedEngine = engineIdx !== '' ? engineVariants[parseInt(engineIdx)] : null;

  const handleSubmit = async () => {
    if (!make || !model || !year || !selectedEngine) {
      return;
    }
    const bike = {
      vehicle_type: 'bike',
      make,
      model,
      year: parseInt(year),
      engine_cc: selectedEngine.cc,
      fuel_type: selectedEngine.label === 'Electric' ? 'electric' : 'petrol',
    };
    if (onSelect) onSelect(bike);
  };

  const isComplete = make && model && year && engineIdx !== '';

  return (
    <div className="space-y-3">
      <Select value={make} onValueChange={(v) => { setMake(v); setModel(''); setEngineIdx(''); }}>
        <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
          <SelectValue placeholder="Select Bike Make" />
        </SelectTrigger>
        <SelectContent>
          {BIKE_DATA.makes.map(m => (
            <SelectItem key={m} value={m}>{m}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={model} onValueChange={(v) => { setModel(v); setEngineIdx(''); }} disabled={!make}>
        <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
          <SelectValue placeholder="Select Model" />
        </SelectTrigger>
        <SelectContent>
          {models.map(m => (
            <SelectItem key={m} value={m}>{m}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={year} onValueChange={setYear} disabled={!model}>
        <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
          <SelectValue placeholder="Select Year" />
        </SelectTrigger>
        <SelectContent>
          {YEARS.map(y => (
            <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={engineIdx} onValueChange={setEngineIdx} disabled={!year || engineVariants.length === 0}>
        <SelectTrigger className="h-12 bg-white border-gray-200 rounded-lg">
          <SelectValue placeholder="Select Engine CC" />
        </SelectTrigger>
        <SelectContent>
          {engineVariants.map((e, i) => (
            <SelectItem key={i} value={i.toString()}>{e.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        onClick={handleSubmit}
        disabled={!isComplete}
        className="w-full h-12 bg-[#003A70] hover:bg-[#002855] text-white font-semibold rounded-lg"
      >
        Select This Bike
      </Button>
    </div>
  );
}