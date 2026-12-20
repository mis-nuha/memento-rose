import * as T from './three.mjs'
import { extent, assemble, pose, light } from './model.mjs'
const host = document.querySelector('.art'),
  state = window.rose
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const camera = new T.OrthographicCamera(-extent / 2, extent / 2, extent / 2, -extent / 2, 0.1, 25)
camera.position.z = 8
const screenPoint = new T.Vector3()
const flares = [...host.querySelectorAll('.flare')]
let canvas,
  model,
  draw,
  software = false,
  frameId = 0,
  dirty = true
let time = 0,
  last = 0,
  angle = -0.09,
  tilt = 0.018,
  mx = 0,
  my = 0,
  drag = null,
  heat = 0,
  dragOffset = 0,
  offset = 0,
  prevSpin = 0
function schedule() {
  if (!frameId && !document.hidden) frameId = requestAnimationFrame(frame)
}
function invalidate() {
  dirty = true
  schedule()
}
async function renderer() {
  const newCanvas = document.createElement('canvas')
  newCanvas.setAttribute('aria-hidden', 'true')
  const gl =
    !software &&
    newCanvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  let engine, resize
  if (gl) {
    engine = new T.WebGLRenderer({ canvas: newCanvas, context: gl, alpha: true, antialias: true })
    engine.outputColorSpace = T.LinearSRGBColorSpace
    newCanvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault()
        software = true
        engine.dispose()
        renderer()
      },
      { once: true },
    )
    resize = (n) => engine.setSize(n, n, false)
    draw = () => engine.render(model.scene, camera)
  } else {
    software = true
    const { raster } = await import('./software.mjs')
    const ctx = newCanvas.getContext('2d', { alpha: true })
    let buffer, pixels
    resize = (n) => {
      newCanvas.width = newCanvas.height = n
      buffer = raster(n)
      pixels = new ImageData(buffer.rgba, n, n)
    }
    draw = () => {
      buffer.draw(model.meshes)
      ctx.putImageData(pixels, 0, 0)
    }
  }
  if (canvas) canvas.remove()
  canvas = newCanvas
  host.prepend(canvas)
  host.dataset.engine = software ? 'canvas' : 'webgl'
  const cap = software
    ? 2048
    : Math.min(3840, engine.capabilities.maxTextureSize, engine.capabilities.maxRenderbufferSize || 3840)
  function size() {
    const n = Math.round(
      clamp(
        host.clientWidth * (state.saver ? 1 : Math.min(devicePixelRatio * (software ? 1.65 : 2), 3)),
        320,
        state.saver ? Math.min(cap, 1080) : cap,
      ),
    )
    if (n !== canvas.width) resize(n)
    invalidate()
  }
  size()
  const observer = new ResizeObserver(() => {
    if (newCanvas !== canvas) return observer.disconnect()
    size()
  })
  observer.observe(host)
  const measure = () => {
    if (newCanvas === canvas) size()
  }
  window.addEventListener('resize', measure)
  window.addEventListener('rosequality', measure)
  newCanvas.addEventListener(
    'webglcontextlost',
    () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('rosequality', measure)
    },
    { once: true },
  )
}
function frame(now) {
  frameId = 0
  const elapsed = now - last
  if (!dirty && elapsed < 1000 / (state.saver ? 16 : software ? 26 : 60) - 1.3) {
    schedule()
    return
  }
  const dt = Math.min(0.07, elapsed * 0.001)
  last = now
  if (!state.pause) time += dt
  const speed = state.pause ? 1 : 1 - Math.exp(-dt * (drag ? 22 : 8))
  const next =
    state.spin + dragOffset - 0.083 + (state.pause ? 0 : mx * 0.49 + 0.053 * Math.sin(time * 0.76))
  if (state.pause) {
    angle += state.spin - prevSpin
  } else angle += (next - angle) * speed
  prevSpin = state.spin
  if (!state.pause) tilt += (my * 0.29 + 0.032 * Math.sin(0.61 * time) - tilt) * speed
  heat += (Number(state.haunt) - heat) * speed
  pose(model, time, angle, tilt, heat, mx, my)
  light(model.meshes, heat)
  draw()
  for (let i = 0; i < 2; i++) {
    const pos = model.eyes[i].getWorldPosition(screenPoint)
    flares[i].style.left = 50 + (100 * pos.x) / extent + '%'
    flares[i].style.top = 50 - (100 * pos.y) / extent + '%'
    flares[i].style.opacity = clamp((Math.cos(angle) - 0.73) * 5, 0, 1) * (0.54 + heat * 0.46)
  }
  if (!host.classList.contains('ready')) host.classList.add('ready')
  dirty = false
  if (!state.pause) schedule()
}
function pointer(e) {
  if (!model || state.pause) return
  const b = host.getBoundingClientRect()
  if (drag) {
    dragOffset = offset + ((e.clientX - drag.x) / b.width) * Math.PI * 2
    mx = 0
  } else mx = clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1)
  my = clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1, 1)
}
host.onpointerdown = (e) => {
  if (!model || e.button !== 0 || state.pause) return
  drag = { x: e.clientX }
  offset = dragOffset
  host.setPointerCapture(e.pointerId)
}
host.onpointermove = pointer
host.onpointerleave = () => {
  if (!drag) mx = my = 0
}
host.onlostpointercapture = () => {
  drag = null
  mx = my = 0
}
host.ondblclick = () => {
  state.spin = dragOffset = prevSpin = 0
  angle = tilt = 0
  invalidate()
}
host.onkeydown = (e) => {
  if (['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) {
    e.preventDefault()
    if (e.key === 'Home') {
      state.spin = dragOffset = prevSpin = 0
      angle = tilt = 0
    } else state.spin += (Math.PI / 8) * (e.key === 'ArrowLeft' ? -1 : 1)
    invalidate()
  }
}
function bind() {
  window.addEventListener('rosemotion', () => {
    invalidate()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(frameId)
      frameId = 0
    } else invalidate()
  })
  motionPreference.addEventListener('change', (e) => {
    if (e.matches) {
      state.pause = true
      window.motion()
    }
  })
}
try {
  const res = await fetch('./ivory.bin')
  if (!res.ok) throw new Error('Skull asset unavailable')
  model = assemble(await res.arrayBuffer())
  await renderer()
  bind()
} catch (err) {
  console.warn('Using the still version of Memento Rose.', err)
  host.classList.add('still')
  document.querySelector('#spin').hidden = true
  host.removeAttribute('tabindex')
}
