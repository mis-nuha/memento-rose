"use client"
import {useState,useEffect,useRef} from 'react'
import {Gift,CircleHelp,X,Snowflake,Bell} from 'lucide-react'
const stamp=(ms:number)=>new Date(ms+10800000).toISOString().slice(0,16)
function Clock({r}:{r:any}){
 const [tick,T]=useState(Date.now())
 useEffect(()=>{let i=setInterval(()=>T(Date.now()),500);return()=>clearInterval(i)},[])
 const left=Math.max(0,Math.ceil((r.end-Date.now()-(r.offset||0))/1000))
 return <div className="clock"><strong>{left?Math.floor(left/86400)+'d '+[Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60].map(x=>String(x).padStart(2,'0')).join(':'):'Registration closed'}</strong>{new Date(r.end).toLocaleString('en-US',{timeZone:'Africa/Addis_Ababa',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})} EAT</div>
}
const primary='local-draw'
function calendar(end:number){
 const dt=(ms:number)=>new Date(ms).toISOString().replace(/[-:]/g,'').replace('.000','')
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Secret Santa Nuha Edition//EN','BEGIN:VEVENT','UID:'+end+'@merrymatch','DTSTAMP:'+dt(Date.now()),'DTSTART:'+dt(end),'DTEND:'+dt(end+600000),'SUMMARY:Secret Santa draw','DESCRIPTION:Open Secret Santa Nuha Edition to check your draw.','URL:'+location.href,'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Check your Secret Santa draw','END:VALARM','END:VEVENT','END:VCALENDAR']
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar'}));a.download='Secret-Santa.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export default function Page(){
const [r,R]=useState<any>(null),[error,E]=useState(''),[busy,B]=useState(false),[help,H]=useState(false),[note,N]=useState(''),[alerts,A]=useState(false)
const seq=useRef(0),enabled=useRef(false),ready=useRef(false),lock=useRef(false)
async function call(action='status',f?:FormData){
 if(lock.current)return
 const n=++seq.current
 if(action!=='status'){lock.current=true;B(true);E('');N('')}
 try{
 const id=new URLSearchParams(location.search).get('group')||primary
 const key=String(f?.get('code')||localStorage.getItem(id)||crypto.randomUUID()).trim()
 if(action==='join')localStorage.setItem(id,key)
 const request=async(a:string)=>await (await fetch('/draw',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,key,action:a,name:f?.get('name'),g:f?.get('g'),budget:f?.get('budget')?Number(f.get('budget')):null,date:f?.get('date')||null,end:f?.get('end')?Date.parse(f.get('end')+'+03:00'):null})})).json()
 let d=await request(action)
 if(d.joined)d=await request('status')
 if(n!==seq.current)return
 if(d.error)return E(d.error)
 if(action==='recover'&&!d.me)return E('Check your personal recovery code.')
 if(d.me)localStorage.setItem(id,key)
 if(d.ready&&!ready.current&&d.me){
 document.title='Secret Santa Nuha Edition'
 if(enabled.current)try{new Notification('Your Secret Santa match is ready!',{body:'Come back to reveal your name.',icon:'/santa.webp'})}catch{}
 }
 ready.current=d.ready
 if(action==='settings'||action==='extend')N('Changes saved.')
 R({...d,key,offset:d.now-Date.now()})
 }catch{E('Could not connect. Allow browser storage and refresh to try again.')}
 finally{if(action!=='status'){lock.current=false;B(false)}}
}
useEffect(()=>{call();const t=setInterval(()=>{if(!ready.current)call()},5000);return()=>clearInterval(t)},[])
const submit=(action:string)=>(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();call(action,new FormData(e.currentTarget))}
return <><header><a href="/"><Gift size={32}/>Secret Santa Nuha Edition</a><button className="help" onClick={()=>H(true)}><CircleHelp/>How it works</button></header>
<main><section><h1>Hi, Merry<br/> Christmas!</h1>
{!r?<p>Opening Secret Santa…</p>:<>
<div className="summary">{r.end&&!r.ready&&<Clock r={r}/>}<b>{r.count}{r.size?' of '+r.size:''} joined</b></div>
{(r.budget||r.date)&&<div className="event">{r.budget&&<div>Gift budget · {r.budget.toLocaleString()} ETB</div>}{r.date&&<div>Gift exchange · {new Date(r.date+'T12:00:00Z').toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'})}</div>}</div>}
{!r.me?<>{!r.closed?<form onSubmit={submit('join')}>
<label>Your name<input name="name" autoComplete="given-name" required maxLength={32} placeholder="First name or nickname"/></label>
<fieldset><legend>Gender</legend><label><input type="radio" name="g" value="F" required/>Woman</label><label><input type="radio" name="g" value="M" required/>Man</label></fieldset>
<button disabled={busy}><Gift/>Join Secret Santa</button></form>:<p>Registration is closed.</p>}
<details><summary>Already joined on another device?</summary><form onSubmit={submit('recover')}><label>Personal recovery code<input name="code" required/></label><button disabled={busy}>Restore my spot</button></form></details></>:<>
<div className="welcome"><img src="/join.webp" alt="Nuhamin with a Christmas envelope"/><strong aria-live="polite">{r.ready?'Your match is ready, '+r.me+'!':"You’re in, "+r.me+"!"}</strong></div>
{r.ready?<>{r.match&&<h2>You’re gifting to {r.match}!</h2>}<button disabled={busy} onClick={()=>r.match?R({...r,match:null}):call('open')}><Gift/>{r.match?'Hide name':'Reveal my match'}</button></>:r.closed&&r.count<3?<p>At least three people are needed. The organizer can extend registration.</p>:<>
<p>Come back here to reveal your match. Use this same browser or save your recovery code.</p>
{'Notification' in window&&<button disabled={alerts} onClick={async()=>{try{if(await Notification.requestPermission()==='granted'){new Notification('Secret Santa alerts enabled');enabled.current=true;A(true);return}}catch{}N('Browser alerts unavailable. Try a calendar reminder.')}}><Bell/>{alerts?'Alerts on while this page stays open':'Notify me while this page is open'}</button>}
{r.end&&<button className="help" onClick={()=>calendar(r.end)}>Add a calendar reminder</button>}</>}
<details><summary>My personal recovery code</summary><p>Keep this private. Anyone with this code can access your spot.</p><code>{r.key}</code></details>
{r.host&&<details><summary>Organizer controls</summary>
<form onSubmit={submit('settings')}><label>Gift budget in birr<input name="budget" type="number" min=".01" step=".01" defaultValue={r.budget||''}/></label><label>Gift exchange date<input type="date" name="date" defaultValue={r.date||''}/></label><button disabled={busy}>Save details</button></form>
{!r.ready&&<>{r.end&&<form onSubmit={submit('extend')}><label>Deadline · Addis Ababa time<input name="end" type="datetime-local" required defaultValue={stamp(r.end)}/></label><button className="outline" disabled={busy}>Extend deadline</button></form>}<button disabled={busy||r.count<3} onClick={()=>{if(confirm('Close registration and reveal matches now? This cannot be undone.'))call('early')}}>Draw now</button></>}</details>}</>}
</>}
{error&&<p role="alert">{error}</p>}{note&&<p role="status">{note}</p>}</section>
<figure><img src="/santa.webp" alt="Nuhamin as Santa holding a Christmas gift"/><canvas id="scene"/></figure></main>
{[[4,28],[43,14],[92,74],[46,84],[9,90],[94,23],[51,36],[82,90]].map(([left,top],i)=><span key={i} style={{left:left+'%',top:top+'%'}}>{i%3===0?<Snowflake size={38}/>:'✦'}</span>)}
{help&&<div className="shade"><article role="dialog" aria-modal="true"><button className="close" aria-label="Close" onClick={()=>H(false)}><X/></button><img className="portrait" src="/join.webp" alt=""/><h2>Secret Santa</h2>Enter your name and gender once. When registration closes, come back here to reveal who you’re gifting to. We need at least three people. Everyone gives and receives once. Men and women draw each other whenever possible. Save your personal code if you’ll switch devices.</article></div>}</>}
