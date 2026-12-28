export const SCALE = { root:'C',mode:'pentatonic' }
const hit=(instrument,notes,gain=0.55,octave=4,gap=0.075)=>({instrument,notes,gain,octave,gap})
export const SOUNDS = {
  cheer:hit('glock',[1,3,5,8],.62,5,.13),
  snip:hit('shaker',[3,4],.66,5,.036),
  burst:{layers:[hit('shaker',[3],.64),hit('glock',[5,3,1],.37,6,.065)]},
  quack:{file:'audio/quack.mp3'},
  coin:hit('glock',[3],0.58,6), refund:hit('glock',[3,1],0.55,5),
  payday:hit('kalimba',[1,3,5],0.72,5,0.13), paper:hit('shaker',[2],0.7),
  nope:hit('marimba',[3,1],0.48), drive:hit('marimba',[1,2],0.23,4,0.045),
  whirr:hit('shaker',[1,2,3],0.7,5,0.12), clunk:hit('marimba',[1],0.85),
  clonk:hit('xylophone',[2],0.6), boing:hit('marimba',[1,4,2],0.68),
  toot:hit('kalimba',[3,5],0.67), scoop:hit('shaker',[1,1],0.7),
  pour:hit('marimba',[3,2,1],0.6,4,0.15),
  weld:{layers:[hit('shaker',[1,3],0.5),hit('glock',[5],0.45,5)]}
}
export const TRACKS = {
  title:{file:'audio/title.mp3',loop:true,gain:0.64},
  shop:{file:'audio/shop.mp3',loop:true,gain:0.46},
  build:{file:'audio/build.mp3',loop:true,gain:0.66}
}
