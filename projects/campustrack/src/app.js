import {fresh,scale,universities,fmt,totals,goal,scenarios,today,offset,distance,urgency,schedule} from './core.js'
import {load,save,key,validate,statuses,kinds,calendar} from './storage.js'
const $=sel=>document.querySelector(sel),root=$('#app')
let s=load(),route=location.pathname.split('/')[1],term=s.terms.length-1,edit=-1,eventIndex=-1,week=0,month=today().slice(0,7),trend='semester',custom=null,results=[],setup=false
const pages={dashboard:'Dashboard',gpa:'GPA calculator',target:'Target GPA',exams:'Exams & deadlines',planner:'Study planner',progress:'Academic progress',settings:'Settings'}
const paths=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M5 2h14v20H5z M8 6h8 M9 11h.1 M15 11h.1 M9 16h.1 M15 16h.1','M20 9a9 9 0 1 1-5-5 M12 12l9-9 M17 3v4h4 M15 12a3 3 0 1 1-3-3','M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4','M4 4h16v16H4z M8 12l3 3 5-6','M3 3v18h18 M7 16l5-6 3 2 6-8','M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2 M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0']
const icon=i=>`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`
const brand='<a class="brand" href="/"><svg width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#7864D9"/><path fill="white" d="M4 17l16-8 16 8-16 8zM11 23l9 5 9-5v6q-9 6-18 0zM33 19h2v10h-2z"/></svg>CampusTrack</a>'
const disclaimer='CampusTrack Ethiopia is an independent academic planning tool and is not affiliated with any university. GPA calculations are estimates based on the grading scale and information provided. Always confirm official academic results and grading policies with your university registrar.'
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const map=(a,f)=>a.map(f).join('')
const button=(text,act,i='',cls='soft')=>`<button type="button" class="${cls}" data-act="${act}" data-i="${i}">${text}</button>`
const link=(r,text,cls='primary')=>`<a class="${cls}" href="/${r}">${text}</a>`
const input=(label,k,v='',type='text',attr='')=>`<label>${label}<input name="${k}" type="${type}" value="${esc(v)}" ${attr}></label>`
const num=(l,k,v,min=0,max=100,step=1)=>input(l,k,v,'number',`required min="${min}" max="${max}" step="${step}"`)
const select=(l,k,v,a)=>`<label>${l}<select name="${k}">${map(a,x=>`<option ${v===x?'selected':''} value="${esc(x)}">${esc(x||'Ungraded')}</option>`)}</select></label>`
const check=(l,k,on,v='yes')=>`<label class="check"><input type="checkbox" name="${k}" value="${v}" ${on?'checked':''}>${l}</label>`
const form=(id,body,submit)=>`<form id="${id}">${body}<button class="primary">${submit}</button></form>`
const card=(title,body,cls='')=>`<section class="card ${cls}"><h2>${title}</h2>${body}</section>`
const stat=(title,value)=>`<article><small>${title}</small><strong>${value}</strong></article>`
const date=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const uni=()=>esc(s.custom&&s.uni===universities.at(-1)?s.custom:s.uni)
const example='Editable example scale. Confirm the grade points against your university handbook.'
const footer=`<footer><a href="/privacy">Privacy & disclaimer</a> · CampusTrack Ethiopia<p>${disclaimer}</p></footer>`
const start=()=>s.started?link('dashboard','Open dashboard →'):button('Start Planning for Free →','start','','primary')
function landing(){
return `<header>${brand}<nav><a href="#features">Features</a><a href="#how">How it works</a><a href="#faq">FAQ</a></nav>${start()}</header>
<div class="hero"><div><small>✦ &nbsp; MADE FOR ETHIOPIAN STUDENTS</small><h1>Plan smarter.<br>Study better.<br><em>Graduate stronger.</em></h1><p>Calculate your GPA, track exam dates and turn your study goals into a daily plan. All in one place.</p>${start()}<p class="fine">Free forever for the essentials · No sign-up</p></div>
<div class="scene"><img src="/campus.svg" alt="Illustrated hillside university at sunrise"><div class="sample"><div class="row"><b>Semester overview</b><small>Example</small></div><div class="row"><div><small>Current CGPA</small><strong>3.68</strong></div>${spark([3,3.45,3.28,3.68],3.8,4,true)}</div><div class="row"><b>📚 &nbsp; Data Structures</b><span class="orange">In 3 days</span></div></div></div></div>
<div id="features" class="grid">${map(['Credit-weighted semester and cumulative results.','Explore grade combinations for your goal.','Keep exams and projects on your calendar.','Fit revision around your available hours.'],(x,i)=>card(icon(i+1)+Object.values(pages)[i+1],x))}</div>
<div id="how" class="two">${card('How it works','<p>1. Choose your university and verify the scale.</p><p>2. Enter courses, credits and deadlines.</p><p>3. Check your projections and generate a study week.</p>'+start())}
<section id="faq"><h2>Frequently asked questions</h2><details><summary>Which universities can I select?</summary>${universities.join(', ')}. ${example}</details><details><summary>How is CGPA calculated?</summary>Divide total credit-weighted grade points by graded credits. Edit the scale to match your university.</details><details><summary>Where are my grades saved?</summary>In this browser only. Export a backup in Settings before switching devices.</details></section></div>`
}
function profile(){
return card(setup?'Set up your workspace':'Student profile',`<p>${example} ${map(s.scale,g=>esc(g.letter)+' '+g.point+' · ')}</p>`+form('profile',select('University','uni',s.uni,universities)+input('Custom university','custom',s.custom)+input('First name','name',s.name)+input('Department','department',s.department)+input('Academic year','year',s.year)+num('Previous CGPA','prior',s.prior,0,Math.max(...s.scale.map(g=>g.point)),.0001)+num('Previous graded credits','hours',s.hours,0,10000)+'<p>Optional history only. Exclude all semesters entered separately. A rounded starting CGPA makes cumulative results approximate.</p>'+check('I’ll verify this example scale in Settings.','verify',!setup).replace('type="checkbox"','required type="checkbox"'),setup?'Continue to dashboard':'Save profile'))
}
function settings(){
return profile()+card('Grading scale',`<p>${example} Changes apply to new semesters. Minimum percentages are optional reference values.</p>`+form('grades','<div id="letters">'+map(s.scale,gradeRow)+'</div>'+button('+ Letter','letter'),'Save scale'))+card('Preferences & backup',reminders()+button(s.dark?'Use light theme':'Use dark theme','theme')+button('Export JSON','backup')+input('Restore JSON backup','restore','','file','accept=".json"')+button('Delete all data','erase','','danger'))
}
const gradeRow=(g,i)=>`<div class="row grade">${input('Letter','letter',g.letter,'text','required')}${num('Points','point',g.point,0,10,.01)}${input('Min %','min',g.min,'number','min="0" max="100" step=".01"')}${button('Remove','unletter')}</div>`
function gpa(){
const t=s.terms[term],c=t?.courses[edit]||{},a=totals(s),b=totals(s,true)
return card('Semesters',map(s.terms,(x,i)=>button(esc(x.title),'term',i,i===term?'primary':'soft'))+form('termForm',input('Academic year & semester','title','','text','required placeholder="Year 2 · Semester 1"'),'Add semester'))+
(t?`<div class="grid" id="numbers">${metrics(a,b)}</div>`+card(esc(t.title),`<p>${example} ${map(t.scale,g=>esc(g.letter)+' '+g.point+' · ')} <a href="/settings">Edit settings</a></p><p>Ungraded and non-GPA statuses are omitted. Both attempts count unless you mark one as Excluded repeat.</p>`+map(t.courses,(x,i)=>`<div class="row"><b>${esc(x.code+' '+x.name)}</b> ${x.credits} cr · ${esc(x.grade||'—')} · ${x.status}<div>${button('Edit','course',i)}${button('Delete','removeCourse',i,'danger')}</div></div>`)+form('courseForm',input('Course','name',c.name,'text','required')+input('Code','code',c.code)+num('Credits','credits',c.credits??3,1)+select('Grade','grade',c.grade,['',...t.scale.map(g=>g.letter)])+select('Status','status',c.status,statuses)+(edit>=0?button('Cancel','cancel'):''),edit>=0?'Save course':'Add course')+button('Apply current scale','rescale')+button('Reset semester','reset','','danger')):'')+link('settings','Previous credits & grading scale','soft')
}
function metrics(a,b){return stat('Semester GPA',fmt(a.rows[term]?.semester))+stat('Predicted semester',fmt(b.rows[term]?.semester))+stat('Current CGPA',fmt(a.gpa))+stat('Projected CGPA',fmt(b.gpa))}
function target(){
const a=totals(s),p=s.plan
return card('What do I need?',form('targetForm',num('Current CGPA','current',custom?.current??a.gpa??0,0,Math.max(...s.scale.map(g=>g.point)),'any')+num('Completed credits','hours',custom?.hours??a.credits,0,10000)+num('Target CGPA','target',s.target,0,100,.001)+num('Upcoming credits','next',p.length?p.reduce((n,x)=>n+x.credits,0):custom?.next??20,1,2000).replace('type="number"',p.length?'type="number" readonly':'type="number"'),'Calculate & save goal')+'<div id="answer"></div>')+card('Upcoming courses','<p>Enter all planned courses to generate scenarios. Their credits replace the upcoming total.</p>'+map(p,(x,i)=>`<div class="row">${esc(x.name)} · ${x.credits} credits ${x.high?'★ Priority':''}${button('Remove','unplan',i)}</div>`)+form('planForm',input('Course','name','','text','required')+num('Credits','credits',3,1)+check('Prioritize','high',false),'Add course'))+'<div id="scenarios"></div>'
}
function calculate(){
const f=$('#targetForm')
if(!f.checkValidity()){$('#answer').textContent='Check your grading scale and credit limits.';return}
const data=new FormData(f),current=+data.get('current'),hours=+data.get('hours'),next=+data.get('next'),target=+data.get('target')
const {required,ceiling,possible}=goal(current,hours,target,next,Math.max(...s.scale.map(g=>g.point)))
$('#answer').innerHTML=`<p>${current>=target&&hours?'Target already reached. ':''}${possible?'Required semester GPA ≈ <b>'+fmt(Math.max(required,0))+'</b>':'Impossible this semester even with top grades.'} Maximum CGPA ≈ <b>${fmt(ceiling)}</b>.</p>`
results=possible&&s.plan.length?scenarios(s.plan,s.scale,required):[]
$('#scenarios').innerHTML=map(results,({title,combo},i)=>card(title,'<div class="row">'+map(combo,(g,j)=>select(esc(s.plan[j].name),'pick'+i,g.letter,s.scale.map(x=>x.letter)))+'</div><p id="score'+i+'"></p>'))
results.forEach((_,i)=>{
 const controls=[...document.querySelectorAll('[name=pick'+i+']')]
 const score=()=>{const projected=(current*hours+controls.reduce((n,x,j)=>n+s.plan[j].credits*s.scale.find(g=>g.letter===x.value).point,0))/(hours+next);$('#score'+i).textContent='Projected CGPA '+fmt(projected)+(projected+1e-12>=target?' · Meets target':' · Below target')}
 controls.forEach(x=>x.onchange=score);score()
})
}
const ordered=()=>[...s.events].sort((a,b)=>(a.date+(a.time||'23:59')).localeCompare(b.date+(b.time||'23:59')))
const upcoming=()=>ordered().filter(e=>urgency(e)[0]!=='gray')
function reminders(){return '<p>In-app reminders appear on selected days while open. Import the ICS file into your calendar for alerts when closed.</p>'+form('alerts',map([7,3,1,0],n=>check(n?n+' d before':'On the day','alerts',s.alerts.includes(n),n)),'Save reminders')}
function notices(){return upcoming().filter(e=>s.alerts.includes(distance(today(),e.date)))}
function eventRow(e,full=false){
const [cls,text]=urgency(e),i=s.events.indexOf(e)
return `<div class="row"><div><b>${esc(e.name)}</b><p>${esc(e.course)} · ${date(e.date)} ${e.time} ${esc(e.place)}</p>${full?esc(e.kind+' · '+e.ready+'% prepared · '+e.notes):''}</div><span class="${cls}">${text}</span>${full?'<div>'+button(e.done?'Reopen':'Complete','done',i)+button('Edit','event',i)+button('Delete','delEvent',i,'danger')+'</div>':''}</div>`
}
function exams(){
const e=s.events[eventIndex]||{},first=month+'-01'
let cells='<div></div>'.repeat(new Date(first).getUTCDay())
for(let i=0;i<31;i++){const d=offset(first,i);if(!d.startsWith(month))break
cells+='<div class="'+(today()===d?'now':'')+'">'+(i+1)+map(s.events.filter(x=>x.date===d),x=>'<small>'+esc(x.name)+'</small>')+'</div>'}
return card(eventIndex<0?'Add a date':'Edit date','<p>Gregorian calendar · Addis Ababa (UTC+3)</p>'+form('eventForm',select('Type','kind',e.kind,kinds)+input('Name','name',e.name,'text','required')+input('Course','course',e.course,'text','list="courses"')+'<datalist id="courses">'+map(s.terms.flatMap(t=>t.courses),c=>'<option value="'+esc(c.name)+'"></option>')+'</datalist>'+input('Date','date',e.date??today(),'date','required')+input('Time','time',e.time,'time')+input('Location','place',e.place)+num('Difficulty (1–5)','difficulty',e.difficulty??3,1,5)+num('Prepared %','ready',e.ready??0)+input('Remaining topics, comma separated','topics',e.topics)+input('Notes','notes',e.notes)+(eventIndex>=0?button('Cancel','cancel'):''),'Save date'))+
card('Agenda',map(ordered(),x=>eventRow(x,true))||'Add your first exam or assignment.')+
card('Calendar',input('Month','month',month,'month')+'<div class="calendar">'+map('SMTWTFS'.split(''),d=>'<b>'+d+'</b>')+cells+'</div>'+button('Export calendar (.ics)','ics'))+card('Reminder center',reminders()+map(notices(),x=>eventRow(x)))
}
const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const monday=()=>offset(today(),-((new Date(today()).getUTCDay()+6)%7)+7*week)
function taskList(d){
return map(s.tasks.filter(t=>t.date===d),t=>{
 const i=s.tasks.indexOf(t),e=s.events.find(e=>e.id===t.id)
 return '<div class="row">'+check(esc(e.name+' · '+t.title)+' · '+t.minutes+' min','task',t.done,i)+(!t.done?button('Edit','task',i):'')+'</div>'
})||'<p>No sessions planned.</p>'
}
function weekly(){
const a=s.tasks.filter(t=>t.date>=monday()&&t.date<offset(monday(),7)),n=a.filter(t=>t.done).length
return `<p>${n} of ${a.length} sessions complete · ${a.length?Math.round(100*n/a.length):0}%</p><progress max="${a.length||1}" value="${n}"></progress>`
}
function planner(){
return card('Study preferences','<p>Enter remaining topics under Exams. Sessions include a separate 10-minute break between blocks. Exam days are reserved for the exam itself.</p>'+form('schedule',num('Available hours per day','hours',s.minutes/60,.25,24,.25)+num('Session minutes','length',s.length,5,300)+map(weekdays,(x,i)=>check(x,'days',s.days.includes(i),i)),s.tasks.length?'Regenerate schedule':'Generate schedule')+'<p role="status">'+esc(s.warning)+'</p>'+link('exams','Manage exams','soft'))+
card('Week of '+date(monday()),button('← Previous','week',-1)+button('This week','week',0)+button('Next →','week',1)+weekly()+map(Array.from({length:7},(_,i)=>offset(monday(),i)),d=>'<h3>'+weekdays[new Date(d).getUTCDay()]+' · '+date(d)+'</h3>'+taskList(d)))
}
function spark(values,target,max,mini=false){
const y=v=>112-v*98/max,x=i=>values.length===1?160:12+i*296/(values.length-1)
return `<svg class="chart" viewBox="0 0 320 130" role="img" aria-label="GPA trend with dashed target line"><path stroke="currentColor" opacity=".12" d="M0 40h320M0 76h320M0 112h320"/><path stroke="#c4668c" stroke-dasharray="5 5" d="M0 ${y(target)}h320"/><polyline fill="none" stroke="#7864d9" stroke-width="4" stroke-linejoin="round" points="${values.map((v,i)=>x(i)+','+y(v)).join(' ')}"/>${map(values,(v,i)=>`<circle tabindex="0" cx="${x(i)}" cy="${y(v)}" r="5" fill="#7864d9"><title>${fmt(v)}</title></circle>${mini?'':`<text x="${x(i)}" y="127" text-anchor="middle" fill="currentColor" font-size="10">${i+1}</text>`}`)}</svg>`
}
function chart(){
const a=totals(s).rows.map((r,i)=>({...r,i})).filter(r=>r.semester!=null)
return card('GPA trend',button('Semester','trend',0,trend==='semester'?'primary':'soft')+button('Cumulative','trend',1,trend==='cumulative'?'primary':'soft')+(a.length?spark(a.map(r=>r[trend]),s.target,Math.max(4,s.target,...a.map(r=>r[trend])))+'<p>'+map(a,(r,i)=>esc((i+1)+'. '+s.terms[r.i].title+' · '+fmt(r[trend]))+' &nbsp; ')+'</p><small>Dashed line · target '+fmt(s.target)+'</small>':'<p>Add a completed grade to begin your trend.</p>'))
}
function dashboard(){
const a=totals(s),e=upcoming().find(x=>x.kind==='Exam')
return `<div class="banner"><h2>Welcome${s.name?', '+esc(s.name):''}!</h2><p>${uni()} · ${date(today())}</p>${a.gpa==null?'Add your first semester to get started.':a.gpa>=s.target?'You’re meeting your cumulative goal.':'Explore grades for your next semester.'}<p>${link('gpa','+ Add courses')} ${link('exams','+ Add exam','soft')}</p></div><div class="grid">${stat('Current CGPA',fmt(a.gpa))}${stat('Latest semester GPA',fmt(a.rows.findLast(r=>r.credits)?.semester))}${stat('Graded credits',a.credits)}${stat('Target CGPA',fmt(s.target))}</div><div class="two">${chart()}${card('Today’s study plan',taskList(today())+weekly()+link('planner','View week →','soft'))}${card('Next exam',e?eventRow(e):'No upcoming exams.')}${card('Upcoming deadlines',map(upcoming().filter(x=>x.kind!=='Exam'),x=>eventRow(x))||'No deadlines ahead.')}</div>`+card('Reminders',map(notices(),x=>eventRow(x))||'You’re all caught up.')
}
function report(){
const a=totals(s)
return card('Unofficial academic report',`<p>${esc(s.name)} · ${uni()} · ${esc(s.department)} · ${date(today())}</p><h3>CGPA ${fmt(a.gpa)} · ${a.credits} graded credits</h3><p>Starting history · ${s.hours} credits at ${fmt(s.prior)}. Predicted grades excluded. Rounded history produces estimates.</p>`+button('Print / Save as PDF','pdf'))+chart()+map(s.terms,(t,i)=>card(esc(t.title),map(t.courses,c=>`<div class="row">${esc(c.code+' '+c.name)} · ${c.credits} cr · ${esc(c.grade||'—')} · ${c.status}</div>`)+`<b>Semester GPA ${fmt(a.rows[i].semester)} · CGPA ${fmt(a.rows[i].cumulative)}</b>`))+card('Upcoming dates',map(upcoming(),e=>eventRow(e)))
}
function render(){
document.body.classList.toggle('dark',s.dark)
const pub=!Object.hasOwn(pages,route)
if(!pub)document.title=pages[route]+' · CampusTrack Ethiopia'
const content=setup?profile():route==='privacy'?brand+card('Your privacy','<p>Grades and plans stay in this browser’s localStorage, unencrypted. Other users of this browser profile may see them. Clearing site data removes everything. Export, restore or delete data in Settings. Keep exported files private. No trackers or accounts.</p>'+link('settings','Settings')):pub?landing():({dashboard,gpa,target,exams,planner,progress:report,settings})[route]()
root.innerHTML=pub?`<main class="public">${content+footer}</main>`:`<aside>${brand}${button('☰','menu')}<nav>${map(Object.keys(pages),(r,i)=>link(r,icon(i)+'<span>'+pages[r]+'</span>',route===r?'active':''))}</nav></aside><main><div class="row top"><h1>${pages[route]}</h1><a href="/exams">Reminders (${notices().length})</a></div>${content+footer}</main>`
if(route==='target')calculate()
}
function commit(next){
validate(next);s=next;save(s);render()
}
function download(file,body,type){
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
root.onsubmit=ev=>{
ev.preventDefault()
try{
const f=ev.target,data=new FormData(f),v=Object.fromEntries(data),n=structuredClone(s)
for(const x of f.querySelectorAll('input[type=number]'))if(x.name!=='min')v[x.name]=+x.value
switch(f.id){
case 'profile':delete v.verify;Object.assign(n,v,{started:true});break
case 'grades':n.scale=[...f.querySelectorAll('.grade')].map(x=>({letter:x.querySelector('[name=letter]').value.trim(),point:+x.querySelector('[name=point]').value,min:x.querySelector('[name=min]').value}));break
case 'termForm':if(!v.title.trim())throw Error('Enter a semester name.');if(n.terms.some(t=>t.title===v.title))throw Error('Choose a unique semester name.');n.terms.push({...v,scale:structuredClone(s.scale),courses:[]});term=n.terms.length-1;edit=-1;break
case 'courseForm':{
const list=n.terms[term].courses
if(list.some((x,i)=>i!==edit&&(x.name.trim().toLowerCase()===v.name.trim().toLowerCase()||v.code&&x.code===v.code))&&!confirm('Possible duplicate. Count this course again?'))return
list[edit<0?list.length:edit]=v;edit=-1;break}
case 'targetForm':custom=v;n.target=v.target;break
case 'planForm':n.plan.push({...v,high:!!v.high});break
case 'alerts':n.alerts=data.getAll('alerts').map(Number);break
case 'eventForm':{
const old=n.events[eventIndex]
if(old&&n.tasks.some(t=>t.id===old.id&&(v.kind!=='Exam'||t.date>=v.date))){
if(!confirm('Remove sessions incompatible with the new date or type?'))return
n.tasks=n.tasks.filter(t=>t.id!==old.id||v.kind==='Exam'&&t.date<v.date)
}
n.events[eventIndex<0?n.events.length:eventIndex]={...v,id:old?.id??crypto.randomUUID(),done:old?.done??false}
eventIndex=-1;break}
case 'schedule':
if(n.tasks.some(t=>!t.done)&&!confirm('Replace unfinished sessions? Completed work will stay.'))return
Object.assign(n,{days:data.getAll('days').map(Number),minutes:v.hours*60,length:v.length})
Object.assign(n,schedule(n))
if(!n.events.some(e=>!e.done&&e.kind==='Exam'&&e.date>=today()))n.warning='Add an upcoming exam first.'
week=0;break
}
commit(n)
if(setup)location.href='/dashboard'
}catch(e){alert(e.message)}
}
root.onclick=ev=>{
const b=ev.target.closest('[data-act]');if(!b)return
const i=+b.dataset.i,n=structuredClone(s),t=n.terms[term]
try{
switch(b.dataset.act){
case 'start':setup=true;render();scrollTo(0,0);return
case 'menu':document.body.classList.toggle('compact');return
case 'letter':$('#letters').insertAdjacentHTML('beforeend',gradeRow({point:0}));return
case 'unletter':b.closest('.grade').remove();return
case 'theme':n.dark=!n.dark;break
case 'backup':return download('campustrack.json',JSON.stringify(s),'application/json')
case 'erase':if(confirm('Delete all CampusTrack data in this browser?')){localStorage.removeItem(key);s=fresh();location.href='/'}return
case 'term':term=i;edit=-1;return render()
case 'cancel':edit=eventIndex=-1;return render()
case 'course':edit=i;render();return $('#courseForm input').focus()
case 'removeCourse':if(!confirm('Delete course?'))return;t.courses.splice(i,1);edit=-1;break
case 'reset':if(!confirm('Remove all courses in this semester?'))return;t.courses=[];edit=-1;break
case 'rescale':if(!confirm('Recalculate this semester? Unmatched letters will become ungraded.'))return;t.scale=n.scale;for(const c of t.courses)if(!n.scale.some(g=>g.letter===c.grade))c.grade='';break
case 'unplan':n.plan.splice(i,1);break
case 'ics':return download('campustrack.ics',calendar(s),'text/calendar')
case 'event':eventIndex=i;render();return $('#eventForm input').focus()
case 'done':n.events[i].done=!n.events[i].done;if(n.events[i].done)n.tasks=n.tasks.filter(x=>x.done||x.id!==n.events[i].id);break
case 'delEvent':if(!confirm('Delete this date and its study sessions?'))return;n.tasks=n.tasks.filter(x=>x.id!==n.events[i].id);n.events.splice(i,1);eventIndex=-1;break
case 'week':week=i?week+i:0;return render()
case 'task':{
const x=n.tasks[i],title=prompt('Topic',x.title);if(!title)return
const d=prompt('Date (YYYY-MM-DD)',x.date);if(!d)return
const minutes=Number(prompt('Study minutes',x.minutes));if(!minutes)return
const used=n.tasks.reduce((sum,y,j)=>sum+(i!==j&&y.date===d?y.minutes+10:0),0)
if(d<today()||!n.days.includes(new Date(d).getUTCDay())||used+minutes>n.minutes)throw Error('Choose an available day and stay within the daily time budget.')
Object.assign(x,{title,date:d,minutes});break}
case 'trend':trend=i?'cumulative':'semester';return render()
case 'pdf':return window.print()
}
commit(n)
}catch(e){alert(e.message)}
}
root.onchange=async ev=>{
const x=ev.target
if(x.name==='task'){s.tasks[+x.value].done=x.checked;save(s);render()}
if(x.name==='month'&&x.value){month=x.value;render()}
if(x.name==='restore'&&x.files.length){
try{const n=validate(JSON.parse(await x.files[0].text()));if(confirm('Replace all current data with this backup?')){term=n.terms.length-1;commit(n)}}
catch{alert('Invalid backup. Your existing data was kept.')}
x.value=''
}
}
root.oninput=ev=>{
const f=ev.target.form
f?.classList.add('dirty')
if(f?.id==='targetForm'){if(f.checkValidity())calculate();else{$('#answer').textContent='Check the GPA and credit limits.';$('#scenarios').innerHTML=''}}
if(f?.id==='courseForm'){
const n=structuredClone(s),v=Object.fromEntries(new FormData(f)),list=n.terms[term].courses
if(+v.credits>0&&+v.credits<=100)list[edit<0?list.length:edit]={...v,credits:+v.credits}
$('#numbers').innerHTML=metrics(totals(n),totals(n,true))
}
}
render()
setInterval(()=>{if(route==='dashboard'||route==='exams'&&!document.querySelector('form:focus-within')&&eventIndex<0&&!document.querySelector('form.dirty'))render()},60000)
