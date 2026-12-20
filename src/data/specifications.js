// Authored specifications for the SONIQ collection. Pages read numbers from here only.
export const SPECS = {
  x1: {
    driver: '40 mm composite dynamic', driverMm: 40,
    battery: '40 h with ANC, 55 h without', batteryH: 40,
    weight: '264 g', weightG: 264,
    anc: 'Adaptive, 8 microphones',
    bluetooth: '5.4', connectivity: 'Bluetooth 5.4, 3.5 mm',
    charging: 'USB-C, 90 min full charge', quickCharge: '10 min for 5 h',
    response: '10 Hz – 40 kHz', codecs: 'SBC, AAC, LDAC, LC3',
  },
  'x1-pro': {
    driver: '45 mm carbon-weave dynamic', driverMm: 45,
    battery: '50 h with ANC, 70 h without', batteryH: 50,
    weight: '298 g', weightG: 298,
    anc: 'Adaptive, 10 microphones',
    bluetooth: '5.4', connectivity: 'Bluetooth 5.4, USB-C audio, 3.5 mm',
    charging: 'USB-C, 105 min full charge', quickCharge: '10 min for 6 h',
    response: '5 Hz – 48 kHz', codecs: 'SBC, AAC, LDAC, LC3',
  },
  air: {
    driver: '11 mm dynamic', driverMm: 11,
    battery: '8 h per charge, 32 h with case', batteryH: 8,
    weight: '5.2 g per earbud', weightG: 5.2,
    anc: 'Active, 6 microphones',
    bluetooth: '5.4', connectivity: 'Bluetooth 5.4',
    charging: 'USB-C case, 60 min full charge', quickCharge: '10 min for 2 h',
    response: '20 Hz – 20 kHz', codecs: 'SBC, AAC, LC3',
  },
  studio: {
    driver: '50 mm vented dynamic', driverMm: 50,
    battery: '60 h', batteryH: 60,
    weight: '310 g', weightG: 310,
    anc: 'None, vented design',
    bluetooth: '5.3', connectivity: 'Bluetooth 5.3, locking 3.5 mm',
    charging: 'USB-C, 120 min full charge', quickCharge: '10 min for 4 h',
    response: '8 Hz – 42 kHz', codecs: 'SBC, AAC, LDAC',
  },
  'carrying-case': { dimensions: '218 × 190 × 72 mm', weight: '240 g', weightG: 240, material: 'EVA shell, woven textile', fits: 'X1, X1 Pro, Studio' },
  'charging-cable': { dimensions: '2 m', weight: '46 g', weightG: 46, material: 'Braided nylon, aluminium', fits: 'All SONIQ products' },
  'ear-cushions': { dimensions: '98 × 84 × 24 mm', weight: '38 g per pair', weightG: 38, material: 'Protein leather, memory foam', fits: 'X1, X1 Pro' },
  'headphone-stand': { dimensions: '130 × 130 × 268 mm', weight: '1.1 kg', weightG: 1100, material: 'Aluminium, steel, silicone', fits: 'All over-ear headphones' },
}

export const SPEC_LABELS = {
  driver: 'Driver', battery: 'Battery life', weight: 'Weight', anc: 'Noise cancellation',
  connectivity: 'Connectivity', charging: 'Charging', quickCharge: 'Quick charge',
  response: 'Frequency response', codecs: 'Audio codecs',
  dimensions: 'Dimensions', material: 'Materials', fits: 'Compatible with',
}

// X1 battery by listening mode; hours agree with SPECS.x1.battery.
export const X1_BATTERY_MODES = [
  { id: 'anc', name: 'Noise cancellation', hours: 40, note: 'Eight microphones active, AAC streaming.' },
  { id: 'transparency', name: 'Transparency', hours: 44, note: 'Outside sound mixed in, AAC streaming.' },
  { id: 'standard', name: 'Standard', hours: 55, note: 'Microphones resting, AAC streaming.' },
  { id: 'hires', name: 'Hi-res with ANC', hours: 28, note: 'LDAC streaming at full bitrate, cancellation on.' },
]
