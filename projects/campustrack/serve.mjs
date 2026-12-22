import './build.mjs'
import http from 'node:http'
import fs from 'node:fs'
http.createServer((req,res)=>{
 let p=req.url.split('?')[0]
 if(!/^\/[a-z.\/]*$/.test(p)||p.includes('..'))return res.writeHead(404).end()
 if(!p.includes('.'))p=p.replace(/\/$/,'')+'/index.html'
 fs.readFile('dist'+p,(err,data)=>err?res.writeHead(404).end():res.writeHead(200,{'Content-Type':({'js':'text/javascript',css:'text/css',svg:'image/svg+xml',html:'text/html',xml:'application/xml'})[p.split('.').pop()]||'text/plain'}).end(data))
}).listen(4173,'127.0.0.1')
