// Run from repository root with jsdom 26 available to Node.
const { JSDOM } = require('jsdom'),
  fs = require('node:fs'),
  assert = require('node:assert/strict')
const dom = new JSDOM(fs.readFileSync('docs/desktop.html', 'utf8'), {
  url: 'http://localhost/',
  runScripts: 'outside-only',
  pretendToBeVisual: true,
})
const w = dom.window
w.matchMedia = () => ({ matches: false })
w.ResizeObserver = class {
  observe() {}
}
const $ = (s) => w.document.querySelector(s)
const click = (s) => {
  const b = $(s)
  if (!b) throw Error('missing ' + s)
  b.click()
}
const input = (s, t) => {
  $(s).value = t
  $(s).dispatchEvent(new w.Event('input', { bubbles: true }))
}
const cmd = (t) => {
  input('#cmd', t)
  $('form').dispatchEvent(new w.Event('submit', { cancelable: true }))
  return $('#out').lastChild?.textContent
}
let problems = []
w.addEventListener('error', (event) => problems.push(event.message))
w.eval(
  ['shell.js', 'desktop.js', 'controls.js']
    .map((p) => fs.readFileSync('docs/' + p, 'utf8'))
    .join('\n;\n'),
)
assert.match(cmd('ls'), /Projects/)
assert.match(cmd('cd Projects'), /nuhamin\/Projects/)
assert.match(cmd('cat CampusTrack.md'), /3.775/)
assert.match(cmd('cd ..'), /nuhamin/)
assert.match(cmd('solve ROSE'), /Correct/)
assert.match(cmd('gpa 9:3.666667 4:4'), /3.769/)
assert.match(cmd('gpa 0:4'), /Use credits/)
assert.match(cmd('cd missing'), /No such/)
cmd('open Projects')
click('#listing [data-item="Tigray-Health.md"]')
assert.equal($('#reader .bar > span').textContent, 'Tigray-Health.md')
assert.match($('#document').textContent, /80%/)
click('#document [data-run]')
assert.match($('#out').textContent, /8 of 10/)
click('#view')
assert($('#listing').classList.contains('list'))
click('#back')
assert.match($('#listing').textContent, /Skills/)
click('#next')
assert.match($('#listing').textContent, /CampusTrack/)
click('#applications')
input('#panel input', '3D')
click('#matches button')
assert.match($('#document').textContent, /hinged jaw/)
click('#reader .max')
assert($('#reader').classList.contains('big'))
click('#reader .dots button:nth-child(2)')
assert($('#reader').hidden)
click('#dock [data-act="reader"]')
assert(!$('#reader').hidden)
click('#tile')
assert(!$('#reader').classList.contains('big'))
click('header [data-act=spaces]')
click('[data-space="2"]')
assert($('#terminal').hidden)
click('#dock [data-act=terminal]')
cmd('cd Skills')
click('header [data-act=spaces]')
click('[data-space="1"]')
assert(!$('#terminal').hidden)
assert(!cmd('pwd').includes('Skills'))
assert.match($('#out').textContent, /8 of 10/)
click('header [data-act=spaces]')
click('[data-space="2"]')
assert.match(cmd('pwd'), /Skills/)
click('#pause')
assert.match($('#pause').textContent, /Resume/)
cmd('summon')
assert(w.document.body.classList.contains('haunt'))
cmd('calm')
assert(!w.document.body.classList.contains('haunt'))
cmd('clear')
assert.equal($('#out').textContent, '')
cmd('<img src=x>')
assert.equal($('#out img'), null)
click('#status')
assert.equal($('#status').getAttribute('aria-expanded'), 'true')
click('[data-quick=wifi]')
assert.equal($('[data-quick=wifi]').getAttribute('aria-checked'), 'false')
click('[data-quick=bluetooth]')
assert.equal($('[data-quick=bluetooth]').getAttribute('aria-checked'), 'true')
input('#brightness', '76')
assert.equal(w.document.body.style.getPropertyValue('--dim'), '0.24')
click('[data-quick=saver]')
assert.equal(w.rose.saver, true)
click('[data-theme=Pearl]')
assert.equal(w.document.body.dataset.appearance, 'Pearl')
click('#status')
assert($('#overlay').hidden)
click('#status')
assert.equal($('#brightness').value, '76')
click('#panel [data-act=settings]')
click('#panel [data-act=reset]')
assert(!$('#files').hidden)
assert.deepEqual(problems, [])
dom.window.close()
console.log('Desktop interaction tests passed')

