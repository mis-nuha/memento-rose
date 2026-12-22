import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {fresh,scale,fmt,totals,goal,scenarios,urgency,today,offset,schedule} from '../dist/core.js'
import {load,save,validate,calendar} from '../dist/storage.js'
const course=(credits,grade,status='Completed')=>({credits,grade,name:'Algorithms',code:'',status})
function student(){
const s=fresh()
s.name='Sample Student'
s.terms.push({title:'Year 1',scale,courses:[course(3,'A'),course(4,'B')]})
s.events.push({id:'abc',kind:'Exam',date:offset(today(),3),name:'Midterm',course:'Algorithms',time:'10:15',difficulty:3,ready:50,topics:'Trees,Graphs,Lists',place:'A,B',notes:'',done:false})
return s
}
test('weighted results, exclusions, failed and predicted grades',()=>{
const s=student()
assert.equal(fmt(totals(s).gpa),'3.43')
s.terms[0].courses.push(course(3,'F'),course(1,'A','Predicted'),course(4,'F','Withdrawn'),course(4,''))
assert.equal(totals(s).gpa,2.4)
assert.equal(totals(s,true).gpa,28/11)
assert.equal(totals(fresh()).gpa,null)
})
test('rounded cumulative GPA retains full precision',()=>{
const s=student();s.prior=3.5;s.hours=60;s.terms[0].courses=[course(16,'A'),course(4,'B')]
assert.equal(totals(s).gpa,3.575);assert.equal(fmt(totals(s).gpa),'3.58')
})
test('reverse GPA and impossible goals',()=>{
assert.equal(goal(3.5,60,3.6,20,4).required,3.9)
assert.deepEqual(goal(3.5,60,4,20,4),{required:5.5,ceiling:3.625,possible:false})
assert.throws(()=>goal(3,10,4,0,4))
})
test('all scenarios meet weighted target',()=>{
const p=[3,4,5,8].map((credits,i)=>({name:'C'+i,credits,high:i===1}))
const a=scenarios(p,scale,3.9)
assert.equal(a.length,3)
for(const {combo} of a)assert.ok(combo.reduce((n,g,i)=>n+g.point*p[i].credits,0)>=78)
})
test('Addis midnight and urgency',()=>{
assert.equal(today(Date.parse('2026-12-15T21:00Z')),'2026-12-16')
assert.deepEqual(urgency({...student().events[0],date:today(),time:''}),['red','Today'])
})
test('calendar offsets, escaping and alarms',()=>{
const ics=calendar(student())
assert.match(ics,/T071500Z/);assert.ok(ics.includes('A\\,B'));assert.equal(ics.match(/BEGIN:VALARM/g).length,4)
})
test('schedule capacity, deadlines, breaks and preservation',()=>{
const s=student();s.days=[0,1,2,3,4,5,6];s.minutes=100
Object.assign(s,schedule(s))
assert.equal(s.tasks.length,4)
for(const d of new Set(s.tasks.map(x=>x.date))){
assert.ok(d<s.events[0].date)
assert.ok(s.tasks.filter(t=>t.date===d).reduce((a,t)=>a+t.minutes+10,-10)<=100)
}
s.tasks[0].done=true;s.days=[]
assert.deepEqual(schedule(s).tasks,[s.tasks[0]]);assert.ok(schedule(s).warning)
})
let saved
globalThis.localStorage={getItem:()=>saved,setItem:(_,v)=>saved=v}
test('reload and invalid backup protection',()=>{
save(student());assert.deepEqual(load(),student())
const bad=student();bad.terms[0].courses[0].credits=-5
assert.throws(()=>save(validate(bad)));assert.deepEqual(load(),student())
})
test('all page templates render and report contains student records',async()=>{
const root={};globalThis.document={querySelector:q=>q==='#app'?root:{checkValidity:()=>false},body:{classList:{toggle(){}}}}
const timer=globalThis.setInterval;globalThis.setInterval=()=>{}
try{
for(const r of ['','privacy','dashboard','progress','gpa','exams','target','settings','planner']){
globalThis.location={pathname:'/'+r}
await import('../dist/app.js?'+r)
assert.ok(root.innerHTML.includes('CampusTrack Ethiopia'))
assert.doesNotMatch(root.innerHTML,/NaN|undefined|Infinity/)
if(r==='progress')for(const x of ['Algorithms','Sample Student','3.43'])assert.ok(root.innerHTML.includes(x))
}
}finally{globalThis.setInterval=timer}
})
test('private pages are noindex',()=>assert.match(fs.readFileSync('dist/dashboard/index.html','utf8'),/noindex/))
test('standalone edition opens the landing page and dashboard without imports',async()=>{
const script=fs.readFileSync('outputs/CampusTrack.html','utf8').split('<script type="module">')[1].split('</script>')[0]
assert.ok(!script.includes('from \'./'))
const root={}
globalThis.document={querySelector:()=>root,body:{classList:{toggle(){}}}}
globalThis.window={}
const timer=globalThis.setInterval;globalThis.setInterval=()=>{}
try{
for(const hash of ['','#/dashboard']){
globalThis.location={hash}
await import('data:text/javascript;base64,'+Buffer.from(script).toString('base64')+hash)
assert.ok(root.innerHTML.includes(hash?'Sample Student':'Plan smarter.'))
}
}finally{globalThis.setInterval=timer}
})
