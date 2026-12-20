import { extent } from './model.mjs'
// Small depth-buffered software renderer for browsers without WebGL 2.
export function raster(width) {
  const depth = new Float32Array(width * width)
  const rgba = new Uint8ClampedArray(width * width * 4)
  const scale = width / extent
  const cache = new WeakMap()
  function draw(meshes) {
    depth.fill(-Infinity)
    rgba.fill(0)
    for (const mesh of meshes) {
      const { attributes, index } = mesh.geometry
      const m = mesh.matrixWorld.elements,
        v = attributes.position.array,
        c = attributes.color.array
      if (!cache.has(mesh)) cache.set(mesh, new Float32Array(v.length))
      const p = cache.get(mesh)
      for (let i = 0; i < v.length; i += 3) {
        let x = v[i],
          y = v[i + 1],
          z = v[i + 2]
        p[i] = (m[0] * x + m[4] * y + m[8] * z + m[12]) * scale + width * 0.5
        p[i + 1] = width * 0.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) * scale
        p[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]
      }
      const idx = index?.array,
        n = idx ? idx.length : v.length / 3
      for (let i = 0; i < n; i += 3) {
        const a = idx ? 3 * idx[i] : 3 * i,
          b = idx ? 3 * idx[i + 1] : a + 3,
          d = idx ? 3 * idx[i + 2] : a + 6
        const ax = p[a],
          ay = p[a + 1],
          bx = p[b],
          by = p[b + 1],
          cx = p[d],
          cy = p[d + 1]
        const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if (Math.abs(den) < 0.0001) continue
        const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))),
          x1 = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx)))
        const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy))),
          y1 = Math.min(width - 1, Math.floor(Math.max(ay, by, cy)))
        const da = (by - cy) / den,
          db = (cy - ay) / den,
          ea = (cx - bx) / den,
          eb = (ax - cx) / den
        for (let y = y0; y <= y1; y++) {
          let u = da * (x0 - cx) + ea * (y - cy),
            w = db * (x0 - cx) + eb * (y - cy)
          for (let x = x0; x <= x1; x++, u += da, w += db) {
            const t = 1 - u - w
            if (u < -0.00001 || w < -0.00001 || t < -0.00001) continue
            const z = u * p[a + 2] + w * p[b + 2] + t * p[d + 2],
              j = y * width + x
            if (z <= depth[j]) continue
            depth[j] = z
            const pix = j * 4
            rgba[pix] = 255 * (u * c[a] + w * c[b] + t * c[d])
            rgba[pix + 1] = 255 * (u * c[a + 1] + w * c[b + 1] + t * c[d + 1])
            rgba[pix + 2] = 255 * (u * c[a + 2] + w * c[b + 2] + t * c[d + 2])
            rgba[pix + 3] = 255
          }
        }
      }
    }
  }
  return { draw, rgba }
}
