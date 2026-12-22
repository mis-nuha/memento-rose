const {JSDOM}=require('jsdom')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve('docs')
const dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{url:'https://example.test/memento-rose/'})
const {document}=dom.window
assert.equal(document.querySelectorAll('h1').length,1)
assert.equal(document.querySelector('html').lang,'en')
assert(document.querySelector('meta[name="description"]')?.content)
assert(document.querySelector('meta[property="og:title"]')?.content)
assert(document.querySelector('main#main'))
assert.equal(document.querySelectorAll('article.project').length,3)
assert.equal(document.querySelectorAll('script').length,0,'Portfolio must not load 3D libraries on landing')
assert(document.querySelector('a[href="desktop.html"]'))
assert(document.querySelector('a[href="projects/campustrack/"]'))
for(const a of document.querySelectorAll('[href],[src]')){
 const attr=a.hasAttribute('href')?'href':'src'
 const url=a.getAttribute(attr)
 if(url.startsWith('#'))assert(document.getElementById(url.slice(1)),`Missing anchor: ${url}`)
 else if(!url.includes(':')){
 let file=path.resolve(root,url)
 assert(file.startsWith(root),`Escaped site: ${url}`)
 if(fs.statSync(file).isDirectory()) file=path.join(file,'index.html')
 assert(fs.statSync(file).isFile(),`Missing asset: ${url}`)
 }
}
for(const img of document.images){
 assert(img.hasAttribute('alt'))
 assert(Number(img.getAttribute('width'))>0)
 assert(Number(img.getAttribute('height'))>0)
}
const css=fs.readFileSync(path.join(root,'portfolio.css'),'utf8')
assert(css.includes('prefers-reduced-motion'))
assert(css.includes(':focus-visible'))
assert(css.includes('@media(max-width:760px)'))
dom.window.close()
console.log('Portfolio structure, links, assets, accessibility basics and reduced-motion checks passed.')
