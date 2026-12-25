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
  archBase:[8,5],bleacher:[8,5],pitchTurf:[8,2],scoreboard:[8,5],stadLamp:[4,6],
  railStrip:[8,2],stationHall:[6,6],stationRoof:[6,4],loco:[6,4],coach:[6,4],
  pier:[8,4],roadDeck:[12,2],bridgePost:[2,10],cableEnd:[4,9],cableSpan:[12,9],
  riprap:[8,4],beaconDoor:[12,7],redCourse:[8,5],ivoryCourse:[8,5],balustrade:[12,3],lantern:[8,5],beaconCap:[8,4],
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
const air=['terminalHall','jetGate','airRoof','radarBase','controlPod']
const sports=['archBase','bleacher','pitchTurf','scoreboard','stadLamp']
const rail=['railStrip','stationHall','stationRoof','coach','loco']
const river=['pier','roadDeck','bridgePost','cableEnd','cableSpan']
const rocks=['riprap','beaconDoor','redCourse','ivoryCourse','balustrade','lantern','beaconCap']
const airfield=[
  grade('airfield',[0,1,1,2,0,2]),
  step('runway',2,'paver',6,'surface a lane','roll the six runway sections',seq(6,x=>at('runStrip',x*4,0)),{paver:1},['paver','dozer','tipper']),
  construct('terminal',3,[at('jetGate',0,2),at('terminalHall',4,2),at('jetGate',12,2),
    at('airRoof',0,8),at('airRoof',8,8)],air,'span the terminal doors'),
  construct('control-tower',4,[at('radarBase',18,2),at('radarBase',18,8),at('controlPod',16,14)],air,'balance the control room')
]
const arena=[
  step('bowl',1,'excavator',10,'dig a shallow bowl','remove one surface course',seq(6,x=>block('dirt',x,3)),{excavator:1,tipper:1}),
  step('arena-base',2,'cement',6,'match a shallow footing','cast the stadium raft',seq(6,x=>block('slab',x,3)),{cement:1}),
  construct('stands',3,[at('archBase',0,0),at('archBase',16,0),at('bleacher',0,5),at('bleacher',16,5)],sports,'stack matching bleachers'),
  construct('field',4,[at('pitchTurf',8,0),at('scoreboard',8,2),at('stadLamp',0,10),at('stadLamp',20,10)],sports,'fit the field between stands')
]
const railway=[
  grade('cutting',[1,0,2,0,1,2]),
  construct('tracks',2,[0,8,16].map(x=>at('railStrip',x,0)),rail,'join the railway tracks'),
  construct('depots',3,[at('stationHall',0,2),at('stationHall',18,2),at('stationRoof',0,8),at('stationRoof',18,8)],rail,'roof two clock towers'),
  construct('train',4,[at('coach',6,2),at('loco',12,2)],rail,'couple the train')
]
const bridge=[
  construct('piers',1,[at('pier',4,0,1),at('pier',16,0,1)],river,'turn two pier segments upright'),
  construct('roadway',2,[at('roadDeck',0,8),at('roadDeck',12,8)],river,'span the water'),
  construct('pylons',3,[at('bridgePost',4,10),at('bridgePost',18,10)],river,'align pylons with piers'),
  construct('suspension',4,[at('cableEnd',0,10),at('cableSpan',6,10),at('cableEnd',20,10)],river,'connect the cables')
]
const lighthouse=[
  construct('island',1,[0,8,16].map(x=>at('riprap',x,0)),rocks,'join the breakwater'),
  construct('light-house',2,[at('beaconDoor',6,4),at('redCourse',8,11),at('ivoryCourse',8,16)],rocks,'center the lighthouse courses'),
  construct('lamp-room',3,[at('balustrade',6,21),at('lantern',8,24)],rocks,'balance the lantern room'),
  construct('beacon',4,[at('beaconCap',8,29)],rocks,'cap the lantern')
]
export const PROJECTS=[
  {id:'skyscraper',icon:'townHighrise',steps:tower},
  {id:'airport',icon:'airport',steps:airfield},
  {id:'stadium',icon:'stadium',steps:arena},
  {id:'railway',icon:'station',steps:railway},
  {id:'bridge',icon:'bridge',steps:bridge,water:true},
  {id:'lighthouse',icon:'light',steps:lighthouse,water:true}
]
for(const [i,plot] of PROJECTS.entries()){
  plot.stages=i?plot.steps.map(c=>c.id):STAGES
  let previous=[]
  for(const c of plot.steps){
    c.plot=i
    if(!i)continue
    c.old=previous
    c.removes=c.machine==='dozer'||c.machine==='excavator'
    if(!c.removes)previous=[...previous,...c.parts]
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
  for(const p of current(s).old||[])if(overlaps(pos,p))pos.y=Math.max(pos.y,p.y+p.h)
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
  // The camera only leaves a floor when its last girder has been set.
  const floor=pos.y-((pos.y-UNIT)%STOREY)
  if(!current(s).plot&&parts.some((p,j)=>p.y<floor&&!s.built.includes(j)))return -1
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
    return {old:c.old,fresh}
  }
  const done=(p,i)=>after || (save && (c.stage>=3 ? save.built.includes(i) :
    (id==='pour'?p.y/UNIT<save.work[p.x/UNIT]:p.y/UNIT>=(id==='level'?DEPTH+BUMPS[p.x/UNIT]:DEPTH)-save.work[p.x/UNIT])))
  if(c.stage===1) return {old:id==='level'?dirt:[],fresh:c.parts.filter((p,i)=>!done(p,i))}
  const old=c.stage>=3?[...slab]:[]
  if(c.stage>=4) old.push(...basement)
  if(c.stage===5) old.push(...skeleton)
  return {old,fresh:c.parts.filter(done)}
}
