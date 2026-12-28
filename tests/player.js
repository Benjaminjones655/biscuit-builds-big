import { current, choices, need, remaining, GOODS, loads, match, landing, stageIndex, assembly, bounds } from '../src/content.js'
const move=(x,to)=>x===to?'a':x<to?'right':'left'
export function next({screen,paused,ended,save:s,play:g}){
  if(screen==='title')return 'a'
  if(paused)return 'b'
  if(ended||g.pouring||g.finish||g.drop||g.motion||g.swing)return null
  const c=current(s)
  if(s.scene==='overview')return move(g.cursor,stageIndex(s))
  if(s.scene==='town'||s.scene==='story'||s.scene==='plan'||s.scene==='payday'||s.scene==='ribbon')return 'a'
  if(s.scene==='shop'){
    const extra=c.sells.find(k=>need(s,k)<=-GOODS[k].pack&&remaining(s,k)>=GOODS[k].pack)
    const item=c.sells.find(k=>need(s,k)>0)
    if(g.tab>=0){
      const target=extra||!item?2:0
      if(g.tab!==target)return g.tab<target?'right':'left'
      return extra?'down':'a'
    }
    if(extra)return !g.cart?'right':c.sells[g.refund]===extra?'a':'down'
    if(!item)return 'right'
    return g.cart?'left':c.sells[g.cursor]===item?'a':g.cursor<c.sells.indexOf(item)?'down':'up'
  }
  if(!assembly(s)){
    if(!loads(s))return 'a'
    const i=s.work.findIndex((n,j)=>n<c.target[j])
    return i<0?null:move(s.x,i)
  }
  // Reuse the same load on adjacent slots. Sweep across the frame instead of
  // taking the trolley back to the far corner between every pair of girders.
  const priority=(p)=>{
    const from=s.hook===p.kind||s.last===p.kind?s.x:bounds(s)[0]
    return (p.kind===(s.hook||s.last)?0:100)+Math.abs(from-p.x)+Math.abs(s.y-p.y)*(s.id==='finish'?1:0)
  }
  let i=-1
  for(const [j,p] of c.parts.entries()){
    if(s.built.includes(j)||i>=0&&priority(c.parts[i])<=priority(p))continue
    const attempt={...s,hook:p.kind,x:p.x,y:p.y,turn:p.turn}
    if(match(attempt,landing(attempt))===j)i=j
  }
  if(i<0) return null
  const {kind,x,y,turn}=c.parts[i]
  if(s.scene==='yard')return move(g.cursor,choices(s).indexOf(remaining(s,kind)?kind:'cart'))
  if(!s.hook&&s.last===kind&&remaining(s,kind)>0)return 'a'
  if(s.hook!==kind||!remaining(s,kind))return !s.hook&&s.id!=='finish'?'down':'left'
  if(s.turn!==turn)return 'up'
  if(s.id==='finish'&&s.y!==y)return s.y<y?'up':'down'
  return move(s.x,x)
}
