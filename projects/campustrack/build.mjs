import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const base=(process.env.SITE_URL||'').replace(/\/$/,'')
fs.mkdirSync('dist',{recursive:true})
for(const f of fs.readdirSync('src')){
const raw=fs.readFileSync('src/'+f,'utf8')
fs.writeFileSync('dist/'+f.replace('.ts','.js'),f.endsWith('.ts')?stripTypeScriptTypes(raw):raw)
}
const routes=['','privacy','dashboard','gpa','target','exams','planner','progress','settings']
for(const [i,r] of routes.entries()){
const title=['Ethiopian university GPA calculator & exam planner','Privacy','Dashboard','Semester GPA calculator','Target GPA calculator','Exams & deadlines','Study planner','Academic progress','Settings'][i]+' · CampusTrack Ethiopia'
fs.mkdirSync('dist/'+r,{recursive:true})
fs.writeFileSync('dist/'+r+'/index.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${title}. Plan your studies and track credit-weighted CGPA locally."><meta property="og:title" content="${title}"><meta property="og:type" content="website"><meta property="og:image" content="${base}/campus.svg">${i>1?'<meta name="robots" content="noindex,nofollow">':base?'<link rel="canonical" href="'+base+'/'+r+'">':''}<link rel="stylesheet" href="/style.css"><script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"CampusTrack Ethiopia","applicationCategory":"EducationalApplication","operatingSystem":"Web"}</script><body><div id="app"></div><script type="module" src="/app.js"></script></body></html>`)
}
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\n'+(base?'Sitemap: '+base+'/sitemap.xml':''))
fs.writeFileSync('dist/sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/','/privacy'].map(r=>'<url><loc>'+base+r+'</loc></url>').join('')+'</urlset>')
// A single-file edition for offline use without a local HTTP server.
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const art='data:image/svg+xml;base64,'+Buffer.from(read('campus.svg')).toString('base64')
const js=['core.js','storage.js','app.js'].map(read).join('\n').replace(/^import .*$/gm,'')
.replace("location.pathname.split('/')[1]","location.hash.slice(2)")
.replaceAll('href="/','href="#/').replaceAll("location.href='/","location.href='#/")
.replaceAll('/campus.svg',art)
fs.mkdirSync('outputs',{recursive:true})
fs.writeFileSync('outputs/CampusTrack.html',read('index.html').replace('<link rel="stylesheet" href="/style.css">',()=>'<style>'+read('style.css').replaceAll('/campus.svg',art)+'</style>').replace('<script type="module" src="/app.js"></script>',()=>'<script type="module">\n'+js+'\nwindow.onhashchange=()=>{if(location.hash.startsWith("#/")||!location.hash){route=location.hash.slice(2);setup=false;edit=eventIndex=-1;term=s.terms.length-1;custom=null;week=0;render();scrollTo(0,0)}}\n</script>'))
