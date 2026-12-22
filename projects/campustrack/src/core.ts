export type Grade={letter:string,point:number,min:string}
export type Course={name:string,code:string,credits:number,grade:string,status:string}
export type EventItem={name:string,course:string,date:string,time:string,place:string,notes:string,difficulty:number,ready:number,topics:string,kind:string,done:boolean,id:string}
export type Task={id:string,date:string,title:string,minutes:number,done:boolean,key:string}
export const scale:Grade[]='A+ A A- B+ B B- C+ C C- D F'.split(' ').map((letter,i)=>({letter,point:[4,4,3.75,3.5,3,2.75,2.5,2,1.75,1,0][i],min:''}))
export const universities=['Mekelle University','Addis Ababa University','Addis Ababa Science and Technology University','Adama Science and Technology University','Bahir Dar University','Hawassa University','Jimma University','Other / Custom university']
export const fresh=()=>({version:1,started:false,name:'',department:'',year:'',uni:universities[0],custom:'',scale:structuredClone(scale),prior:0,hours:0,target:3.6,
 terms:[] as {title:string,scale:Grade[],courses:Course[]}[],events:[] as EventItem[],tasks:[] as Task[],days:[1,2,3,4,5,6],minutes:120,length:50,alerts:[7,3,1,0],dark:false,plan:[] as {name:string,credits:number,high:boolean}[],warning:''})
export type State=ReturnType<typeof fresh>
export const fmt=(n:number|null)=>n==null?'—':n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
export function totals(s:State,predict=false){
 let credits=s.hours,points=credits*s.prior
 const rows=s.terms.map(t=>{
 let c=0,p=0
 for(const x of t.courses){
 const g=t.scale.find(g=>g.letter===x.grade)
 if(g&&(x.status==='Completed'||predict&&x.status==='Predicted')){c+=x.credits;p+=x.credits*g.point}
 }
 credits+=c;points+=p
 return {semester:c?p/c:null,cumulative:credits?points/credits:null,credits:c}
 })
 return {credits,points,rows,gpa:credits?points/credits:null}
}
export function goal(current:number,h:number,target:number,next:number,max:number){
 if(next<=0)throw Error('Enter planned credits above zero.')
 const ceiling=(current*h+max*next)/(h+next)
 return {required:(target*(h+next)-current*h)/next,ceiling,possible:target<=ceiling+1e-12}
}
export function scenarios(plan:State['plan'],grades:Grade[],required:number){
 const options=Array.from(new Map(grades.map(g=>[g.point,g])).values()).sort((a,b)=>b.point-a.point)
 const need=required*plan.reduce((n,x)=>n+x.credits,0)
 const result:{title:string,combo:Grade[]}[]=[]
 for(const title of ['Balanced','Priority courses','Minimum sufficient']){
 let states=new Map<number,{combo:Grade[],cost:number}>([[0,{combo:[],cost:0}]])
 for(const course of plan){
 const next=new Map<number,{combo:Grade[],cost:number}>()
 for(const [sum,v] of states)for(const g of options){
 const score=+(sum+course.credits*g.point).toFixed(7)
 const cost=v.cost+(title==='Priority courses'&&course.high?-10000*g.point:(g.point-required)**2)
 if(!next.has(score)||next.get(score)!.cost>cost)next.set(score,{combo:[...v.combo,g],cost})
 }
 // Retain high scores as well as near-target states for unusually large scales.
 states=next.size<=2000?next:new Map([...next].sort(([a],[b])=>b-a).filter((_,i)=>i%Math.ceil(next.size/2000)===0))
 }
 const best=[...states].filter(([k,v])=>k+1e-9>=need&&v.combo.reduce((s,g,i)=>s+g.point*plan[i].credits,0)+1e-10>=need).sort(([a,x],[b,y])=>title==='Minimum sufficient'?a-b:x.cost-y.cost||a-b)[0]
 if(best)result.push({title,combo:best[1].combo})
 }
 return result
}
export const today=(now=Date.now())=>new Date(now+10800000).toISOString().slice(0,10)
export const offset=(d:string,n:number)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10)
export const distance=(a:string,b:string)=>(Date.parse(b)-Date.parse(a))/86400000
export function urgency(e:EventItem,day=today(),now=Date.now()){
 const n=distance(day,e.date)
 return e.done?['gray','Completed']:n<0||(!n&&e.time&&Date.parse(e.date+'T'+e.time+'+03:00')<now)?['gray','Past due']:n===0?['red','Today']:n===1?['red','Tomorrow']:[n<=3?'orange':n<=7?'yellow':'green',n+' days left']
}
export function schedule(s:State,start=today()){
 const tasks=s.tasks.filter(t=>t.done)
 const exams=s.events.filter(e=>!e.done&&e.kind==='Exam'&&e.date>=start).map(e=>{
 const topics=e.topics.split(',').map(x=>x.trim()).filter(Boolean)
 if(!topics.length&&e.ready<100)topics.push('Core material')
 const queue=topics.concat('Final review').map((title,i)=>({title,key:i+':'+title})).filter(x=>!tasks.some(t=>t.id===e.id&&t.key===x.key))
 return {e,queue}
 })
 if(s.days.length&&s.minutes>=Math.min(s.length,15))for(let d=start;exams.some(x=>x.queue.length&&x.e.date>d);d=offset(d,1)){
 if(!s.days.includes(new Date(d).getUTCDay()))continue
 let left=s.minutes-tasks.filter(t=>t.date===d).reduce((v,t)=>v+t.minutes+10,0)
 while(left>=Math.min(s.length,15)){
 const priority=({e,queue}:typeof exams[number])=>e.difficulty*(2-e.ready/100)*queue.length/distance(d,e.date)
 const item=exams.filter(x=>x.queue.length&&x.e.date>d).sort((x,y)=>priority(y)-priority(x))[0]
 if(!item)break
 const x=item.queue.shift()!,minutes=Math.min(left,s.length)
 tasks.push({...x,id:item.e.id,date:d,done:false,minutes})
 left-=minutes+10
 }
 }
 const missing=exams.reduce((n,x)=>n+x.queue.length,0)
 return {tasks,warning:missing?missing+' sessions could not fit before exams. Add time or study days.':''}
}
