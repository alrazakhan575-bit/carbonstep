// Packs the build into one HTML file that opens with a double-click (no AI backend).
import { readFileSync, writeFileSync } from 'node:fs'
const read = (p) => readFileSync('dist' + p, 'utf8')
let js = ''
const html = read('/index.html')
  .replace(/<p id="hint".*?<\/p>/s, '')
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_, p) => { js = read(p).replace(/<\/script/gi, '<\\/script'); return '' })
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_, p) => `<style>${read(p)}</style>`)
  .replace('</body>', () => `<script type="module">${js}</script></body>`)
writeFileSync('CARBONSTEP.html', html)
