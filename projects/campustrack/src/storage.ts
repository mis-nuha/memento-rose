import {fresh,universities,offset,type State} from './core.js'
export const statuses=['Completed','Predicted','Incomplete','Withdrawn','Pass/fail','Excluded repeat']
export const kinds=['Exam','Assignment','Project']
export function validate(s:State){
 const check=(x:unknown)=>{if(!x)throw Error('Invalid data. Check credits, dates, grades and study limits.')}
 const str=(x:string)=>typeof x==='string'&&x.length<=5000
 const label=(x:string)=>str(x)&&x.trim()
 const num=(v:number,max=100,min=0)=>Number.isFinite(v)&&v>=min&&v<=max
 const int=(v:number,max=100,min=0)=>Number.isInteger(v)&&num(v,max,min)
 const list=(x:unknown)=>Array.isArray(x)&&x.length<=5000
 const date=(d:string)=>/^\d{4}-\d\d-\d\d$/.test(d)&&offset(d,0)===d
 function scale(a:State['scale']){
 check(list(a)&&a.length&&a.length<=30&&new Set(a.map(g=>g.letter)).size===a.length&&a.some(g=>g.point>0))
 for(const g of a)check(label(g.letter)&&num(g.point,10)&&str(g.min)&&(!g.min||num(+g.min)))
 }
 for(const [k,v] of Object.entries(fresh())){const x=s[k as keyof State];check(Array.isArray(v)?list(x):typeof v==='string'?str(String(x))&&typeof x==='string':typeof x===typeof v)}
 scale(s.scale)
 check(s.version===1&&universities.includes(s.uni)&&num(s.prior,Math.max(...s.scale.map(g=>g.point)))&&int(s.hours,10000)&&(!s.prior||s.hours)&&num(s.target,100)&&int(s.minutes,1440,1)&&int(s.length,300,1))
 check(s.days.every(x=>int(x,6))&&s.alerts.every(x=>[0,1,3,7].includes(x)))
 for(const t of s.terms){
 scale(t.scale);check(label(t.title)&&list(t.courses))
 for(const c of t.courses)check(label(c.name)&&str(c.code)&&int(c.credits,100,1)&&statuses.includes(c.status)&&(c.grade===''||t.scale.some(g=>g.letter===c.grade)))
 }
 check(s.plan.length<=20&&s.plan.every(p=>label(p.name)&&int(p.credits,100,1)&&typeof p.high==='boolean'))
 check(new Set(s.events.map(e=>e.id)).size===s.events.length)
 for(const e of s.events)check(label(e.name)&&/^[\w-]+$/.test(e.id)&&str(e.id)&&[e.course,e.place,e.notes,e.topics,e.time,e.date].every(str)&&date(e.date)&&(!e.time||/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time))&&int(e.difficulty,5,1)&&num(e.ready)&&kinds.includes(e.kind)&&typeof e.done==='boolean')
 for(const t of s.tasks){
 check(label(t.title)&&str(t.key)&&date(t.date)&&int(t.minutes,1440,1)&&typeof t.done==='boolean'&&s.events.some(e=>e.id===t.id&&e.kind==='Exam'&&e.date>t.date))
 }
 return s
}
export const key='campustrack.v1'
export function load(){
 try{return validate(JSON.parse(localStorage.getItem(key)||'null')??fresh())}
 catch{alert('Storage unavailable or invalid. Back up any existing data before saving changes.');return fresh()}
}
export function save(s:State){
 try{localStorage.setItem(key,JSON.stringify(s))}
 catch{alert('Storage full or unavailable. Changes are temporary. Export a backup now.')}
}
export function calendar(s:State){
 const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const esc=(v:string)=>v.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CampusTrack Ethiopia//EN']
 for(const e of s.events.filter(e=>!e.done)){
 lines.push('BEGIN:VEVENT','UID:'+e.id+'@campustrack','DTSTAMP:'+stamp(new Date()),e.time?'DTSTART:'+stamp(new Date(e.date+'T'+e.time+'+03:00')):'DTSTART;VALUE=DATE:'+e.date.replaceAll('-',''),'SUMMARY:'+esc(e.name),'LOCATION:'+esc(e.place),'DESCRIPTION:'+esc(e.course+' '+e.notes))
 for(const n of new Set(s.alerts))lines.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(e.name),'TRIGGER:-P'+n+'D','END:VALARM')
 lines.push('END:VEVENT')
 }
 return [...lines,'END:VCALENDAR',''].join('\r\n')
}
