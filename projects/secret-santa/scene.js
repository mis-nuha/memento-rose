import * as T from 'three'
function start(){
const canvas=document.querySelector('#scene')
if(!canvas)return requestAnimationFrame(start)
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.setSize(1080,1080,false)
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,10)
cam.position.z=4
new T.TextureLoader().load('/santa.webp',map=>{
map.colorSpace=T.SRGBColorSpace
const geo=new T.PlaneGeometry(1.96,1.96,60,60),pos=geo.attributes.position
for(let i=0;i<pos.count;i++)pos.setZ(i,.21*(1-pos.getX(i)**2-pos.getY(i)**2))
const avatar=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true}))
scene.add(avatar)
let angle=0
window.addEventListener('pointermove',e=>angle=.24*(e.clientX/innerWidth-.5))
const balls=Array.from({length:35},()=>{let m=new T.Mesh(new T.SphereGeometry(.004+Math.random()*.011),new T.MeshBasicMaterial({color:0xffffff}));m.position.set(Math.random()*2-1,Math.random()*2-1,.4);scene.add(m);return m})
renderer.setAnimationLoop(t=>{
avatar.rotation.y+=(angle-avatar.rotation.y)*.05
avatar.position.y=Math.sin(t*.0015)*.016
balls.forEach((m,i)=>{m.position.y-=.001+i*.00005;if(m.position.y< -1)m.position.y=1})
renderer.render(scene,cam)
canvas.previousElementSibling.style.visibility='hidden'
})
})
}
start()
