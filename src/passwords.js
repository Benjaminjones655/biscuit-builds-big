import { CONTENT, PROJECTS, GOODS, total, award, provision } from './content.js'
import { newSave,startStep } from './game.js'
function site(c) {
  const s=startStep(c)
  s.scene='site'
  Object.assign(s.stock,provision(c))
  s.spent=total(c.sells.map(k=>s.stock[k]*GOODS[k].price/GOODS[k].pack))
  s.coins-=s.spent
  return s
}
const parking=CONTENT.find(c=>c.id==='parking')
const done=(plot=PROJECTS[0])=>{
  const s=site(plot.steps.at(-1))
  return {...s,scene:'reveal',bank:s.coins,coins:s.coins+award(s),built:plot.steps.at(-1).parts.map((_,i)=>i)}
}
export const PASSWORDS={
  start:newSave,
  ...Object.fromEntries(PROJECTS.slice(1).map(p=>[p.id,()=>({...startStep(p.steps[0]),scene:'story'})])),
  ...Object.fromEntries(CONTENT.map(c=>[c.id,()=>site(c)])),
  shop:()=>({...startStep(parking),scene:'shop'}),
  crane:()=>({...site(parking),hook:'steel',x:10,built:[0,3,4,5],last:'steel'}),
  ...Object.fromEntries(PROJECTS.slice(1).map(p=>[p.id+'-opening',()=>({...done(p),scene:'ribbon'})])),
  ribbon:()=>({...done(),scene:'ribbon'}),done:()=>done()
}
