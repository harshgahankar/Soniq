// Contact sheet for review: node sheet.mjs out.png columns file...
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
const [out, cols, ...f] = process.argv.slice(2)
const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1900, height: 600 } })
await p.setContent(`<body style="margin:0;background:#26262e;display:grid;gap:8px;align-items:start;grid-template-columns:repeat(${cols},1fr);font:20px sans-serif;color:#fff">` + f.map((x) => `<div><img style="width:100%;display:block" src="data:image/${x.endsWith('png') ? 'png' : 'jpeg'};base64,${readFileSync(x).toString('base64')}">${x.split('/').pop()}</div>`).join(''))
await p.waitForFunction(() => [...document.images].every((i) => i.complete)); await p.screenshot({ path: out, fullPage: true }); await b.close()
