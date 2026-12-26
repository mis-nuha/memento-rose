const $ = (s) => document.querySelector(s),
  field = $('#cmd'),
  log = $('#out'),
  box = $('.shell')
const state = (window.rose = {
  pause: matchMedia('(prefers-reduced-motion: reduce)').matches,
  haunt: false,
  spin: 0,
})
function motion() {
  document.body.classList.toggle('stop', state.pause)
  $('#pause span').textContent = state.pause ? 'Resume' : 'Pause'
  $('#pause path').setAttribute('d', state.pause ? 'M6 4L20 12L6 20Z' : 'M8 5v14m8-14v14')
  window.dispatchEvent(new Event('rosemotion'))
}
motion()
$('#pause').onclick = () => {
  state.pause = !state.pause
  motion()
}
$('#spin').onclick = () => {
  state.spin += Math.PI / 2
  window.dispatchEvent(new Event('rosemotion'))
}
function haunt(on) {
  state.haunt = on
  document.body.classList.toggle('haunt', on)
  $('#haunt').setAttribute('aria-pressed', on)
  $('#haunt span').textContent = on ? 'Calm spirit' : 'Haunt mode'
  const skull = $('#dock [data-act="scene"]')
  if (skull) skull.setAttribute('aria-pressed', on)
  window.dispatchEvent(new Event('rosemotion'))
}
$('#haunt').onclick = () => haunt(!state.haunt)
function focusShell() {
  show('terminal')
  field.focus({ preventScroll: true })
}
const answers = new Map(
  Object.entries({
    help: 'ls · cd FOLDER · pwd · cat FILE · open PATH · tree\nwhoami · skills · education · projects · cv\ncampus · health · rose · santa · gpa · ctf · solve ANSWER\nsummon · calm · clear · ↑ previous command',
    cv: 'Full-Stack Developer CV · Download the PDF below.',
    resume: 'Full-Stack Developer CV · Download the PDF below.',
    whoami:
      'Nuhamin Eyasu / IT student, tutor and aspiring software engineer interested in cybersecurity.',
    skills:
      'Java & Python — algorithms and data structures\nSQL — relational databases and joins\nJavaScript — interactive web interfaces\nNetworking — subnetting and protocols',
    education: 'Information Technology, Mekelle Institute of Technology, Mekelle University.',
    projects:
      '01 campus — GPA planning [concept]\n02 health — Tigray reporting [concept]\n03 rose — this portfolio [prototype]\n04 santa — Secret Santa Nuha Edition [deployed]\nType campus, health, rose or santa. Browse with open ~/Projects.',
    santa: 'Secret Santa Nuha Edition · React, Three.js and D1. Read the case study with open ~/Projects/Secret-Santa.md',
    campus:
      'To reach 3.70 with 33 points in 9 credits, the last 4 credits need 3.775 points each. Try gpa 9:3.666667 4:4',
    health:
      'Sample only · 8 of 10 facilities reported (80%). One reported zero visits. Two records are missing. Zero is a reported value.',
    rose: 'Both the button and summon control one Three.js scene. Type calm to reset the lighting and jaw.',
    ctf: 'Decode Base64 → Uk9TRQ==\nSubmit with solve YOUR_ANSWER',
    solve: 'Usage: solve YOUR_ANSWER',
  }),
)
let historyList = [],
  cursor = 0
function run(raw) {
  const line = raw.trim()
  if (!line) return
  if (historyList.at(-1) !== line) historyList.push(line)
  if (historyList.length > 100) historyList.shift()
  cursor = historyList.length
  field.value = ''
  const [key, ...args] = line.toLowerCase().split(/\s+/)
  if (key === 'clear') {
    log.replaceChildren()
    return
  }
  let answer = filesystem(key, args) ?? answers.get(key) ?? 'Unknown command. Try help.'
  if (key === 'solve' && args.length)
    answer =
      args.join(' ') === 'rose'
        ? 'Correct! ROSE. Base64 is reversible without a key.'
        : 'Try again. Hint: four uppercase letters.'
  if (['summon', 'calm'].includes(key)) {
    haunt(key === 'summon')
    answer = state.haunt ? 'The spirit awakens.' : 'The spirit rests.'
  }
  if (key === 'gpa') {
    let points = 0,
      total = 0
    answer = 'Use credits:points on a 0–4 scale. Example: gpa 4:3.5 3:4'
    if (
      args.length &&
      args.every((v) => {
        if (!/^\d+:\d+(\.\d+)?$/.test(v)) return false
        const [c, p] = v.split(':').map(Number)
        if (c < 1 || c > 999 || p > 4) return false
        points += c * p
        total += c
        return true
      })
    )
      answer =
        +points.toFixed(4) + ' points ÷ ' + total + ' credits = ' + (points / total).toFixed(3) + ' GPA'
  }
  const entry = document.createElement('div'),
    b = document.createElement('b')
  b.textContent = '❯ ' + line
  entry.append(b, '\n' + answer)
  if (key === 'projects') {
    const shortcut = document.createElement('button')
    shortcut.dataset.item = 'Projects'
    shortcut.textContent = 'Open Projects ↗'
    entry.append('\n', shortcut)
  }
  if (key === 'cv' || key === 'resume') {
    const link = document.createElement('a')
    link.href = 'Nuhamin_Eyasu_Full_Stack_Developer_CV.pdf'
    link.download = 'Nuhamin_Eyasu_Full_Stack_Developer_CV.pdf'
    link.className = 'cv-download'
    link.textContent = 'Download CV (PDF)'
    entry.append('\n', link)
  }
  log.append(entry)
  while (log.children.length > 55) log.firstChild.remove()
  log.scrollTop = entry.offsetTop - log.offsetTop
}
$('form').onsubmit = (e) => {
  e.preventDefault()
  run(field.value)
}
field.onkeydown = (e) => {
  if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault()
    cursor = Math.max(0, Math.min(historyList.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)))
    field.value = historyList[cursor] || ''
    field.setSelectionRange(field.value.length, field.value.length)
  } else if (e.key === 'Tab' && !e.shiftKey && field.value) {
    const parts = field.value.split(/\s+/),
      last = parts.pop()
    const prefix = last.slice(0, last.lastIndexOf('/') + 1)
    const folder = resolve(prefix)
    const options = parts.length
      ? (tree[folder] || []).map((k) => prefix + k + (isDir(k) ? '/' : ''))
      : [...answers.keys(), 'cd', 'ls', 'pwd', 'tree', 'open', 'cat', 'clear', 'summon', 'calm', 'gpa']
    const results = options.filter((k) => k.toLowerCase().startsWith(last.toLowerCase()))
    if (results.length === 1 && results[0] !== last) {
      e.preventDefault()
      field.value = [...parts, results[0]].join(' ') + (parts.length ? '' : ' ')
    }
  }
}
document.querySelectorAll('.row button').forEach(
  (b) =>
    (b.onclick = () => {
      run(b.textContent)
      if (matchMedia('(pointer:fine)').matches) field.focus({ preventScroll: true })
    }),
)
