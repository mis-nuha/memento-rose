const all = (q) => Array.from(document.querySelectorAll(q))
const shapes = {
  close: 'M6 6l12 12M18 6 6 18',
  max: 'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
  reduce: 'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6',
  search: 'M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0m-2 6 6 6',
  list: 'M4 5h.1m4 0H21M4 12h.1m4 0H21M4 19h.1m4 0H21',
  back: 'm14 5-7 7 7 7',
  next: 'm10 5 7 7-7 7',
  Home: 'M2 11 12 3 22 11M5 9v12h5v-7h4v7h5V9',
  Projects: 'm7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  Skills: 'm12 2 2.3 7.6L22 12l-7.7 2.4L12 22l-2.3-7.6L2 12l7.7-2.4ZM20 2v4m-2-2h4',
  Education: 'm1 9 11-5 11 5-11 5ZM5 12v5q7 5 14 0v-5m3-3v8',
  Lab: 'm12 2 9 4v5q0 7-9 11-9-4-9-11V6ZM9 12l2 2 4-5',
  terminal: 'm4 6 6 6-6 6m8 0h8',
  reader: 'M5 2h10l4 4v16H5ZM14 2v6h5M8 12h8m-8 4h6',
  settings: 'M2 5h4m4 0h12M2 12h12m4 0h4M2 19h6m4 0h10M6 3h4v4H6ZM14 10h4v4h-4ZM8 17h4v4H8Z',
  tile: 'M2 4h20v16H2ZM11 4v16m0-8h11',
  wifi: 'M2 8Q12 0 22 8M5.5 12Q12 6.5 18.5 12M9 16q3-3 6 0M12 20v-.5',
  sound: 'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
  battery: 'M2 6h18v12H2ZM23 10v4M5 9h11v6H5ZM6 12h9',
  apps: 'M2 2h7v7H2Zm13 0h7v7h-7ZM2 15h7v7H2Zm13 0h7v7h-7Z',
  scene:
    'M7 17C-1 14 2 2 12 2s13 12 5 15v4H7ZM8 10a1.4 1.4 0 1 0 .1 0m8 0a1.4 1.4 0 1 0 .1 0M10 21v-3m4 3v-3',
  date: 'M3 5h18v16H3Zm0 5h18M8 2v5m8-5v5',
  spaces: 'M3 3h18v11H3ZM3 18h18M3 22h18',
  reset: 'M3 5v6h6M3 11a9 9 0 1 1 2 7',
}
shapes.puzzle = shapes.Lab
const glyph = (k) =>
  '<path d="' +
  shapes[k] +
  '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'
const icon = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + glyph(k) + '</svg>'

const svgDefs = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
svgDefs.setAttribute('aria-hidden', 'true')
svgDefs.style.cssText = 'position:absolute;width:0;height:0'
svgDefs.innerHTML = `<defs>
<linearGradient id="fold" x2="0" y2="1"><stop stop-color="#f3a6c3"/><stop offset="1" stop-color="#7a294f"/></linearGradient>
<linearGradient id="pink" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#ffe0e7"/><stop offset=".09" stop-color="#ffbdd6"/><stop offset=".53" stop-color="#e888ad"/><stop offset="1" stop-color="#b64e78"/></linearGradient>
<linearGradient id="glaze" x2="0" y2="1"><stop stop-color="white" stop-opacity=".36"/><stop offset=".42" stop-color="#ffeafa" stop-opacity=".04"/><stop offset="1" stop-color="#10001b" stop-opacity=".24"/></linearGradient>
<linearGradient id="frame" x1="0" x2=".3" y2="1"><stop stop-color="#ffe1ea"/><stop offset=".56" stop-color="#f7a1bf" stop-opacity=".7"/><stop offset="1" stop-color="#a43767" stop-opacity=".45"/></linearGradient>
</defs>`
document.body.prepend(svgDefs)
function folder(k) {
  return `<svg class="folder" viewBox="0 0 64 56" aria-hidden="true">
 <path fill="url(#fold)" stroke="#f7a3c4" d="M3 46V10Q3 5 8 5H23Q25 5 27 7L30 10H56Q61 10 61 16V46Z"/>
 <rect x="7" y="13" width="50" height="28" rx="3" fill="#ffe5ec"/>
 <path d="M2 22Q2 17 7 17H57Q62 17 62 22L60 46Q60 52 54 52H10Q4 52 4 46Z" fill="url(#pink)" stroke="url(#frame)" stroke-width="1.25"/>
 <path d="M6 46Q6 50 10 50H54Q58 50 58 46" stroke="#f7afc5" stroke-opacity=".54" fill="none"/>
 <g transform="translate(21 24) scale(.915)" color="#ffd2db" opacity=".5">${glyph(k)}</g>
 <g transform="translate(21 23) scale(.915)" color="#712246">${glyph(k)}</g></svg>`
}
function tileIcon(k) {
  if (k === 'files') return folder('Home')
  const [bg, fg] = {
    terminal: ['#160c1a', '#ffaec7'],
    reader: ['#f4ced3', '#843350'],
    puzzle: ['#982952', '#ffe4ef'],
    settings: ['#624558', '#ffdee7'],
    scene: ['#380f22', '#ffb2c9'],
    apps: ['#362235', '#f6d9e8'],
  }[k]
  const path =
    k === 'apps'
      ? Array.from(
          { length: 9 },
          (_, i) =>
            '<rect width="5" height="5" x="' +
            ((i % 3) * 8 + 1.5) +
            '" y="' +
            (Math.floor(i / 3) * 8 + 1.5) +
            '" rx="1.7" fill="currentColor"/>',
        ).join('')
      : glyph(k)
  return `<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="1.5" y="1.5" width="41" height="41" rx="11" fill="${bg}"/><rect x="1.5" y="1.5" width="41" height="41" rx="11" stroke="url(#frame)" stroke-opacity=".65" fill="url(#glaze)"/><g transform="translate(9 9) scale(1.08)" color="${fg}">${path}</g></svg>`
}
const labels = {
  apps: 'Applications',
  files: 'Files',
  terminal: 'Terminal',
  reader: 'About me',
  puzzle: 'CTF challenge',
  settings: 'Settings',
  scene: 'Haunt mode',
  spaces: 'Workspaces',
  reset: 'Reset layout',
}
const dockKeys = ['apps', 'files', 'terminal', 'reader', 'puzzle', 'scene', 'settings']
$('#dock').innerHTML = dockKeys
  .map(
    (k) =>
      (['files', 'settings'].includes(k) ? '<hr>' : '') +
      '<button data-act="' +
      k +
      '" aria-label="' +
      labels[k] +
      '">' +
      tileIcon(k) +
      '</button>',
  )
  .join('')
$('#tile').innerHTML = icon('tile')

for (let i = 0; i < 40; i++)
  $('#stars').insertAdjacentHTML(
    'beforeend',
    '<i style="left:' +
      Math.random() * 100 +
      '%;top:' +
      Math.random() * 100 +
      '%;font-size:' +
      (i % 11 ? 9 : 14) +
      'px;animation-delay:-' +
      Math.random() * 6 +
      's">' +
      (i % 11 ? '·' : '✧') +
      '</i>',
  )
function tick() {
  $('#clock').textContent =
    new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) +
    '  ' +
    new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
tick()
setInterval(tick, 10000)
const archive = $('#archive').content,
  articles = [...archive.querySelectorAll('article')]
const places = ['Home', 'Projects', 'Skills', 'Education', 'Lab']
const tree = {
  Home: ['Projects', 'Skills', 'Education', 'Lab', 'About.md'],
  Projects: ['CampusTrack.md', 'Tigray-Health.md', 'Memento-Rose.md', 'Secret-Santa.md'],
  Skills: ['Programming.md', 'Data-and-Networks.md'],
  Education: ['Mekelle-University.md', 'Teaching.md'],
  Lab: ['Rose-CTF.md', 'GPA-demo.md'],
}
const documents = {
  'About.md': archive.querySelector('#about').innerHTML,
  'Programming.md':
    '<small>Skills / Programming</small><h2>From algorithms to interfaces</h2><p>I use Java to practise object-oriented design, including constructors, inheritance and interfaces. In Python, I’ve worked with grade calculations and input validation.</p><p>Here, JavaScript connects the file manager, the terminal and the Three.js scene. The same file can be opened from a folder or a typed command.</p><button data-doc="Memento-Rose.md">Read the portfolio case study ↗</button>',
  'Data-and-Networks.md':
    '<small>Skills / Systems</small><h2>Databases & networking</h2><p>My coursework covers SQL, relational databases, IP addressing, subnetting, error detection and operating systems.</p><p>One problem I’m exploring in the Tigray dashboard concept is how a query can keep a missing report distinct from a submitted zero.</p><button data-doc="Tigray-Health.md">Explore the SQL example ↗</button>',
  'Mekelle-University.md':
    '<small>Education / Ethiopia</small><h2>Mekelle University</h2><p>Information Technology student at Mekelle Institute of Technology.</p><h4>Coursework</h4><p>Software engineering, advanced databases, web development, data communications, operating systems and data structures.</p><button data-doc="CampusTrack.md">See my GPA planner prototype ↗</button>',
  'Teaching.md':
    '<small>Experience / Teaching</small><h2>English teaching & tutoring</h2><p>I taught English at a language centre for two months and tutored students in my neighbourhood. I learned to break a difficult question into smaller steps and give students a chance to try each one.</p>',
  'Rose-CTF.md':
    '<small>Lab / Encoding</small><h2>Rose CTF</h2><p>Decode this Base64 string to recover a four-letter word. Base64 changes the representation of a message. It does not require a secret key.</p><div class="example">Uk9TRQ==</div><p>In the terminal, type solve followed by your answer.</p><button data-run="ctf">Start in Terminal ↗</button>',
  'GPA-demo.md':
    '<small>Lab / JavaScript</small><h2>Weighted GPA</h2><p>Each course is a pair of credits and grade points on a four-point scale. Use the command below and then press ↑ to change the example.</p><div class="example">gpa 4:3.5 3:4</div><button data-run="gpa 4:3.5 3:4">Run calculation ↗</button>',
}
tree.Projects.forEach((name, i) => (documents[name] = articles[i].outerHTML))
const isDir = (name) => Object.hasOwn(tree, name)
const dirOf = (n) => Object.keys(tree).find((k) => tree[k].includes(n)) || 'Home'

const descriptions = {
  'CampusTrack.md': 'University GPA planner',
  'Tigray-Health.md': 'Community health reporting',
  'Secret-Santa.md': 'Secret Santa Nuha Edition',
  'Memento-Rose.md': 'Interactive 3D portfolio',
  'About.md': 'Meet Nuhamin',
  'Rose-CTF.md': 'Encoding challenge',
  'GPA-demo.md': 'Weighted average calculator',
  'Mekelle-University.md': 'Information Technology',
  'Teaching.md': 'Teaching experience',
  'Programming.md': 'Java, Python and JavaScript',
  'Data-and-Networks.md': 'SQL and networking',
}
function paper(k) {
  const type = dirOf(k)
  const symbol = type === 'Home' ? 'reader' : type
  return `<svg class="paper" viewBox="0 0 64 64" aria-hidden="true"><path fill="#9d577c" d="M11 8Q11 4 15 4H39L53 18V58Q53 62 49 62H15Q11 62 11 58Z"/><path fill="url(#paper)" stroke="#ffdaed" d="M11 7Q11 3 15 3H39L53 17V55Q53 59 49 59H15Q11 59 11 55Z"/><path fill="#bf7596" d="M39 3V14Q39 17 42 17H53Z"/><g transform="translate(20 22)" color="#802a4d">${glyph(symbol)}</g></svg>`
}
svgDefs
  .querySelector('defs')
  .insertAdjacentHTML(
    'beforeend',
    '<linearGradient id="paper" x2=".4" y2="1"><stop stop-color="#fff0f0"/><stop offset="1" stop-color="#e9a2bb"/></linearGradient>',
  )
function entry(k, info = false) {
  const hint = isDir(k) ? tree[k].length + ' items' : descriptions[k]
  return (
    '<button data-item="' +
    k +
    '">' +
    (isDir(k) ? folder(k) : paper(k)) +
    '<span>' +
    k +
    (info ? '<small>' + hint + '</small>' : '') +
    '</span></button>'
  )
}
$('#shortcuts').innerHTML = places.map((k) => entry(k)).join('')
$('aside').innerHTML =
  '<small>Places</small>' +
  places.map((k) => '<button data-item="' + k + '">' + icon(k) + k + '</button>').join('')
let current = 'Home',
  doc = '',
  trail = ['Home'],
  index = 0,
  list = false,
  space = 1,
  cwd = 'Home'
const windows = all('.window'),
  desktop = $('main')
const initialLog = log.innerHTML
const mobile = () => matchMedia('(max-width:780px)').matches
const visible = (w) => !w.hidden
const saved = new Map()
const dockButton = (id) => $('#dock [data-act="' + id + '"]')
const promptPath = () => {
  $('form label').textContent = 'visitor@abyss:~' + (cwd === 'Home' ? '' : '/' + cwd) + '$'
}
function update() {
  dockButton('reader').ariaLabel = doc || 'About me'
  for (const w of windows) {
    const item = dockButton(w.id)
    item.classList.toggle('running', visible(w) || w.dataset.open === 'min')
    item.classList.toggle('minimized', w.dataset.open === 'min')
    const large = w.classList.contains('big')
    const max = w.querySelector('.max')
    max.innerHTML = icon(large ? 'reduce' : 'max')
    max.ariaLabel = (large ? 'Restore ' : 'Expand ') + w.id
    const square = w.querySelector('.dots button:last-child')
    square.title = large ? 'Restore' : 'Maximize'
    square.ariaLabel = square.title + ' ' + w.id
    square.querySelector('path').setAttribute('d', large ? 'M5 7h8v8H5ZM8 5h7v7' : 'M6 6h8v8H6Z')
    max.title = large ? 'Restore' : 'Expand'
  }
  document.querySelector('[data-act=spaces]').dataset.space = space
}
function front() {
  return windows.filter(visible).sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex))[0]
}
function raise(w) {
  windows
    .filter((o) => o !== w)
    .sort((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex))
    .forEach((o, i) => {
      o.style.zIndex = 2 + i
      o.classList.remove('front')
    })
  if (w) {
    w.style.zIndex = 5
    w.classList.add('front')
  }
}
function snapInside(w) {
  if (mobile() || w.hidden || w.classList.contains('big')) return
  const { clientWidth: width, clientHeight: height } = desktop
  if (w.offsetLeft + w.offsetWidth > width) w.style.left = Math.max(0, width - w.offsetWidth) + 'px'
  if (w.offsetTop + w.offsetHeight > height) w.style.top = Math.max(0, height - w.offsetHeight) + 'px'
}
function show(id) {
  const w = $('#' + id)
  if (w.hidden) w.classList.add('showing')
  w.dataset.open = 'yes'
  w.hidden = false
  if (mobile() && id === 'terminal' && windows.some((o) => o !== w && visible(o))) w.classList.add('big')
  snapInside(w)
  raise(w)
  update()
  if (id === 'reader') $('#document').focus({ preventScroll: true })
  if (id === 'files') $('#listing button')?.focus({ preventScroll: true })
}
function resetShell() {
  log.innerHTML = initialLog
  cwd = 'Home'
  promptPath()
  historyList = []
  cursor = 0
  field.value = ''
}
function hide(w, close = false) {
  w.hidden = true
  w.dataset.open = close ? 'no' : 'min'
  if (close) {
    w.classList.remove('big')
    w.removeAttribute('style')
    if (w.id === 'reader') doc = ''
    if (w === box) resetShell()
    if (w.id === 'files') {
      current = 'Home'
      trail = ['Home']
      index = 0
      render()
    }
  }
  raise(front())
  update()
  dockButton(w.id).focus({ preventScroll: true })
}
function reset() {
  windows.forEach((w) => {
    w.removeAttribute('style')
    w.classList.remove('big', 'front')
    w.dataset.open = 'no'
    w.hidden = true
  })
  current = 'Home'
  doc = ''
  trail = ['Home']
  index = 0
  render()
  if (space === 1) show('terminal')
  else browse('Projects')
}
function workspace(n) {
  if (n === space) return
  saved.set(space, {
    current,
    doc,
    trail,
    index,
    list,
    cwd,
    historyList,
    cursor,
    cmd: field.value,
    output: log.cloneNode(true),
    scroll: [log.scrollTop, $('#document').scrollTop, $('#listing').scrollTop],
    positions: windows.map((w) => [w.dataset.open, w.style.cssText, w.classList.contains('big')]),
  })
  space = n
  const st = saved.get(n)
  if (!st) {
    resetShell()
    reset()
    return
  }
  ;({ current, doc, trail, index, list, cwd, historyList, cursor } = st)
  log.replaceChildren(...st.output.childNodes)
  field.value = st.cmd
  promptPath()
  render()
  if (doc) fillDoc(doc)
  windows.forEach((w, i) => {
    let [status, css, large] = st.positions[i]
    w.dataset.open = status
    w.hidden = status !== 'yes'
    w.style.cssText = css
    w.classList.toggle('big', large)
    snapInside(w)
  })
  ;[log.scrollTop, $('#document').scrollTop, $('#listing').scrollTop] = st.scroll
  raise(front())
  update()
}
function maximize(w) {
  w.classList.toggle('big')
  raise(w)
  snapInside(w)
  update()
}
for (const w of windows) {
  const bar = w.querySelector('.bar')
  const marks = ['M6.5 6.5l7 7m-7 0 7-7', 'M5.5 10h9', 'M6 6h8v8H6Z']
  bar.querySelector('.dots').innerHTML = ['Close', 'Minimize', 'Maximize']
    .map(
      (label, i) =>
        `<button aria-label="${label} ${w.id}" title="${label}"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9.5" fill="currentColor"/><path d="${marks[i]}" fill="none" stroke="#2b0c1d" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"/></svg></button>`,
    )
    .join('')
  let [close, min, max] = bar.querySelectorAll('.dots button')
  close.onclick = () => hide(w, true)
  min.onclick = () => hide(w)
  max.onclick = bar.querySelector('.max').onclick = () => maximize(w)
  bar.ondblclick = (e) => {
    if (!e.target.closest('button')) maximize(w)
  }
  w.addEventListener('pointerdown', () => raise(w))
  w.addEventListener('focusin', () => raise(w))
  w.addEventListener('animationend', () => w.classList.remove('showing'))
  bar.onpointerdown = (e) => {
    if (e.button !== 0 || e.target.closest('button') || w.classList.contains('big') || mobile()) return
    bar.setPointerCapture(e.pointerId)
    const x = e.clientX - w.offsetLeft,
      y = e.clientY - w.offsetTop
    bar.onpointermove = (ev) => {
      w.style.left = Math.max(0, Math.min(ev.clientX - x, desktop.clientWidth - w.offsetWidth)) + 'px'
      w.style.top = Math.max(0, Math.min(ev.clientY - y, desktop.clientHeight - w.offsetHeight)) + 'px'
    }
    bar.onlostpointercapture = () => (bar.onpointermove = null)
  }
  new ResizeObserver(() => snapInside(w)).observe(w)
}
$('#back').innerHTML = icon('back')
$('#next').innerHTML = icon('next')
$('#view').insertAdjacentHTML(
  'beforebegin',
  '<button id="findfile" data-act="apps" aria-label="Search files and applications">' +
    icon('search') +
    '</button>',
)
function render() {
  const listing = $('#listing')
  listing.className = list ? 'list' : 'grid'
  listing.innerHTML = tree[current].map((k) => entry(k, true)).join('')
  listing.scrollTop = 0
  if (current === 'Projects') {
    const preview = document.createElement('section')
    preview.id = 'projectPreview'
    listing.append(preview)
    previewFile(tree.Projects[0])
  }
  $('#path').innerHTML = ['Home', ...(current === 'Home' ? [] : [current])]
    .map((k) => '<button data-item="' + k + '">' + (k === 'Home' ? '~ nuhamin' : k) + '</button>')
    .join(' / ')
  $('#back').disabled = index === 0
  $('#next').disabled = index === trail.length - 1
  $('#view').innerHTML = icon(list ? 'apps' : 'list')
  $('#view').ariaLabel = list ? 'Use grid view' : 'Use list view'
  all('aside button').forEach((b) => b.classList.toggle('sel', b.dataset.item === current))
  $('#count').textContent =
    tree[current].length + ' items   ·   /home/nuhamin' + (current === 'Home' ? '' : '/' + current)
}
function previewFile(name) {
  const preview = $('#projectPreview')
  if (!preview || !tree.Projects.includes(name) || preview.dataset.selected === name) return
  const i = tree.Projects.indexOf(name)
  preview.dataset.selected = name
  const visuals = [
    '<div class="gpa-mini"><small>Target GPA · 3.70</small><div><span>A−</span><strong>3.677</strong></div><div><span>A</span><strong>3.769</strong></div></div>',
    '<div class="report-mini"><strong>80%</strong><div>' +
      '<i></i>'.repeat(10) +
      '</div><small>8 of 10 reports</small></div>',
    '<img src="ivory.webp" alt="" width="148" height="148">',
    '<img src="nuha.webp" alt="" width="148" height="148">',
  ]
  const intros = [
    'Which grade would put your semester GPA above 3.70? Work backwards from your target, then try the weighted average in the terminal.',
    'Explore a Tigrinya-first dashboard concept that shows the difference between zero visits and a missing report.',
    'See how one terminal command changes the lighting and opens the jaw of this 3D skull.',
    'How do you give everyone one surprise gift when the guest list keeps changing?',
  ]
  const title = ['CampusTrack', 'Tigray Health Dashboard', 'Memento Rose', 'Secret Santa Nuha Edition'][i]
  preview.innerHTML =
    '<div><small>' +
    articles[i].querySelector('small').textContent +
    '</small><h3>' +
    title +
    '</h3><p>' +
    intros[i] +
    '</p><button data-doc="' +
    name +
    '">Read case study ↗</button></div><div class="sample" aria-hidden="true">' +
    visuals[i] +
    '</div>'
}
for (const event of ['pointerover', 'focusin']) {
  $('#listing').addEventListener(event, (e) => {
    const file = e.target.closest('[data-item]')
    if (file) previewFile(file.dataset.item)
  })
}
function browse(name, push = true) {
  if (!isDir(name)) return readDoc(name)
  if (push && current !== name) {
    trail.splice(index + 1)
    trail.push(name)
    index++
  }
  current = name
  render()
  show('files')
}
function fillDoc(name) {
  doc = name
  $('#reader .bar > span').textContent = name
  const content = $('#document')
  content.innerHTML =
    '<button class="backlink" data-item="' +
    dirOf(name) +
    '">' +
    icon('back') +
    dirOf(name) +
    '</button>' +
    (documents[name].startsWith('<article>')
      ? documents[name]
      : '<article>' + documents[name] + '</article>')
  all('#document details').forEach((d) => (d.open = true))
  content.scrollTop = 0
}
function readDoc(name) {
  if (!Object.hasOwn(documents, name)) return
  fillDoc(name)
  show('reader')
}
$('#back').onclick = () => {
  if (index > 0) browse(trail[--index], false)
}
$('#next').onclick = () => {
  if (index < trail.length - 1) browse(trail[++index], false)
}
$('#view').onclick = () => {
  list = !list
  render()
}
$('#tile').onclick = () => {
  if (mobile()) return browse('Home')
  if (windows.filter(visible).length < 2) {
    show('terminal')
    if (!visible($('#reader'))) show('files')
  }
  const items = windows.filter(visible)
  items.forEach((w, i) => {
    w.classList.remove('big')
    w.style.cssText =
      'min-width:0;left:calc(' +
      (i * 100) / items.length +
      '% + 5px);width:calc(' +
      100 / items.length +
      '% - 10px);top:5px;height:calc(100% - 10px)'
  })
  raise(items.at(-1))
  update()
}
window.addEventListener('resize', () => windows.forEach(snapInside))
reset()
function resolve(path) {
  let n = cwd
  path = path.replace(/^\/home\/nuhamin(?=\/|$)/, '~')
  if (path.startsWith('/') || path.startsWith('~')) n = 'Home'
  for (const bit of path.split('/')) {
    if (['', '~', '.'].includes(bit)) continue
    if (!isDir(n)) return
    if (bit === '..') {
      n = dirOf(n)
      continue
    }
    n = tree[n].find((f) => f.toLowerCase() === bit)
    if (!n) return
  }
  return n
}
function filesystem(k, args) {
  if (k === 'pwd') return '/home/nuhamin' + (cwd === 'Home' ? '' : '/' + cwd)
  if (k === 'tree') return places.map((d) => d + ' / ' + tree[d].join('  ')).join('\n')
  if (!['ls', 'cd', 'open', 'cat'].includes(k)) return
  const path = args.join(' ') || (k === 'cd' ? '~' : '.')
  const n = resolve(path)
  if (!n) return 'No such file or directory. Try ls or cd ~.'
  if (k === 'ls') return isDir(n) ? tree[n].map((f) => f + (isDir(f) ? '/' : '')).join('  ') : n
  if (k === 'cd') {
    if (!isDir(n)) return 'Expected a directory.'
    cwd = n
    promptPath()
    return filesystem('pwd', [])
  }
  if (k === 'cat') {
    if (isDir(n)) return 'Choose a file with ls.'
    const content = document.createElement('div')
    content.innerHTML = documents[n]
    return Array.from(content.querySelectorAll('h2,h3,p,.example'))
      .map((x) => x.textContent)
      .join('\n')
  }
  browse(n)
  return 'Opened ' + n
}
const overlay = $('#overlay'),
  panel = $('#panel')
let returnTo
function dismiss() {
  if (overlay.hidden) return
  overlay.hidden = true
  delete overlay.dataset.popup
  $('#status').setAttribute('aria-expanded', 'false')
  panel.replaceChildren()
  desktop.inert = false
  $('#dock').inert = false
  if (returnTo?.isConnected) returnTo.focus({ preventScroll: true })
}
function option(k) {
  return (
    '<button data-act="' +
    k +
    '">' +
    (k === 'files' ? folder('Home') : icon(k)) +
    (labels[k] || k) +
    '</button>'
  )
}
function popup(k) {
  if (!overlay.hidden) dismiss()
  returnTo = document.activeElement
  overlay.dataset.popup = k
  overlay.hidden = false
  panel.scrollTop = 0
  panel.innerHTML = ''
  panel.ariaLabel = labels[k] || 'Calendar'
  desktop.inert = true
  $('#dock').inert = true
  if (k === 'quick') {
    $('#status').setAttribute('aria-expanded', 'true')
    panel.ariaLabel = 'Quick settings'
    openQuickPanel()
    panel.focus({ preventScroll: true })
    return
  }
  if (k === 'apps') {
    panel.innerHTML =
      '<div class="searchbox">' +
      icon('search') +
      '<input placeholder="Search apps, folders and files…" aria-label="Search portfolio" autocomplete="off"><button data-act="dismiss" aria-label="Close search">Esc</button></div><div id="matches"></div>'
    const input = panel.querySelector('input')
    const choices = [...dockKeys.slice(1), 'spaces', ...places, ...Object.keys(documents)]
    input.oninput = () => {
      const v = input.value.trim().toLowerCase()
      const results = choices.filter((n) =>
        ((labels[n] || n) + ' ' + n + ' ' + (descriptions[n] || '')).toLowerCase().includes(v),
      )
      $('#matches').innerHTML =
        results.map((n) => (labels[n] ? option(n) : entry(n))).join('') ||
        '<p>No matches. Try “Projects” or “Lab”.</p>'
      panel.scrollTop = 0
    }
    input.onkeydown = (e) => {
      if (e.key === 'Enter') $('#matches button')?.click()
    }
    input.oninput()
    input.focus()
  } else {
    if (k === 'spaces')
      panel.innerHTML =
        '<small>Workspaces</small><h3>Choose a desktop</h3>' +
        [1, 2]
          .map(
            (n) =>
              '<button class="' +
              (n === space ? 'selected' : '') +
              '" data-space="' +
              n +
              '">' +
              icon('spaces') +
              '0' +
              n +
              ' &nbsp; ' +
              (n === 1 ? 'Memento Rose' : 'Project archive') +
              '</button>',
          )
          .join('') +
        option('reset')
    if (k === 'settings')
      panel.innerHTML =
        '<small>Desktop settings</small><h3>Memento Rose</h3><p>Arch Linux · COSMIC-inspired portfolio</p><button data-act="quick">' +
        icon('sound') +
        'Quick settings</button><button data-act="motion">' +
        icon('settings') +
        (state.pause ? 'Resume motion' : 'Pause motion') +
        '</button><button data-act="scene">' +
        icon('scene') +
        (state.haunt ? 'Calm spirit' : 'Haunt mode') +
        '</button>' +
        option('reset') +
        '<p>Ctrl / ⌘ + K opens search. Esc dismisses a menu or minimizes the active window. Drag the skull to turn it or double-click it to face forward.</p>'
    if (k === 'date') {
      const now = new Date(),
        m = now.getMonth(),
        y = now.getFullYear()
      panel.innerHTML =
        '<h3>' +
        now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) +
        '</h3><div class="calendar">' +
        [...'SMTWTFS'].map((c) => '<b>' + c + '</b>').join('') +
        '<span></span>'.repeat(new Date(y, m, 1).getDay()) +
        Array.from(
          { length: new Date(y, m + 1, 0).getDate() },
          (_, i) =>
            '<span class="' + (now.getDate() === i + 1 ? 'today' : '') + '">' + (i + 1) + '</span>',
        ).join('') +
        '</div>'
    }
    panel.insertAdjacentHTML(
      'afterbegin',
      '<button class="dismiss" aria-label="Close panel" data-act="dismiss">' +
        icon('close') +
        '</button>',
    )
    panel.focus()
  }
}
function action(k, fromDock) {
  if (['apps', 'spaces', 'settings', 'date', 'quick'].includes(k)) return popup(k)
  if (k === 'files') show('files')
  if (k === 'terminal') focusShell()
  if (k === 'reader') fromDock && doc ? show('reader') : readDoc('About.md')
  if (k === 'puzzle') {
    focusShell()
    run('ctf')
  }
  if (k === 'scene') haunt(!state.haunt)
  if (k === 'reset') reset()
  if (k === 'motion') $('#pause').click()
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (e.target === overlay) return dismiss()
  if (!b) return
  const d = b.dataset
  if (b.closest('#panel') && b.hasAttribute('data-quick')) return
  if (d.act && overlay.dataset.popup === d.act) return dismiss()
  const fromDock = !!b.closest('#dock')
  dismiss()
  if (d.item) browse(d.item)
  if (d.doc) readDoc(d.doc)
  if (d.run) {
    focusShell()
    run(d.run)
  }
  if (d.space) workspace(+d.space)
  if (d.act) action(d.act, fromDock)
})
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    if (!overlay.hidden) dismiss()
    else popup('apps')
    return
  }
  if (e.key === 'Escape') {
    if (!overlay.hidden) return dismiss()
    const w = front()
    if (w) w.classList.contains('big') ? maximize(w) : hide(w)
    return
  }
  if (!overlay.hidden) {
    const els = [...panel.querySelectorAll('input,button')].filter((b) => !b.disabled)
    if (e.key === 'Tab') {
      if (e.shiftKey && (document.activeElement === els[0] || document.activeElement === panel)) {
        e.preventDefault()
        els.at(-1).focus()
      } else if (!e.shiftKey && document.activeElement === els.at(-1)) {
        e.preventDefault()
        els[0].focus()
      }
    }
    if (e.target.matches('input[type=range]')) return
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault()
      const results = els.filter((el) => el.dataset.act !== 'dismiss')
      if (results.length)
        results[
          (results.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1) + results.length) %
            results.length
        ].focus()
    }
  }
})
if (location.hash === '#work') browse('Projects')
if (location.hash === '#about') readDoc('About.md')

