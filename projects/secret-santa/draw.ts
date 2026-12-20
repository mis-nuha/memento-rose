function mix(a:number[]){
 let b:number[]
 b=a.slice()
 for(let i=b.length;i>1;i--){
 let x;do{x=crypto.getRandomValues(new Uint32Array(1))[0]}while(x>=4294967296-4294967296%i)
 let j=x%i;[b[i-1],b[j]]=[b[j],b[i-1]]
 }
 return b
}
export async function game(req:Request,db:D1Database){
 const fail=(error:string)=>Response.json({error})
 if(req.method!=='POST'||req.headers.get('content-type')!=='application/json')return fail('Invalid request')
 const {action,id,key,name,size,g,end,budget,date}=await req.json() as any
 if(!/^[a-f0-9-]{36}$/.test(key))return fail('Check your personal code.')
 const n=String(name||'').trim().normalize()
 if(action==='join'){
 if(g!=="M"&&g!=="F")return fail("Choose your gender.")
 if(!n||n.length>32)return fail('Enter a name up to 32 characters.')
 }
 if(action==='create')return fail("Registration is on the homepage.")
 const settings=action==='settings'
 if(settings){
 if(budget!=null&&(!Number.isFinite(budget)||budget<=0))return fail("Enter a positive budget.")
 if(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date))return fail("Check the date.")
 }
 for(let i=0;i<6;i++){
 const data=await db.prepare('SELECT data FROM rooms WHERE id=?').bind(id).first<string>('data')
 if(!data)return fail('Invitation not found.')
 const r=JSON.parse(data),p=r.people,k=p.findIndex((v:any)=>v.key===key)
 const now=Date.now(),expired=r.end&&now>=r.end
 const ready=!!r.matches||!!(expired&&r.sealed)
 const closed=!!(ready||expired||p.length>=100)
 const joining=k<0&&action==='join'
 if(joining){
 if(closed)return fail('Registration is closed.')
 if(p.some((v:any)=>v.n.toLowerCase()===n.toLowerCase()))return fail('Name taken. Add an initial.')
 p.push({key,n,g})
 if(r.end&&p.length>=3)r.sealed=draw(p)
 if(p.length===r.size)r.matches=draw(p)
 }
 if(action==='extend'||action==='early'){
 if(k!==0)return fail("Only the organizer can do that.")
 if(ready)return fail("The draw is already complete.")
 if(action==='extend'){
 if(!r.end||!Number.isSafeInteger(end)||end<=Math.max(now,r.end)||end>8640000000000000)return fail("Choose a later deadline.")
 if(r.date&&end>Date.parse(r.date+'T23:59:59+03:00'))return fail("The deadline must be before the exchange day ends.")
 r.end=end
 }else{
 if(p.length<3)return fail("At least three people need to join.")
 r.matches=r.sealed||draw(p)
 }
 }
 if(settings){
 if(k!==0)return fail("Only the organizer can do that.")
 if(date&&!(Date.parse(date+'T23:59:59+03:00')>=(ready?now:r.end||now)))return fail("Choose an exchange date on or after the draw.")
 r.date=date||null;r.budget=budget||null
 }
 if(settings||joining||action==='extend'||action==='early'){
 const res=await db.prepare('UPDATE rooms SET data=? WHERE id=? AND data=?').bind(JSON.stringify(r),id,data).run()
 if(!res.meta.changes)continue
 if(joining)return Response.json({joined:true})
 }
 return Response.json({now,end:r.end,budget:r.budget,date:r.date,host:k===0,closed:closed||!!r.matches,size:r.size,count:p.length,me:p[k]?.n,ready:ready||!!r.matches,match:action==='open'&&ready&&k>=0?(r.matches||r.sealed)[k]:undefined})
 }
 return fail('Please try joining again.')
}
export function draw(p:{n:string,g:string}[]){
 const ids=p.map((_,i)=>i)
 let a=ids.filter(i=>p[i].g==="M"),b=ids.filter(i=>p[i].g==="F")
 if(a.length<b.length)[a,b]=[b,a]
 const senders=[...b,...mix(a)]
 let targets:number[]
 do{targets=[...mix(a),...mix(b)]}while(targets.some((v,i)=>senders[i]===v))
 const result:string[]=[]
 senders.forEach((v,i)=>result[v]=p[targets[i]].n)
 return result
}
