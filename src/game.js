import { MOTOR, SWING } from './layout.js'
import { CONTENT, PROJECTS, project, sellCount, value, surplus, rotatable, GOODS, HALF, bounds, provision, GRADE, STOREY, ROOF, LOAD, COLS, current, stageIndex, assembly,
  award, nextStep, total, dimensions, landing, match, choices, loads, remaining, volume, complete, POUR_MS } from './content.js'

export const VERSION='0.5.0'
export const SAVE_VERSION=5
const zeros=()=>Array(COLS).fill(0)
export function startStep(c,bank=0,spent=0) {
  return {v:SAVE_VERSION,id:c.id,scene:'overview',back:'shop',beat:0,dir:1,coins:bank+c.fee,bank,spent,
    stock:Object.fromEntries(c.sells.map(k=>[k,0])),work:zeros(),partial:zeros(),x:assembly(c)?bounds(c)[0]:0,
    y:GRADE,hook:null,turn:0,built:[],last:null,visits:0,moves:0,buys:0,review:false,shopIndex:0}
}
export const newSave=()=>({...startStep(CONTENT[0]),scene:'town',jobs:{},completed:[],focus:0})
// Earlier prototypes had five columns, different beam lengths and two separate parking screens.
// Carry completed jobs, paid equipment and the fraction already built into the new footprint.
function upgrade(raw,c) {
  const s=startStep(c,raw.bank||0,raw.spent||0)
  if(raw.v===3){
    if(c.stage<3)return {...raw,v:SAVE_VERSION}
    // Rebuild an equivalent amount of the new geometry. Keep earlier purchases
    // of later materials, including spare glass paid for during the steel job.
    const old={parking:14,structure:36,finish:8}[c.id]
    const paid=raw.scene==='payday'||raw.scene==='reveal'
    const active=paid||['site','yard'].includes(raw.scene)||raw.back==='site'
    const amount=paid?c.parts.length:Math.ceil((raw.built?.length||0)/old*c.parts.length)
    s.built=c.parts.slice(0,amount).map((_,i)=>i)
    s.scene=paid?(raw.scene==='reveal'?'ribbon':'payday'):active?'site':raw.scene
    if(active)Object.assign(s.stock,provision(c))
    for(const k of c.sells)if(!active||!c.order[k])s.stock[k]=raw.stock?.[k]||0
    s.coins=paid?s.bank+award(s):raw.coins+(active?0:c.fee-({parking:20,structure:40,finish:20}[c.id]))
    if(!active&&s.stock.steel){
      // Return old two-beam packs at the old price before changing pack size.
      s.coins+=s.stock.steel;s.spent=Math.max(0,s.spent-s.stock.steel);s.stock.steel=0
    }
    return s
  }
  if(raw.scene==='payday') {
    s.scene='payday';s.coins=s.bank+award(s)
    s.built=c.stage>=3?c.parts.map((_,i)=>i):[]
    s.work=c.stage<3?[...c.target]:zeros()
    return s
  }
  if(['story','overview'].includes(raw.scene))return {...s,scene:raw.scene,beat:raw.beat||0}
  if(!raw.stock || !Array.isArray(raw.work)) return s
  const active=['site','yard'].includes(raw.scene)||raw.back==='site'
  s.scene=active?'site':'plan'
  if(active) {
    Object.assign(s.stock,provision(c))
    s.coins=(raw.bank||0)+(raw.coins||0)
    if(c.stage===3) {
      const progress=((raw.floor||0)*5+raw.built.length)/10
      s.built=c.parts.slice(0,Math.ceil(progress*c.parts.length)).map((_,i)=>i)
    } else {
      const previous=c.id==='level'?[1,2,0,1,1]:Array(5).fill(c.id==='dig'?4:2)
      s.work=c.target.map((n,i)=>Math.min(n,Math.ceil(n*(raw.work[i]||0)/(previous[i]||1))))
      s.x=Math.min(raw.x||0,COLS-1)
    }
  }
  return s
}
export function repair(raw) {
  const c=current(raw)
  if(!c)return newSave()
  if((raw.v||1)<4)return upgrade(raw,c)
  if(!['town','story','overview','shop','site','yard','plan','payday','ribbon','reveal'].includes(raw.scene) ||
    !Array.isArray(raw.work)||raw.work.length!==COLS||!Array.isArray(raw.partial)||raw.partial.length!==COLS||
    !Array.isArray(raw.built)||raw.built.some(i=>!c.parts[i])||!raw.stock||
    !c.sells.every(k=>Number.isInteger(raw.stock[k])&&raw.stock[k]>=0&&raw.stock[k]<=GOODS[k].max)||
    !Number.isInteger(raw.coins)||raw.coins<0||!Number.isInteger(raw.x)||raw.x<0||
    raw.x>(assembly(c)?bounds(c)[1]-HALF:COLS-1)||raw.hook&&!raw.stock[raw.hook])return newSave()
  return {...startStep(c),...raw,v:SAVE_VERSION}
}
export function createRules(kit) {
  let g
  const save=()=>kit.save, now=()=>kit.clock.now
  const effect=(type,data={})=>{g.fx={type,at:now(),...data}}
  function reject(button,sound='nope'){
    g.shake=now();kit.emit({t:'nope',button});kit.sound(sound)
  }
  function write(fn){
    if(kit.commit(fn))return true
    reject('a');return false
  }
  function target(s){
    const [w,h]=dimensions(s.hook,s.turn)
    const width=s.hook?w:s.span||w
    return {x:s.x+width/2,y:s.y+(h||STOREY)/2,turn:s.turn}
  }
  // The input grid and the moving trolley are separate. Rapid taps extend
  // the trip and a drop waits until the actual hook reaches its destination.
  function approach(a,b,step){return a+Math.sign(b-a)*Math.min(Math.abs(a-b),step)}
  function moveHook(s,ms){
    const to=target(s),a=g.car
    a.x=approach(a.x,to.x,ms*HALF/96)
    a.y=approach(a.y,to.y,ms*STOREY/124)
    a.turn=approach(a.turn,to.turn,ms/135)
    g.returning=Math.max(0,g.returning-ms)
    return !g.returning&&a.x===to.x&&a.y===to.y&&a.turn===to.turn
  }
  function enter(){
    const s=save()
    kit.fence()
    g={car:target(s),returning:0,row:['town','payday'].includes(s.scene)?null:s.id,ended:s.scene==='reveal',cursor:0,
      idle:0,age:0,motion:null,queue:null,shake:-500,repeat:null,fx:null,drop:null,pouring:false,
      finish:0,hint:null,cart:false,refund:-1,weld:null}
    if(s.scene==='yard') g.cursor=Math.max(0,choices(s).indexOf(s.last))
    if(s.scene==='town') g.cursor=s.focus||0
    if(s.scene==='overview') g.cursor=stageIndex(s)
    kit.track(['town','story'].includes(s.scene)?'title':['shop','plan','overview'].includes(s.scene)?'shop':'build')
    if(s.scene==='reveal'){kit.track('title');kit.sound('cheer')}
    if(s.scene==='story')kit.sound(s.beat===1?'payday':'quack')
  }
  function open(scene,change=()=>{}){
    if(!write(s=>{s.scene=scene;change(s)}))return false
    enter();return true
  }
  // Store inactive contracts separately, without nesting the rest of town in each one.
  function replace(state){
    if(!write(t=>{for(const key of Object.keys(t))delete t[key];Object.assign(t,state)}))return false
    enter();return true
  }
  function town(finished=false){
    const {jobs={},completed=[],focus,...job}=save()
    const i=current(job).plot, kept={...jobs}
    if(!finished&&job.scene!=='story'){
      if(job.review){job.scene=job.back;job.review=false}
      kept[i]=job
    }else delete kept[i]
    const done=finished?[...new Set([...completed,i])]:completed
    const next=finished?PROJECTS.findIndex((_,j)=>!done.includes(j)):i
    if(replace({...newSave(),jobs:kept,completed:done,focus:next<0?0:next})&&finished)kit.title()
  }
  function choose(b,d){
    const {jobs={},completed=[]}=save(),i=g.cursor,n=PROJECTS.length
    if(b==='b')return kit.title()
    if(b!=='a'){g.cursor=(i+(d||(b==='up'?-3:3))+n)%n;kit.sound('paper');return}
    const kept={...jobs};delete kept[i]
    const job=jobs[i]||{...startStep(PROJECTS[i].steps[0]),scene:'story'}
    replace({...job,jobs:kept,completed,focus:i})
  }
  function plans(){
    const before=save().scene, cursor=g.cursor, cart=g.cart
    if(open('plan',s=>{s.back=before;s.review=true;s.shopIndex=cursor;s.cart=cart;s.refund=g.refund}))kit.sound('paper')
  }
  function checkout(){
    const s=save(),c=current(s)
    const ok=assembly(s)?c.sells.some(k=>remaining(s,k)>0):loads(s)>0&&s.stock[c.machine]
    if(!ok)return reject('a','toot')
    if(open('site'))kit.sound('drive')
  }
  function trade(k,buy){
    const s=save(),{pack,price,max}=GOODS[k]
    const count=buy?pack:sellCount(s,k),cost=value(k,count)
    if(buy?s.coins<price||s.stock[k]+pack>max:!count)return reject('a')
    if(!write(t=>{
      t.stock[k]+=buy?count:-count;t.coins+=buy?-cost:cost;t.spent=Math.max(0,t.spent+(buy?cost:-cost))
      if(buy)t.buys++
    }))return
    kit.sound(buy?'coin':'refund')
    effect(buy?'buy':'return',{k})
  }
  function shop(b,d){
    if(b==='b')return plans()
    const s=save(),list=current(s).sells
    if(d){
      if((d>0)===g.cart)return reject(b)
      g.cart=d>0;g.refund=-1;return
    }
    if(b==='a'){
      if(!g.cart)return trade(list[g.cursor],true)
      if(g.refund<0)return checkout()
      const k=list[g.refund]
      trade(k,false)
      if(!sellCount(save(),k))g.refund=-1
      return
    }
    const delta=b==='down'?1:-1
    if(!g.cart)g.cursor=(g.cursor+list.length+delta)%list.length
    else {
      const occupied=list.map((_,i)=>i).filter(i=>sellCount(s,list[i]))
      if(!occupied.length)return reject(b)
      occupied.push(-1)
      g.refund=occupied[(occupied.indexOf(g.refund)+occupied.length+delta)%occupied.length]
    }
  }
  function yard(b,d){
    const s=save(), list=choices(s), k=list[g.cursor]
    if(d || b==='up'||b==='down'){
      const to=g.cursor+(d||(b==='up'?-1:1))
      if(!list[to])return reject(b)
      g.cursor=to;return
    }
    if(b==='a'&&k==='cart')return open('shop',t=>{t.hook=null;t.turn=0})
    if(open('site',t=>{
      t.x=bounds(t)[0]
      if(b==='a'){
        t.hook=k;t.last=k;t.turn=0
        if(t.id==='finish')t.y=Math.min(t.y,k==='crown'?ROOF:ROOF-dimensions(k)[1])
      }
    })){g.returning=290;kit.sound('clunk')}
  }
  function finish(){
    const s=save()
    if(!write(t=>{t.bank=t.coins;t.coins+=award(t);t.scene='payday'}))return
    kit.emit({t:'done',id:s.id});enter();kit.sound('payday')
  }
  function advance(){
    const s=save(),c=nextStep(s)
    if(!c){open('ribbon');kit.sound('quack');return}
    const next=startStep(c,s.bank,s.spent)
    if(assembly(s))for(const k of c.sells)next.stock[k]=remaining(s,k)
    if(c.stage===current(s).stage)next.scene='plan'
    if(write(t=>Object.assign(t,next)))enter()
  }
  function lower(ms){
    const drop=g.drop,s=save()
    drop.elapsed+=ms
    if(drop.returning){if(drop.elapsed>=690)g.drop=null;return}
    if(drop.elapsed<drop.duration-0.01)return
    const i=match(s,drop)
    if(i<0){drop.returning=true;kit.sound('boing');return}
    g.drop=null
    if(!write(t=>{t.built.push(i);t.span=drop.w;t.hook=null;t.turn=0}))return
    g.car.turn=0
    g.weld={...drop,at:now()};g.fx=null
    kit.sound('clunk');kit.sound('weld')
    if(complete(s))g.finish=1000
  }
  function crane(b,d){
    const s=save(),lift=s.id==='finish',[left,right]=bounds(s)
    if((d<0&&s.x===left)||(!s.hook&&!lift&&b==='down')){
      g.swing=1;g.repeat=null;kit.sound('whirr');return
    }
    if(b==='a'){
      if(!s.hook){
        if(!s.last||!remaining(s,s.last))return reject(b,'toot')
        const [w]=dimensions(s.last)
        if(write(t=>{t.hook=t.last;t.turn=0;t.x=Math.min(t.x,right-w)})){
          effect('reload');kit.sound('whirr')
        }
        return
      }
      g.drop={...landing(s),elapsed:0,returning:false,duration:lift?185:198}
      kit.sound('whirr');return
    }
    let turn=s.turn,x=s.x,y=s.y
    if(d)x+=d*(lift?4:HALF)
    else if(lift){
      y+=(b==='up'?1:-1)*STOREY
      if(y<GRADE||y>(s.hook==='crown'?ROOF:ROOF-(dimensions(s.hook)[1]||STOREY)))return reject(b)
    }else{
      if(!rotatable(s.hook))return reject(b)
      turn=1-turn
      x=Math.min(x,right-dimensions(s.hook,turn)[0])
    }
    if(x<left||x+(s.hook?dimensions(s.hook,turn)[0]:s.span||HALF)>right)return reject(b)
    if(write(t=>{t.turn=turn;t.x=x;t.y=y})){effect('aim',{button:b});kit.sound('drive')}
  }
  // Keep input responsive without snapping the machine to the end of its path.
  // The single queued command is a tap, never a synthetic repeat.
  function motorStep (ms) {
    const m=g.motion
    m.elapsed+=ms
    if (m.kind==='dig' && !m.bit && m.elapsed>=MOTOR.bite) {
      m.bit=true
      if (!completeLoad()) {g.motion=null;g.queue=null;return}
    }
    if (m.kind==='dig' && m.full && m.elapsed-ms<MOTOR.handoff && m.elapsed>=MOTOR.handoff) kit.sound('toot')
    if (m.elapsed<m.duration) return
    g.motion=null
    const b=g.queue
    g.queue=null
    if (m.kind==='drive' && !write(t=>{t.x=m.to;t.dir=m.dir;t.moves++})) return
    if (g.finish) return
    if (b) act(b)
    else if (g.repeat && g.repeat.wait<=0) {g.repeat.wait=180;act(g.repeat.b)}
  }
  function earthworks (b,d) {
    const s=save(), c=current(s)
    if (d) {
      if (s.x+d<0 || s.x+d>=c.target.length) return reject(b)
      const turn=s.dir===d || c.machine==='cement'?0:MOTOR.turn
      g.motion={kind:'drive',elapsed:0,from:s.x,to:s.x+d,dir:d,turn,duration:turn+MOTOR.drive}
      kit.sound('drive')
      return
    }
    if (b!=='a' && c.machine==='paver') return reject(b)
    if (b!=='a') { effect(b); kit.sound('drive'); return }
    if (!loads(s)) return open('shop')
    if (s.work[s.x]>=c.target[s.x]) return reject(b,'clonk')
    if (c.machine==='cement') {
      g.pouring=true;g.pulse=180
      g.capacity=s.partial[s.x]+loads(s)*POUR_MS
      kit.sound('pour')
    } else {
      g.motion={kind:'dig',elapsed:0,duration:MOTOR.dig,full:(total(s.work)+1)%LOAD===0}
      kit.sound('whirr')
    }
  }
  function completeLoad () {
    const s=save(), c=current(s)
    g.pouring=false
    if (!write(t=>{t.work[t.x]++; t.partial[t.x]=0})) return
    const count=total(s.work)
    const fx={at:now(),x:s.x,stage:s.work[s.x],full:Math.abs(volume(s)%LOAD)<1e-6}
    g.crew=fx
    effect(c.machine==='cement'?'smooth':'scoop',fx)
    kit.sound(c.machine==='cement'?'clunk':'scoop')
    if (fx.full && c.machine==='cement') kit.sound('toot')
    if (count===total(c.target)) g.finish=c.machine==='cement'?850:420
    return true
  }
  function act (b) {
    const s=save(), d=b==='left'?-1:b==='right'?1:0
    g.idle=0;g.hint=null
    if(g.swing||g.drop||g.finish||g.pouring)return reject(b)
    if(g.motion){
      if(!d&&b!=='a'&&b!=='b'||g.queue&&b!=='b')return reject(b)
      g.queue=b;return
    }
    if(s.scene==='town')return choose(b,d)
    if(s.scene==='ribbon'){
      if(b!=='a')return reject(b)
      if(open('reveal'))kit.sound('snip')
      return
    }
    if(s.scene==='reveal'){
      if(g.age<1500)return reject(b)
      if(b!=='a')return reject(b)
      town(true)
      return
    }
    if(s.scene==='payday'){
      const end=1040+65*award(s)
      if(b==='b'&&surplus(s)){
        const refund=surplus(s)
        if(write(t=>{
          for(const k of current(t).sells)t.stock[k]-=Math.max(0,remaining(t,k))
          t.bank+=refund;t.coins+=refund;t.spent=Math.max(0,t.spent-refund)
        })){kit.sound('refund');g.age=end}
        return
      }
      if(b!=='a')return reject(b)
      if(g.age<end){g.age=end;return}
      return advance()
    }
    if(s.scene==='story'){
      if(b==='b'&&!s.beat)return town()
      if(b!=='a'&&b!=='b')return reject(b)
      if(s.beat===2&&b==='a'){open('overview');kit.sound('paper')}
      else open('story',t=>{t.beat+=b==='a'?1:-1})
    }else if(s.scene==='overview'){
      if(d&&project(s).stages[g.cursor+d])g.cursor+=d
      else if(b==='a'&&g.cursor===stageIndex(s)){open('plan',t=>{t.review=false;t.back='shop'});kit.sound('paper')}
      else if(b==='b'&&g.cursor!==stageIndex(s))g.cursor=stageIndex(s)
      else if(b==='b')town()
      else reject(b)
    }else if(s.scene==='plan'){
      if(s.review&&b==='left')return town()
      if(b!=='a'&&b!=='b')return reject(b,'paper')
      if(!s.review&&b==='b')open('overview')
      else if(open(s.back)&&s.review){g.cursor=s.shopIndex;g.cart=!!s.cart;g.refund=s.refund??-1}
      kit.sound('paper')
    }else if(s.scene==='shop')shop(b,d)
    else if(s.scene==='yard')yard(b,d)
    else if(b==='b')plans()
    else if(assembly(s))crane(b,d)
    else earthworks(b,d)
  }
  function press (b) {
    if (['left','right','up','down'].includes(b)) g.repeat={b,wait:260}
    act(b)
  }
  function release (b) {
    if (!g) return
    if (g.repeat?.b===b) g.repeat=null
    if (b==='a' && g.queue==='a' && current(save()).machine==='cement') g.queue=null
    if (b==='a' && g.pouring) {
      // A tap opens the valve for a minimum pulse. Longer pours still stop on release.
      if(g.pulse>0)return
      g.pouring=false
      if (g.fill>0) write(s=>{s.partial[s.x]=g.fill})
      g.fill=0
    }
  }
  function step (ms) {
    const s=save()
    g.age+=ms; g.idle+=ms
    if(s.scene==='reveal'){
      for(const t of [550,1290,2000,2930])if(g.age-ms<t&&g.age>=t)kit.sound('burst')
      return
    }
    if(s.scene==='ribbon')return
    const ready=s.scene!=='site'||!assembly(s)||moveHook(s,ms)
    if (g.motion) {
      if (g.repeat) g.repeat.wait-=ms
      motorStep(ms)
      return
    }
    if (g.finish>0) {
      g.finish=Math.max(0,g.finish-ms)
      if(!g.finish)finish()
      return
    }
    if(s.scene==='site'&&complete(s)){g.finish=100;return}
    if(g.swing){
      g.swing+=ms
      if(g.swing>=SWING){g.swing=0;open('yard',t=>{t.visits++})}
      return
    }
    if(g.drop){if(ready||g.drop.returning)lower(ms);return}
    if(g.pouring){
      g.pulse-=ms
      g.fill=(g.fill||s.partial[s.x])+ms
      if(g.fill>=POUR_MS-0.01&&g.capacity>=POUR_MS-0.01){g.fill=0;completeLoad()}
      else if(g.fill>=g.capacity-0.01){g.fill=g.capacity;g.pulse=0;release('a');kit.sound('toot')}
      else if(g.pulse<=0&&!kit.down('a'))release('a')
      return
    }
    if(g.repeat&&(g.repeat.wait-=ms)<=0){
      g.repeat.wait+=s.scene==='site'&&assembly(s)?95:190
      act(g.repeat.b)
    }
  }
  return {get state(){return g},begin:enter,press,release,step}
}
