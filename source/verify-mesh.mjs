import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { assemble, pose, light } from '../docs/model.mjs'
import { raster } from '../docs/software.mjs'
const data = readFileSync(new URL('../docs/ivory.bin', import.meta.url))
const model = assemble(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength))
const renderer = raster(320)
for (let i = 0; i < 8; i++) {
  pose(model, i * 0.63, (i * Math.PI) / 4, 0.08, i % 2)
  light(model.meshes, i % 2)
  for (const mesh of model.meshes) {
    for (const attr of ['position', 'color', 'normal'])
      assert(mesh.geometry.getAttribute(attr).array.every(Number.isFinite))
  }
  renderer.draw(model.meshes)
  const area = renderer.rgba.filter((v, j) => j % 4 === 3 && v).length
  assert(area > 14000 && area < 35000)
}
console.log('Eight camera angles passed geometry, lighting and coverage checks.')
