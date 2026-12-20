import react from '@vitejs/plugin-react'
import {defineConfig} from 'vite'
import {DatabaseSync} from 'node:sqlite'
import {game} from './draw'
import {mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
export default defineConfig({
 plugins:[react(),{name:'local-draw',configureServer(server){
 const folder=join(homedir(),'.nuha-santa-demo')
 mkdirSync(folder,{recursive:true,mode:0o700})
 const db=new DatabaseSync(join(folder,'demo.sqlite'))
 db.exec("CREATE TABLE IF NOT EXISTS rooms (id TEXT PRIMARY KEY, data TEXT NOT NULL)")
 const adapter={prepare(sql:string){const s=db.prepare(sql);return {bind(...args:string[]){return {
 first:()=>s.get(...args)?.data,
 run:()=>({meta:s.run(...args)})
 }}}}}
 server.middlewares.use('/draw',async(req,res)=>{
 res.setHeader('Content-Type','application/json')
 try{
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')throw Error()
 let body=''
 for await (const chunk of req){body+=chunk;if(body.length>4096)throw Error()}
 const input=JSON.parse(body)
 if(input.id!=='local-draw')throw Error()
 const initial={people:[],end:Date.now()+86400000}
 db.prepare("INSERT OR IGNORE INTO rooms VALUES (?,?)").run(input.id,JSON.stringify(initial))
 const result=await game(new Request('http://localhost/draw',{method:'POST',headers:{'Content-Type':'application/json'},body}),adapter as any)
 res.end(await result.text())
 }catch{res.statusCode=400;res.end(JSON.stringify({error:'Invalid local request.'}))}
 })
 }}]
})
