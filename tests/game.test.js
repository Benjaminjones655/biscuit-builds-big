import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {create} from '../kit/main.js'
import {memoryStore} from '../kit/save.js'
import {tap,drive} from '../kit/tests/stub.js'
import {CONTENT, PROJECTS, assembly, nextStep, GOODS, current, landing, match, loads, total, blueprint, basement, skeleton, facade, slab, dirt, GRADE, WIDTH, UNIT, LOAD, complete, remaining, ROOF, dimensions, provision} from '../src/content.js'
import {startStep,repair,newSave} from '../src/game.js'
import {PASSWORDS} from '../src/passwords.js'
import {next} from './player.js'

function play(word,store=memoryStore()){
  const g=create({frames:null,saves:store,seed:11})
  g.start()
  if(word)g.jump(word)
  else tap(g,'a')
  g.tick(40);return g
}
function keys(g,...buttons){
  for(const b of buttons){
    tap(g,b)
    const m=g.state.play.motion
    if(m)g.tick(m.duration-m.elapsed+25)
    if(g.state.play.swing)g.tick(420)
  }
}
function hold(g,b,ms){g.press(b);g.tick(ms);g.release(b);g.tick(20)}

test('the entire tower can be completed on the advertised orders without a return trip',()=>{
  const g=play(),done=new Set(),visits=[]
  let prev
  drive(g,next,{each:({save:s})=>{
    if(s.scene==='shop'&&prev!=='shop')visits.push(s.id)
    prev=s.scene
    if(s.scene==='payday'){
      assert.ok(complete(s));done.add(s.id)
      const c=current(s)
      for(const k of c.sells){
        const surplus=remaining(s,k)
        assert.ok(surplus>=0&&surplus<GOODS[k].pack)
        if(k==='steel')assert.equal(surplus,4)
        else assert.equal(surplus,0)
      }
    }
  }})
  assert.deepEqual([...done],PROJECTS[0].steps.map(c=>c.id))
  assert.deepEqual(visits,[...done])
  assert.equal(g.state.save.scene,'reveal')
  assert.equal(g.state.save.coins,28)
  assert.equal(g.state.save.spent,122)
  assert.ok(!g.audio.log.some(e=>['one','two','three','four','five','six','ten'].includes(e.name)))
})

test('only the current numbered stage opens and the illustrated order persists',()=>{
  const g=play()
  keys(g,'a')
  assert.ok(g.audio.log.some(e=>e.name==='quack'))
  keys(g,'a','a','a','right','a')
  assert.equal(g.state.save.scene,'overview')
  keys(g,'left','a')
  g.tick(10000)
  assert.equal(g.state.save.scene,'plan')
  keys(g,'b','a','a')
  assert.equal(g.state.save.scene,'shop')
  keys(g,'a','down','down','a','right','b','b')
  assert.equal(g.state.play.cart,true)
  assert.equal(g.state.save.coins,6)
  keys(g,'right','a','b')
  assert.equal(g.state.save.back,'site')
  keys(g,'b')
  assert.equal(g.state.save.scene,'site')
})

test('the shopping cart refunds an unused pack, with a separate departure control',()=>{
  const g=play('shop')
  keys(g,'a','right','b','b')
  assert.equal(g.state.play.refund,0)
  keys(g,'a')
  assert.equal(g.state.save.stock.steel,0)
  assert.equal(g.state.save.coins,25)
  assert.equal(g.state.play.cart,false)
  keys(g,'right','a')
  assert.equal(g.state.save.scene,'shop')
  keys(g,'right','a','a','right','right','a')
  assert.equal(g.state.save.scene,'site')
})

test('each plan is exactly the result of finishing its step and the starting point for the next',()=>{
  const list=({old,fresh})=>[...old,...fresh]
  for(const [i,c] of CONTENT.entries()){
    const start=PASSWORDS[c.id]()
    const built=!assembly(c)?[]:c.parts.map((_,i)=>i)
    const work=!assembly(c)?c.target:start.work
    assert.deepEqual(blueprint(c.id,'before',start),blueprint(c.id,'before'))
    const end=blueprint(c.id,'after')
    assert.deepEqual(blueprint(c.id,'before',{...start,built,work}),end)
    const next=nextStep(c)
    if(next)assert.deepEqual(list(end),list(blueprint(next.id,'before')))
    for(const [k,n] of Object.entries(c.order)){
      if(assembly(c))assert.equal(n,c.parts.filter(p=>p.kind===k).length)
      else if(['tipper','cement','paver'].includes(k))assert.equal(n*LOAD,c.parts.length)
      const stock=provision(c)[k]
      assert.ok(stock>=n&&stock-n<GOODS[k].pack)
      assert.equal(stock%GOODS[k].pack,0)
    }
  }
  assert.deepEqual(CONTENT[0].order,{dozer:1,tipper:1})
  assert.deepEqual(CONTENT[1].order,{excavator:1,tipper:4})
  assert.deepEqual(CONTENT[2].target,[4,1,1,1,1,4])
})

test('the foundation and two decks fill the entire excavated rectangle with no overlap',()=>{
  assert.equal(dirt.length,24);assert.equal(slab.length,12)
  const cells=new Set()
  for(const p of [...slab,...basement]){
    for(let x=p.x;x<p.x+p.w;x++)for(let y=p.y;y<p.y+p.h;y++){
      assert.ok(x>=0&&y>=0&&x<WIDTH&&y<GRADE)
      assert.ok(!cells.has(x+','+y));cells.add(x+','+y)
    }
  }
  assert.equal(cells.size,WIDTH*GRADE)
  for(const y of [4,10]){
    const row=basement.filter(p=>p.y===y).sort((a,b)=>a.x-b.x)
    assert.deepEqual(row.map(p=>p.x),[4,6,10,12,14,18])
    assert.deepEqual(row.map(p=>p.w),[2,4,2,2,4,2])
  }
  for(let y=GRADE;y<ROOF;y+=6){
    assert.deepEqual(skeleton.filter(p=>p.y===y&&p.kind==='cross').map(p=>p.x),[8])
    assert.deepEqual(skeleton.filter(p=>p.y===y+4).map(p=>p.x),[0,4,8,12,16,20])
  }
  for(let y=GRADE;y<ROOF;y++)for(let x=0;x<WIDTH;x++){
    assert.equal(facade.filter(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h).length,1)
  }
  assert.deepEqual(dimensions('door'),dimensions('glass').map(n=>2*n))
  assert.equal(dimensions('balcony')[0],dimensions('glass')[0]*2)
  assert.equal(facade.at(-1).kind,'crown')
  assert.equal(facade.at(-1).y,ROOF)
})

test('turn and travel finish before a queued scoop, ground changes on contact',()=>{
  const g=play('dig')
  tap(g,'right');tap(g,'a')
  assert.equal(g.state.save.x,0)
  assert.equal(g.state.play.motion.kind,'drive')
  g.tick(370)
  assert.equal(g.state.save.x,1)
  assert.equal(total(g.state.save.work),0)
  g.tick(330)
  assert.deepEqual(g.state.save.work,[0,1,0,0,0,0])
  g.tick(600);tap(g,'left')
  assert.ok(g.state.play.motion.turn>0)
  g.tick(570)
  assert.equal(g.state.save.dir,-1)
  assert.equal(g.state.save.x,0)
})

test('bedrock rejects a fifth scoop, one truck hauls six and the rental cannot be refunded after use',()=>{
  const s=PASSWORDS.dig()
  s.stock.tipper=1;s.coins=6
  const g=play(null,memoryStore({save:s}))
  hold(g,'a',1800);assert.equal(total(g.state.save.work),1)
  keys(g,'a','a','a','a');assert.equal(total(g.state.save.work),4)
  keys(g,'right','a','a','a')
  assert.equal(g.state.save.scene,'shop')
  assert.equal(loads(g.state.save),0);assert.equal(remaining(g.state.save,'tipper'),0)
  drive(g,next)
})

test('partial concrete pours carry over a reload and consume the same mixer',()=>{
  const s=PASSWORDS.pour();s.stock.cement=1;s.coins=8
  const store=memoryStore({save:s})
  let g=play(null,store);hold(g,'a',350)
  g=play(null,store)
  assert.ok(Math.abs(g.state.save.partial[0]-350)<1)
  keys(g,'right');hold(g,'a',2000)
  assert.equal(g.state.save.work[1],1)
  for(let i=0;i<4;i++){keys(g,'right');hold(g,'a',750)}
  hold(g,'a',750)
  assert.equal(loads(g.state.save),0)
  keys(g,'a');assert.equal(g.state.save.scene,'shop')
  drive(g,next)
})

test('unrotated column bounces, rotated beam seats, is saved and leaves a single basement job',()=>{
  const store=memoryStore(),g=play('crane',store)
  const before=g.state.save
  tap(g,'a');g.tick(370);assert.ok(g.state.play.drop.returning)
  g.tick(330);assert.deepEqual(g.state.save,before)
  keys(g,'up','a');g.tick(400)
  assert.equal(g.state.save.built.length,5)
  const resume=play(null,store)
  assert.deepEqual(resume.state.save,g.state.save)
  drive(resume,next)
})

test('the crane swings to stock, can cancel or swap, and cart returns to shop',()=>{
  const g=play('parking')
  tap(g,'left')
  assert.equal(g.state.save.scene,'site');assert.ok(g.state.play.swing)
  g.tick(500);assert.equal(g.state.save.scene,'yard')
  keys(g,'right','a','left','b')
  assert.equal(g.state.save.hook,'bay')
  keys(g,'left','right','a');assert.equal(g.state.save.scene,'shop')
  assert.equal(g.state.save.stock.bay,4)
  drive(g,next)
})

test('every reachable crane arrangement has a legal next piece',t=>{
  for(const c of CONTENT.filter(c=>c.machine==='crane')){
    const s=startStep(c),seen=new Set(),forced=[]
    function visit(built){
      const key=built.join(',')
      if(seen.has(key))return
      seen.add(key)
      if(built.length===c.parts.length)return
      const moves=new Set()
      for(const [j,p] of c.parts.entries()){
        if(built.includes(j))continue
        const a={...s,built,hook:p.kind,x:p.x,turn:p.turn}
        if(match(a,landing(a))===j)moves.add(j)
      }
      assert.ok(moves.size,'stuck after '+key)
      if(moves.size===1)forced.push(key)
      for(const j of moves)visit([...built,j].sort((a,b)=>a-b))
    }
    visit([])
    t.diagnostic(c.id+' reachable states '+seen.size+', forced '+forced.length)
  }
})

test('the crane travels through a half-block and a misplaced car returns intact',()=>{
  const g=play('parking')
  keys(g,'left','right','a')
  g.tick(360)
  const x=g.state.play.car.x
  g.press('right');g.tick(50);g.release('right')
  assert.equal(g.state.save.x,6)
  assert.ok(g.state.play.car.x>x&&g.state.play.car.x<x+2)
  g.tick(130)
  assert.equal(g.state.play.car.x,x+2)
  keys(g,'right','a')
  assert.equal(g.state.save.x,8)
  g.tick(795)
  assert.equal(g.state.save.built.length,0)
  assert.equal(g.state.save.hook,'bay')
  keys(g,'left','a');g.tick(400)
  assert.deepEqual(g.state.save.built,[4])
  keys(g,'left')
  assert.equal(g.state.save.x,4)
  assert.equal(g.state.save.scene,'site')
})

test('five-beam packs and early window purchases survive stage changes and reloads',()=>{
  const store=memoryStore({save:{...PASSWORDS.shop(),bank:6,coins:31}}),g=play(null,store)
  keys(g,'a')
  assert.equal(g.state.save.stock.steel,5)
  assert.equal(g.state.save.coins,26)
  keys(g,'a','a','a','down','a','a','right','right','a')
  const until=(game,id,scene)=>{
    for(let i=0;i<3000;i++){
      const s=game.state.save
      if(s.id===id&&s.scene===scene)return
      const button=next(game.state)
      if(button)tap(game,button);else game.tick(67)
    }
    assert.fail('Did not reach '+id+' '+scene)
  }
  until(g,'structure','shop')
  assert.equal(g.state.save.stock.steel,4)
  keys(g,'a','a','a','a','a','a','a','a','down','down','a','a','down','a','a','right','right','a')
  assert.equal(g.state.save.stock.glass,2)
  until(g,'finish','shop')
  const again=play(null,store)
  assert.equal(again.state.save.stock.glass,2)
  assert.equal(again.state.save.stock.steel,4)
  drive(again,next)
  assert.equal(again.state.save.spent,24+44+36)
  assert.equal(again.state.save.stock.glass,12)
})

test('the roof is placed last, then A cuts the ribbon and reveals the completed tower',()=>{
  const s=PASSWORDS.finish(),last=facade.length-1
  Object.assign(s,{x:4,y:ROOF,hook:'crown'})
  assert.equal(match(s,landing(s)),-1)
  s.built=facade.slice(0,last).map((_,i)=>i)
  const store=memoryStore({save:s}),g=play(null,store)
  keys(g,'a');g.tick(1800)
  assert.equal(g.state.save.scene,'payday')
  g.tick(2500);keys(g,'a')
  assert.equal(g.state.save.scene,'ribbon')
  const ceremony=play(null,store)
  assert.equal(ceremony.state.ended,false)
  keys(ceremony,'a')
  assert.equal(ceremony.state.save.scene,'reveal')
  assert.ok(ceremony.state.ended)
  ceremony.tick(4000)
  assert.ok(ceremony.audio.log.some(e=>e.name==='burst'))
  tap(ceremony,'a')
  assert.equal(ceremony.state.screen,'title')
})

test('all six plots open, complete their own orders and mark the right plot',()=>{
  for(const [i,p] of PROJECTS.entries()){
    const g=play()
    assert.equal(g.state.save.scene,'town')
    keys(g,...Array(i).fill('right'),'a')
    assert.equal(g.state.save.id,p.steps[0].id)
    const orders=new Set()
    drive(g,next,{each:({save:s})=>{
      assert.equal(current(s).plot,i)
      if(s.scene==='payday')orders.add(s.id)
    }})
    assert.deepEqual([...orders],p.steps.map(c=>c.id))
    assert.equal(g.state.save.scene,'reveal')
    g.tick(1800);tap(g,'a');tap(g,'a')
    assert.equal(g.state.save.scene,'town')
    assert.deepEqual(g.state.save.completed,[i])
    assert.equal(g.state.play.cursor,i===0?1:0)
  }
})

test('switching projects preserves a loaded hook and a separate active order across a restart',()=>{
  const store=memoryStore(),g=play('crane',store)
  const snapshot=structuredClone(g.state.save)
  keys(g,'b','left','right','a','a','a','a','a','a','a')
  assert.equal(g.state.save.id,'airfield')
  assert.equal(g.state.save.stock.dozer,1)
  keys(g,'b','left')
  const h=play(null,store)
  keys(h,'left','a')
  for(const k of ['x','hook','built','coins','stock','scene'])assert.deepEqual(h.state.save[k],snapshot[k])
  keys(h,'b','left','right','a')
  assert.equal(h.state.save.scene,'shop')
  assert.equal(h.state.save.stock.dozer,1)
})

test('unused beams from an opened pack can be sold at their unit price',()=>{
  const g=play('crane')
  // Two installed columns. Sell three full packs and the three loose beams.
  keys(g,'left','left','left','left','right','right','a')
  assert.equal(g.state.save.scene,'shop')
  const before=g.state.save.coins
  keys(g,'right','a','a','a')
  assert.equal(remaining(g.state.save,'steel'),3)
  keys(g,'a')
  assert.equal(remaining(g.state.save,'steel'),0)
  assert.equal(g.state.save.stock.steel,2)
  assert.equal(g.state.save.coins,before+18)
  assert.equal(g.state.play.refund,1)
  drive(g,next)
})

test('payday can sell all spare goods once without undoing any work',()=>{
  const g=play('parking')
  for(let i=0;i<900&&g.state.save.scene!=='payday';i++){
    const b=next(g.state);if(b)tap(g,b);else g.tick(68)
  }
  const s=g.state.save
  assert.equal(s.scene,'payday')
  const coins=s.coins
  keys(g,'b','b')
  assert.equal(g.state.save.coins,coins+4)
  assert.ok(complete(g.state.save))
  keys(g,'a')
  assert.equal(g.state.save.id,'structure')
  assert.equal(g.state.save.stock.steel,0)
  assert.equal(g.state.save.coins,coins+4)
  drive(g,next)
})


test('every civil machine can leave during a job and return from the tabs without losing work',()=>{
  for(const c of CONTENT.filter(c=>!assembly(c))){
    const g=play(c.id)
    while(!c.target[g.state.save.x])keys(g,'right')
    if(c.machine==='cement')hold(g,'a',280)
    else keys(g,'a')
    const {work,partial,stock,x}=structuredClone(g.state.save)
    keys(g,'down')
    assert.equal(g.state.save.scene,'shop',c.id)
    keys(g,'up','right','a')
    assert.equal(g.state.save.scene,'plan')
    keys(g,'right')
    assert.equal(g.state.play.tab,2)
    keys(g,'a')
    const s=g.state.save
    assert.equal(s.scene,'site')
    assert.equal(s.x,x)
    assert.deepEqual(s.work,work)
    assert.deepEqual(s.partial,partial)
    assert.deepEqual(s.stock,stock)
  }
})

test('compaction replaces only the strip under the roller and retains the rest of the loose bed',()=>{
  const g=play('runway')
  keys(g,'right','a')
  const {old,fresh}=blueprint('runway','before',g.state.save)
  assert.equal(old.length,5)
  assert.ok(old.every(p=>p.kind==='asphalt'&&p.x!==4))
  assert.deepEqual(fresh.map(p=>p.x),[4])
  assert.equal(fresh[0].kind,'runStrip')
})

test('new steel frames need real column rotations before cladding can cover them',()=>{
  const frames=CONTENT.filter(c=>c.frame)
  assert.equal(frames.length,4)
  for(const c of frames){
    const s=PASSWORDS[c.id]()
    assert.ok(c.parts.some(p=>p.turn===1)&&c.parts.some(p=>p.turn===0))
    const col=c.parts[0]
    const a={...s,hook:'steel',x:col.x}
    assert.equal(match(a,landing(a)),-1)
    a.turn=1
    assert.equal(match(a,landing(a)),0)
    assert.ok(nextStep(c).old.includes(col))
    assert.equal(nextStep(c).cover,true)
  }
})

test('opening scenes run long enough to play each event and return to the title',()=>{
  for(const p of PROJECTS.slice(1)){
    const g=play(p.id+'-opening')
    keys(g,'a')
    assert.equal(g.state.save.id,p.steps.at(-1).id)
    g.tick(15100)
    assert.equal(g.state.save.scene,'reveal')
    assert.ok(g.audio.log.some(e=>e.name==='cheer'))
    tap(g,'a')
    assert.equal(g.state.screen,'title')
  }
})

test('saves from before version seven start over with a fresh town',()=>{
  for(let v=1;v<7;v++){
    const raw=JSON.parse(readFileSync(new URL('./saves/v'+v+'.json',import.meta.url),'utf8'))
    assert.deepEqual(repair(raw),newSave())
  }
  const old={...PASSWORDS.roadway(),v:6,built:[0]}
  const parked={...PASSWORDS.start(),v:6,completed:[0,2],jobs:{4:old}}
  for(const save of [old,parked]){
    const store=memoryStore({save}),g=play(null,store)
    assert.deepEqual(g.state.save,newSave())
    keys(g,'down','right','a')
    assert.equal(g.state.save.id,'piers')
    drive(g,next)
  }
  const kept={...PASSWORDS.roadway(),built:[0]}
  assert.deepEqual(play(null,memoryStore({save:kept})).state.save,kept)
})

test('Right selects the matching cart row and A removes items without touching another purchase',()=>{
  const g=play('shop')
  keys(g,'a','down','a','right')
  assert.equal(g.state.play.refund,1)
  assert.equal(g.state.play.tab,-1)
  keys(g,'b','b','a')
  assert.equal(g.state.save.stock.bay,0)
  assert.equal(g.state.save.stock.steel,5)
  assert.equal(g.state.save.coins,20)
  assert.equal(g.state.play.refund,0)
  keys(g,'a')
  assert.equal(g.state.save.coins,25)
  assert.equal(g.state.play.cart,false)
  assert.equal(g.state.play.cursor,1)
})

test('a child can build the whole left stadium frame before starting the right',()=>{
  const g=play('terraces')
  // Choose steel and set the first pair of posts at the two edges.
  keys(g,'down','a')
  function place(...buttons){
    const count=g.state.save.built.length
    keys(g,...buttons,'a')
    g.tick(1000)
    assert.equal(g.state.save.built.length,count+1)
    assert.ok(g.state.save.built.every(i=>current(g.state.save).parts[i].x<8))
  }
  for(let level=0;level<2;level++){
    place('up')
    place('a','up','right','right','right')
    place('a','left')
    place('a','left','left')
    if(!level)keys(g,'a')
  }
  assert.equal(g.state.save.built.length,8)
  drive(g,next)
})

test('independent stacks are legal but an overhanging girder cannot trap a missing support',()=>{
  for(const id of ['parking','structure','hangar','terraces','light-frame']){
    const s=PASSWORDS[id](),c=current(s)
    const col=c.parts.find(p=>p.turn===1)
    const line=c.parts.filter(p=>p.x===col.x)
    for(const part of line){
      const a={...s,hook:part.kind,x:part.x,turn:part.turn}
      const i=match(a,landing(a))
      if(id==='parking'&&part.kind==='steel'&&!part.turn&&s.built.length===1){
        // The first beam also spans half of a parking bay.
        assert.equal(i,-1)
        const bay=c.parts.find(p=>p.kind==='bay')
        const b={...s,hook:'bay',x:bay.x}
        assert.equal(match(b,landing(b)),c.parts.indexOf(bay))
        s.built.push(c.parts.indexOf(bay))
      }else if(id==='parking'&&part.y>8)break
      assert.equal(match(a,landing(a)),c.parts.indexOf(part))
      s.built.push(c.parts.indexOf(part))
    }
  }
})
