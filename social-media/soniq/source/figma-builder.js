// Builds the carousel as native, editable Figma layers on the existing "insta post" page.
// Adds new sections beside what is already there and never edits or removes existing layers.
async function buildSoniq(figma, design, images) {
  const page = figma.root.children.find((p) => /insta.*post/i.test(p.name))
  if (!page) throw new Error(`No "insta post" page in "${figma.root.name}". Open the hackathon file first.`)
  await figma.setCurrentPageAsync(page)
  if (page.children.some((n) => n.name === design.slides[0].file)) throw new Error('This page already has a SONIQ carousel. Rename or remove it to build again.')

  // Fonts: style names differ between releases ("SemiBold", "Semi Bold"), so match without spaces.
  const WEIGHT = { 400: 'regular', 500: 'medium', 700: 'bold' }
  const fonts = await figma.listAvailableFontsAsync()
  const fontFor = (family, w) => {
    const hit = fonts.find((f) => f.fontName.family === family && f.fontName.style.replace(/\s/g, '').toLowerCase() === WEIGHT[w])
    if (!hit) throw new Error(`Font missing in Figma: ${family} ${WEIGHT[w]}`)
    return hit.fontName
  }
  const textStyles = {}
  const existing = await figma.getLocalTextStylesAsync()
  for (const [name, [family, w, size, lh, ls]] of Object.entries(design.styles)) {
    const fontName = fontFor(family, w)
    await figma.loadFontAsync(fontName)
    let s = existing.find((x) => x.name === `SONIQ/${name}`)
    if (!s) {
      s = figma.createTextStyle()
      s.name = `SONIQ/${name}`
      s.fontName = fontName
      s.fontSize = size
      s.lineHeight = { unit: 'PIXELS', value: lh }
      s.letterSpacing = { unit: 'PERCENT', value: ls }
    }
    textStyles[name] = { id: s.id, fontName }
  }

  const rgb = (hex) => ({ r: parseInt(hex.slice(1, 3), 16) / 255, g: parseInt(hex.slice(3, 5), 16) / 255, b: parseInt(hex.slice(5, 7), 16) / 255 })
  const collection = (await figma.variables.getLocalVariableCollectionsAsync()).find((c) => c.name === 'SONIQ') ?? figma.variables.createVariableCollection('SONIQ')
  const local = await figma.variables.getLocalVariablesAsync('COLOR')
  const vars = {}
  for (const [name, hex] of Object.entries(design.colors)) {
    let v = local.find((x) => x.variableCollectionId === collection.id && x.name === name)
    if (!v) {
      v = figma.variables.createVariable(name, collection, 'COLOR')
      v.scopes = ['ALL_FILLS', 'STROKE_COLOR']
      v.setValueForMode(collection.modes[0].modeId, rgb(hex))
    }
    vars[hex.toLowerCase()] = v
  }
  const solid = (hex) => {
    const paint = { type: 'SOLID', color: rgb(hex) }
    const v = vars[hex.toLowerCase()]
    return v ? figma.variables.setBoundVariableForPaint(paint, 'color', v) : paint
  }
  const hashes = {}
  const picture = (src) => {
    if (!images[src]) throw new Error(`Image missing: ${src}`)
    hashes[src] ??= figma.createImage(images[src]).hash
    return { type: 'IMAGE', scaleMode: 'FILL', imageHash: hashes[src] }
  }

  // Carousels on this page sit in rows: slides edge to edge, 272 between rows. SONIQ takes the next one.
  const rowY = page.children.length ? Math.max(...page.children.map((n) => n.y + n.height)) + 272 : 0
  const library = figma.createSection()
  library.name = 'SONIQ / Components'
  library.x = -4400
  library.y = rowY
  library.resizeWithoutConstraints(4200, 1600)
  library.fills = [{ type: 'SOLID', color: rgb('#1c1c23') }]
  const shelf = { x: 80, y: 80, row: 0 }
  const masters = new Map()

  const style = (n, o) => {
    n.name = o.name
    if ('fill' in o || 'stroke' in o || o.t !== 'image') n.fills = o.fill ? [solid(o.fill)] : []
    if (o.stroke) {
      n.strokes = [solid(o.stroke)]
      n.strokeWeight = o.sw ?? 1.5
      n.strokeAlign = 'INSIDE'
    }
    if (o.r) n.cornerRadius = o.r
    if (o.shadow) n.effects = [{ type: 'DROP_SHADOW', color: { r: 0, g: 0, b: 0, a: 0.6 }, offset: { x: 0, y: 30 }, radius: 60, spread: 0, visible: true, blendMode: 'NORMAL' }]
    if (o.opacity != null) n.opacity = o.opacity
  }
  const place = (n, o, parent) => {
    parent.appendChild(n)
    n.x = o.x
    n.y = o.y
    return n
  }
  const draw = (o, parent) => {
    if (o.t === 'text') {
      const n = figma.createText()
      n.fontName = textStyles[o.style].fontName
      n.textStyleId = textStyles[o.style].id
      n.characters = o.text
      n.name = o.name
      n.fills = [solid(o.color)]
      n.textAlignHorizontal = o.align
      if (o.upper) n.textCase = 'UPPER'
      n.textAutoResize = 'HEIGHT'
      n.resize(o.w, n.height)
      return place(n, o, parent)
    }
    if (o.t === 'svg') {
      const n = figma.createNodeFromSvg(o.svg)
      n.name = o.name
      n.clipsContent = false
      return place(n, o, parent)
    }
    if (o.t === 'glow' || o.t === 'fade') {
      const n = o.t === 'glow' ? figma.createEllipse() : figma.createRectangle()
      n.name = o.name
      n.resize(o.w, o.h)
      const c = rgb(o.color)
      const stops = o.t === 'glow' ? [[0, 1], [1, 0]] : [[0, 0], [0.7, 1]]
      n.fills = [{ type: o.t === 'glow' ? 'GRADIENT_RADIAL' : 'GRADIENT_LINEAR', gradientTransform: o.t === 'glow' ? [[1, 0, 0], [0, 1, 0]] : [[0, 1, 0], [-1, 0, 1]], gradientStops: stops.map(([position, a]) => ({ position, color: { ...c, a } })) }]
      n.opacity = o.opacity ?? 1
      return place(n, o, parent)
    }
    if (o.t === 'image' || o.t === 'rect') {
      const n = figma.createRectangle()
      n.resize(o.w, o.h)
      style(n, o)
      if (o.t === 'image') n.fills = [picture(o.src)]
      return place(n, o, parent)
    }
    if (o.t === 'frame') {
      const n = figma.createFrame()
      n.resize(o.w, o.h)
      style(n, o)
      n.clipsContent = true
      o.kids.forEach((k) => draw(k, n))
      return place(n, o, parent)
    }
    // Component: one master per size, then instances with their own screen and words.
    const key = `${o.comp} ${o.w}x${o.h}`
    if (!masters.has(key)) {
      const m = figma.createComponent()
      m.resize(o.w, o.h)
      style(m, { ...o, ...o.props })
      m.name = `SONIQ/${o.comp}/${o.w}`
      m.clipsContent = !o.props.open && !!o.props.r
      o.kids.forEach((k) => draw(k, m))
      if (shelf.x + o.w > 4120) Object.assign(shelf, { x: 80, y: shelf.y + shelf.row + 80, row: 0 })
      place(m, shelf, library)
      shelf.x += o.w + 80
      shelf.row = Math.max(shelf.row, o.h)
      masters.set(key, m)
    }
    const n = masters.get(key).createInstance()
    place(n, o, parent)
    n.name = o.name
    o.kids.forEach((k, i) => {
      const child = n.children[i]
      if (k.t === 'image') child.fills = [picture(k.src)]
      if (k.t === 'text' && child.characters !== k.text) child.characters = k.text
    })
    return n
  }

  const made = []
  const frames = []
  design.slides.forEach((s, i) => {
    const f = figma.createFrame()
    f.name = s.file
    f.resize(1080, 1350)
    f.fills = [solid('#09090B')]
    f.clipsContent = true
    s.kids.forEach((k) => draw(k, f))
    place(f, { x: i * 1080, y: rowY }, page)
    f.exportSettings = [{ format: 'PNG', constraint: { type: 'SCALE', value: 1 } }]
    frames.push(f)
    made.push({ id: f.id, name: f.name, layers: f.children.length })
  })
  library.resizeWithoutConstraints(4200, shelf.y + shelf.row + 80)
  figma.viewport.scrollAndZoomIntoView(frames)
  return { file: figma.root.name, page: page.name, slides: made, components: masters.size }
}
