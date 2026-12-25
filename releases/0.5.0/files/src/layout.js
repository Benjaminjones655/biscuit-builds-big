import {safe} from '../kit/canvas.js'
// Scene coordinates stay in half-resolution layout units. Rendering is native.
export const CANVAS=[720,480], SAFE=safe(...CANVAS)
export const MOTOR={drive:295,dig:1000,turn:145,bite:390,lift:650,handoff:930}
export const TOWN={x:[81,180,279],y:[82,162]}
export const GUIDE={stages:[57,118,179,240,301],bar:221,plan:[100,260]}
export const PIT={left:100,scale:8,ground:97,truck:59}
export const BASEMENT={left:117,scale:9,ground:69,truck:52}
export const TOWER={left:131,scale:7.75,ground:194,truck:66}
export const SWING=295
const block = (name,color,x,y,w,h) => ({name,color,x,y,w,h})
const band = (name,color,y,h) => block(name,color,0,y,360,h)
const keep = (name,x,y,w,h) => ({name,keep:true,x,y,w,h})
const sky = band('sky','#97e5df',0,240)
const floor = (y) => [sky,band('town','#86bfa3',y-28,28),band('meadow','#a7ce7b',y,216-y),
  band('concrete','#bbb6af',216,24),block('soil','#985634',0,y,20,240-y),block('soil','#985634',320,y,40,240-y),
  keep('crane',100,6,52,210),keep('load',160,32,160,184),keep('yard',24,113,78,103)]
const pit = [sky,band('hills','#8cc793',60,40),band('cutaway','#ae7859',100,112),
  block('soil','#814327',0,100,100,112),block('soil','#814327',300,100,60,112),
  band('rock','#dbbd92',212,28),keep('truck',22,49,74,51),keep('excavation',100,24,200,188)]
export const BLOCKS = {
  parking:floor(126), upper:floor(163), earth:pit, foundation:[...pit.slice(0,5),band('rock','#dbbd92',212,28),keep('pour',100,13,200,199)],
  plan:[band('blueprint','#245691',0,240),keep('drawing',40,15,280,210)],
  shop:[band('timber','#a75b34',0,240),band('recess','#683e33',47,63),band('shelf','#d48345',110,32),
    band('deck','#b97647',142,98),keep('goods',38,48,284,62),keep('cash',25,4,310,39),keep('cargo',32,150,296,82)],
  payday:[sky,band('town','#94c9ad',99,40),band('green','#aecf68',139,49),band('path','#deb47a',188,52),keep('party',32,30,296,158)],
  title:[sky,band('meadow','#afd96d',150,90),keep('version',280,213,56,23)]
}
BLOCKS.town=[sky,band('hills','#94ce87',29,211),...TOWN.y.flatMap(y=>TOWN.x.map(x=>keep('plot',x-45,y-39,90,79)))]
for(const layout of Object.values(BLOCKS)){
  for(const b of layout)if(!b.hd){for(const k of ['x','y','w','h'])b[k]*=2;b.hd=true}
}
