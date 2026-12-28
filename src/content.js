// One coordinate system, measured in quarter blocks from the foot of the pit.
// A plan, thumbnail, on-site piece and completed storey all use these records.
export const UNIT=4, COLS=6, DEPTH=4, GRADE=UNIT*DEPTH, WIDTH=COLS*UNIT
export const HALF=UNIT/2, LEFT=4, RIGHT=WIDTH-4, STOREY=6, LEVELS=4, ROOF=GRADE+LEVELS*STOREY
export const BUMPS=[1,2,0,1,1,1]
export const POUR_MS=540, LOAD=6
export const total=a=>a.reduce((n,k)=>n+k,0)
export const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const piece=(kind,x,y,w,h,turn=0)=>({kind,x,y,w,h,turn})
export const block=(kind,x,y)=>piece(kind,x*UNIT,y*UNIT,UNIT,UNIT)
export const dirt=seq(COLS,x=>seq(DEPTH,y=>block('dirt',x,y))).flat()
export const bumps=BUMPS.flatMap((n,x)=>seq(n,y=>block('dirt',x,DEPTH+y)))
export const slab=dirt.filter(p=>!p.y || !p.x || p.x===WIDTH-UNIT).map(p=>({...p,kind:'slab'}))
const column=(x,y)=>piece('steel',x,y,2,4,1)
const deck=(y,start,n)=>seq(n,i=>piece('steel',start+UNIT*i,y+UNIT,UNIT,HALF))
export const basement=seq(2,i=>{
  const y=UNIT+i*STOREY
  return [...[4,10,12,18].map(x=>column(x,y)),piece('bay',6,y,4,4),piece('bay',14,y,4,4),...deck(y,LEFT,4)]
}).flat()
export const skeleton=seq(LEVELS,i=>{
  const y=GRADE+i*STOREY
  return [...[0,6,16,22].map(x=>column(x,y)),piece('cross',8,y,8,4),...deck(y,0,COLS)]
}).flat()
const sizes={
  jetGate:[4,6],terminalHall:[8,6],airRoof:[8,3],radarBase:[4,6],controlPod:[8,5],runStrip:[4,2],
  asphalt:[4,3],archBase:[8,6],bleacher:[8,6],pitchTurf:[8,2],cupBoard:[8,6],stadLamp:[4,6],
  rockBed:[8,2],railStrip:[8,2],stationHall:[8,6],stationRoof:[8,4],loco:[4,3],coach:[4,3],
  pier:[8,4],roadDeck:[12,2],pylonFoot:[2,4],pylonCore:[2,4],pylonTop:[2,4],
  mainLine:[12,4],sideLine:[4,10],sling:[4,6],
  riprap:[8,4],stoneBase:[8,2],beaconDoor:[12,6],redCourse:[8,6],ivoryCourse:[8,6],balustrade:[12,3],lantern:[8,5],beaconCap:[8,4],
  steel:[4,2],bay:[4,4],cross:[8,4],glass:[4,6],balcony:[8,6],door:[8,12],crown:[16,6]}
const panel=(kind,col,floor)=>piece(kind,col*UNIT,GRADE+floor*STOREY,...sizes[kind])
// Every panel includes the masonry over the surrounding posts and floor edge.
export const facade=[
  panel('balcony',0,0),panel('door',2,0),panel('glass',4,0),panel('glass',5,0),
  panel('glass',0,1),panel('glass',1,1),panel('balcony',4,1),
  panel('glass',0,2),panel('balcony',1,2),...[3,4,5].map(x=>panel('glass',x,2)),
  panel('glass',0,3),panel('glass',1,3),panel('balcony',2,3),panel('glass',4,3),panel('glass',5,3),
  panel('crown',1,4)
]
export const bounds=s=>s.id==='parking'?[LEFT,RIGHT]:[0,WIDTH]
export const STAGES=['dig','pour','parking','structure','finish']
export const machines=['dozer','excavator','tipper','cement']
export const supplies=['steel','bay','cross','glass','balcony','door','crown']
export const GOODS=Object.fromEntries([...machines,'paver',...new Set([...supplies,...Object.keys(sizes)])].map(k=>[k,{
  pack:k==='steel'?5:['bay','cross'].includes(k)?2:1,price:k==='steel'?5:2,max:machines.includes(k)?6:120
}]))
const count=(parts,k)=>parts.filter(p=>p.kind===k).length
function step(id,stage,machine,fee,lesson,adds,parts,order,catalog) {
  const sells=catalog||(machine==='crane'||machine==='lift'?supplies:machines)
  const target=seq(COLS,x=>parts.filter(p=>p.x===x*UNIT).length)
  return {id,stage,job:stage,machine,fee,lesson,adds,parts,sells,target,
    order:order || Object.fromEntries(sells.filter(k=>count(parts,k)).map(k=>[k,count(parts,k)])),
    uses:['left','right','up','down','a','b']}
}
const tower=[
  step('level',1,'dozer',10,'read heights','grade the humps',bumps,{dozer:1,tipper:total(BUMPS)/LOAD}),
  step('dig',1,'excavator',10,'truck capacity','excavate the grid',dirt,{excavator:1,tipper:dirt.length/LOAD}),
  step('pour',2,'cement',10,'retaining walls','hold to fill the floor and sides',slab,{cement:slab.length/LOAD}),
  step('parking',3,'crane',25,'turn beams into columns','stack two underground decks',basement),
  step('structure',4,'crane',45,'brace each storey','erect the tower',skeleton),
  step('finish',5,'lift',40,'read the facade','clad the building and place the spire',facade)
]
// Coordinates in these elevations are measured up from street or water level.
// A stage owns its new pieces. Earlier pieces stay in the scene for later work.
const at=(kind,x,y,turn=0)=>piece(kind,x,GRADE+y,...(turn?[...sizes[kind]].reverse():sizes[kind]),turn)
const grade=(id,heights)=>step(id,1,'dozer',10,'read heights',id+' hills',
  heights.flatMap((n,x)=>seq(n,y=>block('dirt',x,DEPTH+y))),{dozer:1,tipper:1})
function construct(id,stage,parts,catalog,lesson){
  return step(id,stage,'crane',10,lesson,id.replaceAll('-',' '),parts,null,catalog)
}
// A façade is lowered in front of its frame. Hangers clip onto the previously
// installed cable. The slab under a project stays visible through all stages.
const steelRow=(x,y,width)=>[column(x,GRADE+y),column(x+width-2,GRADE+y),...deck(GRADE+y,x,width/4)]
const frame=(id,stage,parts,items,y)=>({...construct(id,stage,parts,items,'turn steel upright and span it with girders'),
  fee:5*Math.ceil(parts.length/5)+5,frame:y+GRADE})
const cover=(id,stage,parts,items,lesson)=>({...construct(id,stage,parts,items,lesson),cover:true,fee:Math.max(10,2*parts.length)})
const floor=(id,stage,y)=>step(id,stage,'cement',6,'pour the base',id+' concrete',
  seq(COLS,x=>piece('slab',x*4,GRADE+y,4,4)),{cement:1})
const air=['steel','terminalHall','jetGate','airRoof','radarBase','controlPod']
const sports=['steel','archBase','bleacher','pitchTurf','cupBoard','stadLamp']
const rail=['rockBed','railStrip','stoneBase','steel','stationHall','stationRoof','coach','loco']
const river=['pier','pylonFoot','pylonCore','pylonTop','sideLine','mainLine','sling','roadDeck']
const rocks=['riprap','stoneBase','steel','beaconDoor','redCourse','ivoryCourse','balustrade','lantern','beaconCap']
const pair=(f)=>[0,16].flatMap(f)
const strip=(k,h)=>[0,8,16].map(x=>at(k,x,h))
const airfield=[
  grade('airfield',[0,1,1,2,0,2]),
  step('asphalt-bed',2,'tipper',6,'spread one load','lay the loose asphalt',seq(6,x=>at('asphalt',x*4,0)),{tipper:1},['tipper','dozer','paver']),
  step('runway',2,'paver',6,'surface a lane','compact the six runway sections',seq(6,x=>at('runStrip',x*4,0)),{paver:1},['paver','dozer','tipper']),
  floor('apron',3,2),
  frame('hangar',4,[...steelRow(0,6,8),...steelRow(8,6,8),...steelRow(18,6,4),...steelRow(18,12,4)],air,6),
  cover('terminal',5,[at('jetGate',0,6),at('terminalHall',4,6),at('jetGate',12,6),
    at('airRoof',0,12),at('airRoof',8,12)],air,'span the terminal doors'),
  cover('control-tower',5,[at('radarBase',18,6),at('radarBase',18,12),at('controlPod',16,18)],air,'balance the control room')
]
const arena=[
  grade('pitch-grade',[1,0,1,2,1,1]),
  step('bowl',2,'excavator',10,'dig a shallow bowl','remove one surface course',seq(6,x=>block('dirt',x,3)),{excavator:1,tipper:1}),
  floor('arena-base',2,-4),
  frame('terraces',3,[0,6].flatMap(y=>pair(x=>steelRow(x,y,8))),sports,0),
  cover('stands',4,pair(x=>[at('archBase',x,0),at('bleacher',x,6)]),sports,'stack matching bleachers'),
  construct('field',5,[at('pitchTurf',8,0),at('cupBoard',8,2),at('stadLamp',0,12),at('stadLamp',20,12)],sports,'fit the soccer field between stands')
]
const railway=[
  grade('cutting',[1,0,2,0,1,2]),
  construct('ballast',2,strip('rockBed',0),rail,'spread a bed of ballast'),
  construct('tracks',3,strip('railStrip',2),rail,'join the railway tracks'),
  construct('platforms',4,pair(x=>[at('stoneBase',x,4)]),rail,'support both stations'),
  frame('depot-frame',4,pair(x=>steelRow(x,6,8)),rail,6),
  cover('depots',5,pair(x=>[at('stationHall',x,6),at('stationRoof',x,12)]),rail,'roof two clock towers'),
  construct('train',6,[at('coach',8,4),at('loco',12,4)],rail,'couple the train')
]
const hang=(id,n,parts,lesson)=>({...construct(id,n,parts,river,lesson),hanging:true})
const bridge=[
  construct('piers',1,[at('pier',4,0,1),at('pier',16,0,1)],river,'turn two concrete pier segments upright'),
  {...construct('pylons',2,[4,18].flatMap(x=>[at('pylonFoot',x,8),at('pylonCore',x,12),at('pylonTop',x,16)]),river,'stack three sections per tower'),fee:15},
  hang('suspension',3,[at('sideLine',0,10),at('mainLine',6,16),at('sideLine',20,10)],'hang the three main cables'),
  hang('suspenders',4,[0,6,10,14,20].map(x=>at('sling',x,10)),'fasten the vertical suspenders'),
  hang('roadway',5,[at('roadDeck',0,8),at('roadDeck',12,8)],'hang the road from the suspenders')
]
const lighthouse=[
  construct('island',1,strip('riprap',0),rocks,'join the breakwater'),
  construct('footing',2,strip('stoneBase',4),rocks,'anchor the lighthouse'),
  frame('light-frame',3,[0,6,12].flatMap(y=>steelRow(8,6+y,8)),rocks,6),
  cover('light-house',4,[at('beaconDoor',6,6),at('redCourse',8,12),at('ivoryCourse',8,18)],rocks,'center the lighthouse courses'),
  construct('lamp-room',5,[at('balustrade',6,24),at('lantern',8,27)],rocks,'balance the lantern room'),
  construct('beacon',5,[at('beaconCap',8,32)],rocks,'cap the lantern')
]
export const PROJECTS=[
  {id:'skyscraper',icon:'townHighrise',steps:tower},
  {id:'airport',icon:'airport',steps:airfield},
  {id:'stadium',icon:'soccerGround',steps:arena},
  {id:'railway',icon:'station',steps:railway},
  {id:'bridge',icon:'bridge',steps:bridge,water:true},
  {id:'lighthouse',icon:'light',steps:lighthouse,water:true}
]
for(const [i,plot] of PROJECTS.entries()){
  plot.stages=i?[...new Map(plot.steps.map(c=>[c.stage,c.id])).values()]:STAGES
  let previous=[]
  for(const c of plot.steps){
    c.plot=i
    if(!i)continue
    c.old=c.id==='pitch-grade'?arena[1].parts:previous
    c.removes=c.machine==='dozer'||c.machine==='excavator'
    if(!c.removes)previous=[...previous.filter(p=>c.id!=='runway'||p.kind!=='asphalt'),...c.parts]
    c.top=Math.max(6,...[...c.old,...c.parts].map(p=>p.y+p.h-GRADE))
  }
}
export const CONTENT=PROJECTS.flatMap(p=>p.steps)
const rows=new Map(CONTENT.map(c=>[c.id,c]))
export const current=s=>rows.get(s.id)
export const project=s=>PROJECTS[current(s).plot]
export const stageIndex=s=>current(s).stage-1
export function nextStep(s){
  const steps=project(s).steps
  return steps[steps.indexOf(current(s))+1]
}
export const award=s=>nextStep(s)?.fee || 10
export const assembly=s=>['crane','lift'].includes(current(s).machine)
export const supply=s=>['paver','cement'].includes(current(s).machine)?current(s).machine:'tipper'
export const rotatable=k=>k==='steel'||k==='pier'
export const volume=s=>total(s.work)+total(s.partial)/POUR_MS
export const loads=s=>Math.max(0,s.stock[supply(s)]*LOAD-volume(s))
export const used=(s,k)=>{
  if (assembly(s)) return s.built.filter(i=>current(s).parts[i].kind===k).length
  if (k===supply(s)) return Math.ceil((volume(s)-1e-7)/LOAD)
  return k===current(s).machine && total(s.work)>0?1:0
}
export const remaining=(s,k)=>(s.stock[k]||0)-used(s,k)
export const sellCount=(s,k)=>Math.min(GOODS[k].pack,Math.max(0,remaining(s,k)))
export const value=(k,n)=>n*GOODS[k].price/GOODS[k].pack
export const surplus=s=>total(current(s).sells.map(k=>value(k,Math.max(0,remaining(s,k)))))
export const need=(s,k)=>(current(s).order[k]||0)-s.stock[k]
export const choices=s=>s.scene==='yard'?[...current(s).sells.filter(k=>remaining(s,k)>0),'cart']:[...current(s).sells,'site']
export const dimensions=(k,turn=0)=>{
  const size=[...(sizes[k]||[HALF,0])]
  return turn%2?size.reverse():size
}
export const complete=s=>assembly(s)?s.built.length===current(s).parts.length:total(s.work)===current(s).parts.length
export const overlaps=(a,b)=>a.x<b.x+b.w && b.x<a.x+a.w
export function landing(s){
  const [w,h]=dimensions(s.hook,s.turn)
  const pos={x:s.x,y:s.id==='parking'?UNIT:GRADE,w,h}
  if(s.id==='finish') return {...pos,y:s.y}
  const c=current(s)
  if(c.hanging){
    // Suspend the deck beneath its wires and hook the cables onto the towers.
    const socket=c.parts.find(p=>p.kind===s.hook&&p.x===s.x)
    return {...pos,y:socket?.y??c.parts[0].y}
  }
  for(const p of current(s).old||[])if(!(c.cover&&p.kind==='steel')&&overlaps(pos,p))pos.y=Math.max(pos.y,p.y+p.h)
  for(const i of s.built){
    const p=current(s).parts[i]
    if(overlaps(pos,p)) pos.y=Math.max(pos.y,p.y+p.h)
  }
  return pos
}
export function match(s,pos){
  const parts=current(s).parts
  const i=parts.findIndex((p,i)=>!s.built.includes(i) && p.kind===s.hook &&
    p.x===pos.x && p.y===pos.y && p.w===pos.w && p.h===pos.h)
  if(i<0)return -1
  if(s.id==='finish') return s.hook==='crown'&&s.built.length!==parts.length-1?-1:i
  // Support is local to the footprint. Independent spans can rise at different rates.
  // A placement cannot trap an unfilled slot below it.
  return parts.some((p,j)=>p.y<pos.y && overlaps(pos,p) && !s.built.includes(j))?-1:i
}
const visuals={bay:'spaceR',glass:'cladding',balcony:'terrace',door:'foyer',crown:'spire',cement:'pump'}
export const partArt=p=>p.kind==='bay'&&p.x>=12?'spaceB':visuals[p.kind]||p.kind
export const packs=(kind,n)=>Math.ceil(n/GOODS[kind].pack)
export function provision(c){
  return Object.fromEntries(c.sells.map(k=>[k,packs(k,c.order[k]||0)*GOODS[k].pack]))
}
// All views use this same list. No separate artists' interpretations of geometry.
export function blueprint(id,mode='after',save=null){
  const c=current({id}), after=mode==='after'
  if(c.plot){
    const fresh=c.parts.filter((p,i)=>{
      const x=p.x/UNIT
      const done=after||!!save&&(assembly(c)?save.built.includes(i):c.machine==='dozer'?
        p.y/UNIT>=DEPTH+c.target[x]-save.work[x]:save.work[x]>0)
      return c.removes?!done:done
    })
    const old=c.id==='runway'?c.old.filter(p=>!fresh.some(tile=>tile.x===p.x)):c.old
    return {old,fresh}
  }
  const done=(p,i)=>after || (save && (c.stage>=3 ? save.built.includes(i) :
    (id==='pour'?p.y/UNIT<save.work[p.x/UNIT]:p.y/UNIT>=(id==='level'?DEPTH+BUMPS[p.x/UNIT]:DEPTH)-save.work[p.x/UNIT])))
  if(c.stage===1) return {old:id==='level'?dirt:[],fresh:c.parts.filter((p,i)=>!done(p,i))}
  const old=c.stage>=3?[...slab]:[]
  if(c.stage>=4) old.push(...basement)
  if(c.stage===5) old.push(...skeleton)
  return {old,fresh:c.parts.filter(done)}
}
