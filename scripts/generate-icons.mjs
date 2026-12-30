// Tworzy ikony PNG i favicon.svg z jednego rysunku. Uruchom: npm run icons
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const cube = (x, y, fill, side) => `
  <g transform="translate(${x} ${y})">
    <rect width="150" height="150" rx="26" fill="${side}"/>
    <rect width="150" height="122" rx="26" fill="${fill}"/>
  </g>`
const blocks = [
  cube(96, 96, '#ffc928', '#a97c00'),
  cube(266, 96, '#ffffff', '#8ea4d8'),
  cube(96, 266, '#ffffff', '#8ea4d8'),
  cube(266, 266, '#ff8a3d', '#a8460f'),
].join('')
const cross = '<path d="M141 127l60 60M201 127l-60 60" stroke="#131a2b" stroke-width="22" stroke-linecap="round"/>'
const divide = '<path d="M305 327h72" stroke="#131a2b" stroke-width="20" stroke-linecap="round"/><circle cx="341" cy="297" r="13" fill="#131a2b"/><circle cx="341" cy="357" r="13" fill="#131a2b"/>'
const svg = (radius, scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${radius}" fill="#1d55d6"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${blocks}${cross}${divide}</g>
</svg>`

const out = new URL('../public/icons/', import.meta.url)
const png = (source, size, name) => sharp(Buffer.from(source), { density: 300 }).resize(size, size).png().toFile(new URL(name, out).pathname.replace(/^\/([A-Za-z]:)/, '$1'))

await writeFile(new URL('favicon.svg', out), svg(100))
await Promise.all([
  png(svg(100), 192, 'icon-192.png'),
  png(svg(100), 512, 'icon-512.png'),
  png(svg(0, 0.8), 512, 'icon-maskable-512.png'),
  png(svg(0, 0.9), 180, 'apple-touch-icon.png'),
])
console.log('Ikony gotowe.')
