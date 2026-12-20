/** Component copy, plus the model-space point each label is pinned to when fully exploded. */
export const ANATOMY = [
  { id: 'shell', name: 'Outer earcup shell', spec: '1.2 mm wall, light ring, metal face', text: 'A domed enclosure that resists flex, so the cup never adds a voice of its own. The face is spun metal, the ring shows status at a glance.', point: [3.78, 1.0, 0], end: true, tall: true, focus: [3.5, 0.3] },
  { id: 'housing', name: 'Internal housing', spec: 'Processor, microphones, battery', text: 'The acoustic bulkhead. Electronics ride on its outer face, away from the driver, with microphones opening through the rim.', point: [2.6, 0.98, 0], focus: [2.6, 0] },
  { id: 'driver', name: 'Acoustic driver', spec: '40 mm composite dome', text: 'A copper coil moves a stiff violet-coated dome through a ring magnet. Low mass, long travel and nothing in front of it but mesh.', point: [1.8, -1.02, 0], focus: [1.7, 0] },
  { id: 'cushion', name: 'Cushion assembly', spec: 'Slow-recovery foam, magnetic carrier', text: 'The seal is part of the tuning. Foam density and depth are matched to the driver, and the carrier lifts off without tools.', point: [-0.62, -1.05, 0], focus: [0.6, 0] },
  { id: 'headband', name: 'Headband', spec: 'Sprung core, scalloped rest', text: 'A sprung spine under a soft-touch skin. The rest is scalloped to spread pressure along the crown rather than at one point.', point: [0, 3.65, 0], focus: [0, 3.2] },
  { id: 'adjust', name: 'Adjustment mechanism', spec: 'Aluminium yoke and slider', text: 'The yoke floats on two pivots while the slider sets height. Friction holds position, so there are no clicks next to your ear.', point: [-1.58, 1.85, 0], focus: [1.5, 1.4] },
]
