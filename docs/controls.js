// These controls belong to the simulated desktop. No device settings or sensors are accessed.
Object.assign(shapes, {
  bluetooth: 'M5 6l14 12-7 5V1l7 5L5 18',
  disconnected:
    'M2 8q2-1.7 4-2.3m4-1.2Q16 3 22 8M5.5 12q2-1.9 4.9-2.4m4.5.5q2 .6 3.6 1.9M9 16q3-3 6 0M12 20v-.5M3 2l18 20',
  muted: 'M2 9h4l5-5v16l-5-5H2ZM16 9l6 6m0-6-6 6',
  quiet: 'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8',
  sun: 'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20m0-16-1.5 1.5m-13 13L4 20',
  moon: 'M21 14A9.5 9.5 0 0 1 10 3a9.4 9.4 0 1 0 11 11Z',
  palette:
    'M3 12a9 9 0 1 1 18 0c0 4-3 4-6 4-1.8 0-2 1-1 2.5.7 1.1 0 2.5-2 2.5a9 9 0 0 1-9-9ZM7 12h.2m1.9-4h.2m4-1h.2m3.1 3h.2',
  power: 'M12 2v10m-6-7a9 9 0 1 0 12 0',
  down: 'm6 9 6 6 6-6',
  leaf: 'M3 21 15 9M5 19C0 3 14 7 21 2 20 12 20 23 5 19Z',
})
const statusControl = $('#status')
const preferences = {
  wifi: true,
  bluetooth: false,
  brightness: 100,
  volume: 0,
  appearance: 'Rose',
  saver: false,
}
const palettes = ['Rose', 'Plum', 'Pearl']
try {
  const data = JSON.parse(localStorage.getItem('rose.preferences') || '{}')
  if (palettes.includes(data.appearance)) preferences.appearance = data.appearance
  if (typeof data.saver === 'boolean') preferences.saver = data.saver
  if (Number.isInteger(data.brightness))
    preferences.brightness = Math.min(100, Math.max(35, data.brightness))
} catch {}
function savePreferences() {
  const { appearance, brightness, saver } = preferences
  try {
    localStorage.setItem('rose.preferences', JSON.stringify({ appearance, brightness, saver }))
  } catch {}
}
function batteryIcon() {
  return '<svg class="bat" viewBox="0 0 28 20" aria-hidden="true"><rect x="1.5" y="3.5" width="22" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="1.65"/><path d="M26 8v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="4" y="6" width="14.6" height="8" rx="1.1" fill="currentColor"/></svg>'
}
const audioIcon = () =>
  icon(preferences.volume === 0 ? 'muted' : preferences.volume < 50 ? 'quiet' : 'sound')
let audioEngine,
  levelBeforeMute = 35
function chime() {
  if (!preferences.volume) return
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return
  try {
    audioEngine ??= new Audio()
    if (audioEngine.state === 'suspended') audioEngine.resume().catch(() => {})
    const now = audioEngine.currentTime
    const oscillator = audioEngine.createOscillator(),
      gain = audioEngine.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(587, now)
    oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.105)
    gain.gain.setValueAtTime(0.00001, now)
    gain.gain.exponentialRampToValueAtTime(0.0007 * preferences.volume, now + 0.014)
    gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.235)
    oscillator.connect(gain).connect(audioEngine.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.25)
  } catch {}
}
function paintStatus() {
  const p = preferences
  statusControl.innerHTML =
    icon(p.wifi ? 'wifi' : 'disconnected') +
    audioIcon() +
    batteryIcon() +
    '<span class="percent">86%</span>' +
    icon('down')
  statusControl.setAttribute(
    'aria-label',
    'Quick settings, Wi-Fi ' +
      (p.wifi ? 'on' : 'off') +
      ', ' +
      (p.volume ? 'volume ' + p.volume + '%' : 'muted') +
      ', battery 86%, simulated',
  )
  statusControl.classList.toggle('saving', p.saver)
  document.body.dataset.appearance = p.appearance
  document.body.style.setProperty('--dim', String(1 - p.brightness / 100))
  if (state.saver !== p.saver) {
    state.saver = p.saver
    window.dispatchEvent(new Event('rosequality'))
  }
}
function syncPanel() {
  paintStatus()
  for (const k of ['wifi', 'bluetooth', 'saver']) {
    const el = panel.querySelector('[data-quick="' + k + '"]')
    el.setAttribute('aria-checked', preferences[k])
    if (k !== 'saver')
      el.querySelector('small').textContent = preferences[k]
        ? k === 'wifi'
          ? 'RoseNet'
          : 'Connected'
        : 'Off'
  }
  for (const theme of panel.querySelectorAll('[data-theme]'))
    theme.setAttribute('aria-pressed', preferences.appearance === theme.dataset.theme)
  for (const field of panel.querySelectorAll('input[type="range"]')) {
    const v = preferences[field.id]
    field.value = v
    field.setAttribute('aria-valuetext', v + '%')
    field.style.setProperty('--pct', (100 * (v - Number(field.min))) / (100 - Number(field.min)) + '%')
    field.parentNode.querySelector('output').textContent = v + '%'
  }
  const mute = panel.querySelector('[data-quick="mute"]')
  mute.innerHTML = audioIcon()
  mute.ariaLabel = preferences.volume ? 'Mute sound' : 'Unmute sound'
}
function openQuickPanel() {
  const network = (k, label) =>
    `<button role="switch" data-quick="${k}" aria-label="${label}"><span class="qicon">${icon(k)}</span><span>${label}<small></small></span></button>`
  const slider = (id, label, min) =>
    `<div class="range">${id === 'volume' ? '<button class="tiny" data-quick="mute" aria-label="Toggle volume"></button>' : icon('sun')}<label for="${id}">${label}</label><output for="${id}"></output><input type="range" min="${min}" max="100" step="1" id="${id}"></div>`
  panel.innerHTML = `
 <div class="qhead"><strong>Quick settings</strong><button class="tiny" data-act="settings" aria-label="Desktop settings" title="Desktop settings">${icon('settings')}</button><button class="tiny" data-act="dismiss" aria-label="Close quick settings">${icon('close')}</button></div>
 <div class="connections">${network('wifi', 'Wi-Fi')}${network('bluetooth', 'Bluetooth')}</div>
 <button class="saver" data-quick="saver" role="switch" aria-label="Power saver"><span class="qicon">${batteryIcon()}</span><span>Power saver<small>Reduce animation load</small></span><span class="charge">86%</span><i></i></button>
 <div class="appearance"><div>${icon('palette')} Appearance</div>
 <div class="themes">${palettes.map((name) => `<button data-theme="${name}" data-quick="appearance"><i></i>${name}</button>`).join('')}</div></div>
 <div class="sliders">${slider('volume', 'Volume', 0)}${slider('brightness', 'Brightness', 35)}</div>
 <div class="qfoot"><span>Simulated desktop · Device settings stay unchanged</span><button data-quick="sleep" aria-label="Sleep portfolio" title="Sleep portfolio" class="tiny">${icon('power')}</button></div>`
  syncPanel()
  for (const input of panel.querySelectorAll('input[type="range"]')) {
    input.oninput = () => {
      preferences[input.id] = Number(input.value)
      syncPanel()
    }
    input.onchange = () => {
      if (input.id === 'volume') chime()
      savePreferences()
    }
  }
  for (const button of panel.querySelectorAll('[data-quick]')) {
    button.onclick = () => {
      const { quick, theme } = button.dataset
      if (quick === 'sleep') {
        dismiss()
        sleepDesktop()
        return
      }
      if (quick === 'mute') {
        if (preferences.volume) {
          levelBeforeMute = preferences.volume
          preferences.volume = 0
        } else preferences.volume = levelBeforeMute
      } else if (theme) preferences.appearance = theme
      else preferences[quick] = !preferences[quick]
      syncPanel()
      savePreferences()
      chime()
    }
  }
}
function sleepDesktop() {
  const screen = document.createElement('dialog')
  screen.className = 'sleep'
  screen.innerHTML =
    '<button aria-label="Wake desktop"><img src="rose.svg" width="48" height="48" alt=""><span>Memento Rose</span><small>Click or press a key to wake</small></button>'
  document.body.append(screen)
  const wasPaused = state.pause
  state.pause = true
  motion()
  screen.showModal()
  function wake(e) {
    e.stopPropagation()
    e.preventDefault()
    screen.close()
    screen.remove()
    state.pause = wasPaused
    motion()
    statusControl.focus({ preventScroll: true })
  }
  screen.onclick = wake
  screen.onkeydown = wake
  screen.oncancel = wake
}
paintStatus()
document.addEventListener(
  'click',
  (e) => {
    if (
      e.target.closest(
        '.dots button, #shortcuts button, #dock button, .row button, #listing button, .controls button',
      )
    )
      chime()
  },
  true,
)
