import * as T from './three.mjs'
const { PI, sin, cos } = Math,
  TAU = PI * 2
export const extent = 4.45
const base = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
function piece(parent, geo, kind, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(geo, base)
  const n = geo.attributes.position.count
  geo.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3))
  obj.userData.kind = kind
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
function group(parent, x, y, z) {
  const obj = new T.Group()
  obj.position.set(x, y, z)
  parent.add(obj)
  return obj
}
function orb(parent, kind, x, y, z, a, b = a, c = a, n = 16) {
  const o = piece(parent, new T.SphereGeometry(1, n, n / 2), kind, x, y, z)
  o.scale.set(a, b, c)
  return o
}
function pendant(parent, x, y, z, size) {
  const pivot = group(parent, x, y, z)
  pivot.scale.setScalar(size)
  const shape = new T.Shape()
  const profile = [
    [0, 0.34],
    [0.073, 0.238],
    [0.04, 0.217],
    [0.04, 0.06],
    [0.178, 0.06],
    [0.201, 0.094],
    [0.298, 0],
    [0.201, -0.094],
    [0.178, -0.06],
    [0.04, -0.06],
    [0.04, -0.48],
    [0.087, -0.511],
    [0, -0.65],
    [-0.087, -0.511],
    [-0.04, -0.48],
    [-0.04, -0.06],
    [-0.178, -0.06],
    [-0.201, -0.094],
    [-0.298, 0],
    [-0.201, 0.094],
    [-0.178, 0.06],
    [-0.04, 0.06],
    [-0.04, 0.217],
    [-0.073, 0.238],
  ]
  for (const [i, [u, v]] of profile.entries()) i ? shape.lineTo(u, v) : shape.moveTo(u, v)
  shape.closePath()
  piece(
    pivot,
    new T.ExtrudeGeometry(shape, {
      depth: 0.047,
      bevelSize: 0.012,
      bevelThickness: 0.016,
      bevelSegments: 2,
    }),
    'silver',
  )
  for (const sign of [1, -1]) {
    const side = group(pivot, 0, 0, 0.024)
    side.rotation.y = sign === 1 ? 0 : PI
    piece(side, new T.TorusGeometry(0.144, 0.011, 6, 36), 'silver', 0, 0, 0.04)
    orb(side, 'metal', 0, 0, 0.048, 0.1, 0.105, 0.045)
    piece(side, new T.OctahedronGeometry(0.076), 'ruby', 0, 0, 0.093).scale.set(1, 1.32, 0.85)
    for (let j = 0; j < 4; j++) {
      orb(side, 'metal', 0, -0.151 - j * 0.092, 0.047, 0.022, 0.028, 0.018, 8)
    }
  }
  return pivot
}
function rose(parent) {
  const bloom = group(parent, 0.748, -0.787, 0.668)
  bloom.rotation.set(-0.22, 0.22, -0.29)
  const anchor = group(bloom, 0, 0, 0)
  for (let i = 0; i < 5; i++) {
    const leaf = group(anchor, 0, 0, -0.028)
    leaf.rotation.z = [0.62, 1.17, 2.9, 3.55, 4.14][i]
    const l = orb(leaf, 'leaf', 0, 0.235, 0, 0.068, 0.205, 0.028)
    l.rotation.y = 0.52
    l.rotation.x = -0.28
    orb(leaf, 'silver', 0, 0.236, 0.021, 0.004, 0.157, 0.005, 8).rotation.x = -0.28
  }
  for (let i = 0; i < 24; i++) {
    const p = i / 23,
      angle = i * 2.39996,
      vertices = [],
      indices = []
    const w = 10,
      h = 7
    for (let j = 0; j <= h; j++)
      for (let k = 0; k <= w; k++) {
        const u = (k / w) * 2 - 1,
          v = j / h
        const a = angle + u * (1.38 - 0.56 * p) * (0.46 + 0.54 * Math.sqrt(v)) + 0.27 * v
        const rad =
          (0.029 + p * 0.281) * (0.34 + 0.64 * v - 0.23 * u * u + 0.16 * Math.pow(v, 5)) + 0.018 * u * v
        const z =
          (0.268 - 0.18 * p * p) * v -
          0.068 * (u * u) * v +
          0.017 * sin(6 * u + angle) * v * v -
          0.052 * Math.pow(v, 7) * p
        vertices.push(rad * cos(a), rad * sin(a), z)
        let m = vertices.length / 3 - 1
        if (k && j) indices.push(m - w - 2, m - w - 1, m, m - w - 2, m, m - 1)
      }
    let geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    piece(bloom, geo, 'silk').userData.tone = 0.66 + 0.34 * Math.sqrt(p)
  }
  return bloom
}
function readAsset(data) {
  let i = 0
  const take = (type, n) => {
    const a = new type(data, i, n)
    i += a.byteLength
    return a
  }
  return (parent) => {
    const n = take(Uint16Array, 2)[0],
      num = take(Uint16Array, 2)[0]
    const geo = new T.BufferGeometry()
    geo.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        Float32Array.from(take(Int16Array, n * 3), (v) => v / 22000),
        3,
      ),
    )
    geo.setAttribute('normal', new T.Int8BufferAttribute(take(Int8Array, n * 3), 3, true))
    const ao = take(Uint8Array, n)
    geo.setIndex(new T.Uint16BufferAttribute(take(Uint16Array, num), 1))
    const mesh = piece(parent, geo, 'ivory')
    mesh.userData.ao = ao
    return mesh
  }
}
export function assemble(data) {
  const scene = new T.Scene(),
    skull = group(scene, 0, 0.03, 0)
  const hinge = group(skull, 0, -0.564, 0.052),
    lower = group(hinge, 0, 0.564, -0.052)
  const asset = readAsset(data)
  asset(skull)
  asset(lower)
  const eyes = []
  for (const side of [-1, 1]) {
    eyes.push(orb(skull, 'eye', side * 0.4, -0.023, 0.476, 0.077, 0.054, 0.052, 20))
    orb(skull, 'void', side * 0.054, -0.38, 0.685, 0.091, 0.147, 0.066).rotation.z = side * 0.27
  }
  orb(skull, 'void', 0, -0.761, 0.393, 0.446, 0.232, 0.296)
  // Enamel dental arc, with larger front incisors
  for (let i = 0; i < 12; i++) {
    const u = (i - 5.5) / 5.5,
      a = u * 1.26
    const x = sin(a) * 0.466,
      z = 0.373 + 0.353 * cos(a)
    const height = i === 2 || i === 9 ? 0.117 : 0.088
    orb(skull, 'tooth', x, -0.703 + 0.063 * u * u, z, 0.062, height, 0.063, 12).rotation.y = a
    orb(
      lower,
      'tooth',
      x * 0.926,
      -0.884 + 0.068 * u * u,
      z - 0.016,
      0.057,
      0.097,
      0.058,
      12,
    ).rotation.y = a
  }
  // Tiny, four-point silver diadem on the forehead
  const crest = group(skull, 0, 0.578, 0.754)
  crest.rotation.x = -0.22
  for (const sign of [-1, 1]) {
    const arm = piece(crest, new T.OctahedronGeometry(1), 'silver', 0, 0, 0.025)
    arm.scale.set(0.016, 0.127, 0.025)
    arm.rotation.z = sign === 1 ? 0 : PI / 2
    orb(crest, 'metal', 0.175 * sign, 0, 0.013, 0.016)
  }
  piece(crest, new T.OctahedronGeometry(0.047), 'ruby', 0, 0, 0.055).scale.set(1, 1.48, 0.69)
  const bloom = rose(skull)
  const crosses = [
    pendant(scene, -1.47, 0.562, -0.06, 0.91),
    pendant(scene, 1.478, -0.22, 0.075, 0.87),
    pendant(scene, 1.14, 1.19, -0.3, 0.46),
  ]
  const meshes = []
  scene.traverse((o) => {
    if (o.isMesh) meshes.push(o)
  })
  return { scene, skull, hinge, crosses, bloom, eyes, meshes }
}
export function pose(model, t, turn, tilt, haunt, mx = 0, my = 0) {
  const { skull, hinge, crosses, eyes } = model
  skull.rotation.set(tilt, turn, Math.sin(0.72 * t) * 0.024, 'YXZ')
  skull.position.y = 0.035 + sin(t * 1.31) * 0.066
  hinge.rotation.x = 0.012 + haunt * (0.28 + 0.085 * sin(t * 2.23))
  crosses.forEach((o, i) => {
    o.rotation.y = 0.18 + 0.66 * sin(0.81 * t + i * 2.4) + haunt * sin(t * 1.2 + i) * 0.68
    o.rotation.z = [0.126, -0.139, 0.114][i] + 0.06 * sin(t + i)
    o.position.y = [0.562, -0.22, 1.19][i] + 0.109 * sin(t + i * 2.1)
  })
  for (let i = 0; i < 2; i++) {
    eyes[i].position.x = (2 * i - 1) * 0.407 + 0.055 * mx
    eyes[i].position.y = -0.016 - 0.044 * my
    eyes[i].scale.x = 0.076 + 0.013 * haunt
  }
  model.scene.updateMatrixWorld(true)
}
const nm = new T.Matrix3()
// Light the mesh in display space, shared by the two rasterizers.
export function light(meshes, haunt) {
  for (const obj of meshes) {
    const geo = obj.geometry,
      N = geo.attributes.normal,
      C = geo.attributes.color,
      out = C.array
    const ns = N.array
    const { ao, kind, tone = 1 } = obj.userData
    const a = nm.getNormalMatrix(obj.matrixWorld).elements
    for (let i = 0; i < out.length; i += 3) {
      let x = a[0] * ns[i] + a[3] * ns[i + 1] + a[6] * ns[i + 2]
      let y = a[1] * ns[i] + a[4] * ns[i + 1] + a[7] * ns[i + 2]
      let z = a[2] * ns[i] + a[5] * ns[i + 1] + a[8] * ns[i + 2]
      const q = 1 / Math.max(0.00001, Math.sqrt(x * x + y * y + z * z))
      x *= q
      y *= q
      z *= q
      const key = Math.min(1, Math.max(0, 0.48 + 0.5 * (0.48 * x + 0.72 * y + 0.5 * z)))
      const edge = Math.max(0, 1 - Math.abs(z))
      const rim = edge * edge * edge
      const pink = Math.min(1, Math.max(0, -0.78 * x - 0.57 * y + 0.1 * z) + haunt * 0.24)
      const highlight = Math.max(0, 0.27 * x + 0.425 * y + 0.866 * z) ** 24
      let r, g, b
      if (kind === 'ivory' || kind === 'tooth') {
        const v = ao ? ao[i / 3] / 255 : 0.95

        r = (113 + 162 * key + pink * 118 + rim * 44 + highlight * 22) * v + 24 * (1 - v)
        g = (28 + 191 * key - 24 * pink + rim * 96 + highlight * 24) * v + 5 * (1 - v)
        b = (55 + 137 * key + 24 * pink + rim * 115 + highlight * 33) * v + 24 * (1 - v)
        if (v < 0.56) {
          r += haunt * (0.56 - v) * 52
        }
      } else if (kind === 'eye') {
        r = 255
        g = 9 + highlight * 90 + haunt * 32
        b = 91 + z * 42 + haunt * 24
      } else if (kind === 'void') {
        r = 24
        g = 6
        b = 19
      } else if (kind === 'silver' || kind === 'metal') {
        const band = 0.5 + 0.5 * sin(9 * y + 2 * x)
        const k = Math.min(
          1,
          0.08 + 0.36 * key + 0.23 * rim + 1.6 * highlight + 0.56 * band ** 3 + 0.22 * Math.abs(x),
        )
        r = 58 + 204 * k + pink * 34
        g = 10 + 238 * k - pink * 38
        b = 40 + 218 * k - pink * 20
      } else if (kind === 'leaf') {
        r = 26 + key * 55 + highlight * 55
        g = 7 + key * 21
        b = 25 + key * 35
      } else {
        const glow = Math.abs(x * 0.22 + y * 0.8 + z * 0.53)
        r = (52 + 180 * glow + 81 * rim + highlight * 45) * tone
        g = (3 + 19 * glow + 43 * rim + highlight * 56) * tone
        b = (24 + 63 * glow + 48 * rim + highlight * 56) * tone
      }
      out[i] = Math.min(1, r / 255)
      out[i + 1] = Math.max(0, Math.min(1, g / 255))
      out[i + 2] = Math.min(1, b / 255)
    }
    C.needsUpdate = true
  }
}
