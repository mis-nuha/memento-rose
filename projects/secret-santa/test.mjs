import {test} from 'node:test'
import assert from 'node:assert/strict'
import {draw} from './draw.ts'
test('Every gender split from 3 to 100 participants',()=>{
 for(let size=3;size<=100;size++)for(let men=0;men<=size;men++){
 const people=Array.from({length:size},(_,i)=>({n:String(i),g:i<men?'M':'F'}))
 const matches=draw(people)
 assert.equal(new Set(matches).size,size)
 assert.ok(matches.every((name,i)=>name!==people[i].n))
 assert.equal(matches.filter((name,i)=>people[i].g===people[name].g).length,Math.abs(size-2*men))
 }
})
