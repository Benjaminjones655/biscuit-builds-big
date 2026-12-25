import { next } from './player.js'
export const RUNS=12
export const PLAYERS={
  careful:next,
  clumsy:(s,r)=>r()<0.22?['a','b','left','right','up','down'][Math.floor(r()*6)]:next(s),
  idle:()=>null
}
export const TARGETS=Object.keys(PLAYERS).map(player=>({
  player,what:player==='idle'?'Waiting cannot build the tower':'Can recover and finish',measure:'finished',
  ...(player==='idle'?{max:0}:{min:1})
}))
