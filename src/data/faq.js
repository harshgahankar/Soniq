export const FAQ_TOPICS = [
  {
    id: 'setup', name: 'Product setup',
    items: [
      { q: 'How do I pair my headphones for the first time?', a: 'Hold the power button for three seconds until the status light pulses white, then choose your SONIQ product in your phone’s Bluetooth settings. Air earbuds enter pairing automatically the first time the case is opened.' },
      { q: 'How do I switch between listening modes?', a: 'Press the mode button on the right earcup to cycle through Noise Cancellation, Transparency and Standard. On Air, press and hold either bud.' },
      { q: 'How should the headband fit?', a: 'Start with the sliders closed, put the headphones on, then extend each side until the cushions surround your ears without pressing on them. The band should rest, not squeeze.' },
      { q: 'Which ear tips should I use with Air?', a: 'Start with medium. If low frequencies sound thin or the bud loosens when you walk, go one size up. If you feel pressure, go one size down. It is normal to use a different size in each ear.' },
    ],
  },
  {
    id: 'connectivity', name: 'Connectivity',
    items: [
      { q: 'Can I connect to two devices at once?', a: 'Yes. X1, X1 Pro and Air keep two active connections. Audio follows whichever device starts playing, and calls always take priority.' },
      { q: 'How do I use LDAC?', a: 'Connect X1, X1 Pro or Studio to a device that supports LDAC, then turn on HD audio in that device’s Bluetooth settings. Battery life on X1 is 28 hours in this mode with noise cancellation on.' },
      { q: 'Can I listen with a cable?', a: 'X1, X1 Pro and Studio accept a 3.5 mm cable. X1 Pro also accepts digital audio over USB-C at up to 24-bit / 96 kHz.' },
    ],
  },
  {
    id: 'charging', name: 'Charging',
    items: [
      { q: 'How long does a full charge take?', a: 'X1 takes 90 minutes, X1 Pro 105 minutes, Studio 120 minutes, and the Air case 60 minutes.' },
      { q: 'What does a ten-minute charge give me?', a: 'Five hours on X1, six on X1 Pro, four on Studio and two on Air.' },
      { q: 'Can I listen while charging?', a: 'Yes, on every over-ear model. Air earbuds charge in their case, so you can use one while the other charges.' },
      { q: 'How do I look after the battery?', a: 'Store headphones between 20% and 80% if you will not use them for a month or more, and keep them away from direct heat.' },
    ],
  },
  {
    id: 'care', name: 'Product care',
    items: [
      { q: 'How do I clean the cushions?', a: 'Wipe with a soft cloth dampened with water, then let them air-dry away from heat. Avoid alcohol, which dries protein leather.' },
      { q: 'How often should cushions be replaced?', a: 'With daily use, every 12 to 18 months. Replace them sooner if the surface creases permanently or bass begins to feel light.' },
      { q: 'Are SONIQ headphones water resistant?', a: 'They tolerate light moisture but are not designed for swimming, showers or heavy rain. Dry them before returning them to the case.' },
    ],
  },
  {
    id: 'warranty', name: 'Warranty',
    items: [
      { q: 'What does the warranty cover?', a: 'SONIQ headphones and earbuds carry a two-year limited warranty against defects in materials and workmanship. Accessories carry one year.' },
      { q: 'What is not covered?', a: 'Normal cushion wear, accidental damage, liquid damage and modifications.' },
      { q: 'What do I need to keep?', a: 'Your proof of purchase and the serial number, engraved inside the left slider.' },
    ],
  },
  {
    id: 'troubleshooting', name: 'Troubleshooting',
    items: [
      { q: 'My headphones will not turn on', a: 'Charge for fifteen minutes with a cable you know works, then hold the power button for ten seconds. The status light flashes amber once when the headphones restart.' },
      { q: 'Sound cuts out or stutters', a: 'Move your phone to the same side as the right earcup and away from microwaves and crowded Wi-Fi routers. If it continues, change LDAC to AAC in your Bluetooth settings.' },
      { q: 'Noise cancellation feels weaker than before', a: 'Check that the cushions seal fully around your ears, especially over glasses. Then brush dust from the microphone openings along the rim of each cup.' },
      { q: 'How do I reset everything?', a: 'Hold the mode and power buttons together for ten seconds until the light flashes three times. Remove SONIQ from your phone’s Bluetooth list and pair again.' },
    ],
  },
]

export const SETUP_GUIDES = [
  { slug: 'x1', title: 'X1 and X1 Pro', steps: ['Charge for a full cycle, or ten minutes to get started.', 'Hold the power button for three seconds until the light pulses white.', 'Select your headphones in Bluetooth settings.', 'Extend each slider until the cushions seal.', 'Press the mode button to choose how much of the room you hear.'] },
  { slug: 'air', title: 'Air', steps: ['Open the case next to your phone.', 'Select SONIQ Air in Bluetooth settings.', 'Insert each bud and twist back slightly to seal.', 'Try another tip size if bass feels thin.', 'Press and hold either bud to change mode.'] },
  { slug: 'studio', title: 'Studio', steps: ['Insert the cable into the left cup and turn until it clicks.', 'Connect to your interface, using the 6.3 mm adapter if needed.', 'Let the suspended strap find its own height.', 'Begin at low volume and raise it to your working level.'] },
]
