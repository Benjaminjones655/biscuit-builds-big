import { CONTENT, GOODS, PROJECTS, assembly, rotatable, project, surplus, sellCount, value, UNIT, GRADE, STOREY, WIDTH, DEPTH, COLS, LEFT, LOAD, ROOF, POUR_MS,
  blueprint, partArt, stageIndex, current, total, dimensions, landing, choices, loads, remaining, award } from './content.js'
import { MOTOR, PIT, BASEMENT, TOWER, SWING, GUIDE, TOWN } from './layout.js'

const clamp=x=>Math.max(0,Math.min(1,x))
const ease=t=>clamp(t)**2*(3-2*clamp(t))
const mix=(a,b,t)=>a+(b-a)*clamp(t)
const range=(n,fn)=>{for(let i=0;i<n;i++)fn(i)}
const icon=kind=>partArt({kind,x:0})
const digit=n=>'num'+n

// Cache the atlas coordinates supplied by the kit. Only moving pivots need a transform.
const sources=new WeakMap()
// Neutral controller hardware and diagrams keep the load, red A and blueprint in color.
const grayControls=new Set(['hudPlate','padVertical','padHorizontal','padDown','back',
  'tealSpin','tealLeft','tealRight','tealDown','seatMark'])
function painter(ctx,art){
  let cells=sources.get(art)
  if(!cells){cells=new Map();sources.set(art,cells)}
  function cell(k){
    if(!cells.has(k))art.draw({drawImage(...args){cells.set(k,args.slice(0,5))}},k,0,0,{from:'corner'})
    return cells.get(k)
  }
  // Keep the bolts, frame corners and outlines round on both short shelves
  // and large plan cards. Only the flat edges and centre stretch.
  function rim(img,sx,sy,sw,sh,x,y,w,h,k){
    const border=Math.round(sh*(k==='panel'?.245:.21))
    const edge=Math.min(border,Math.floor(Math.min(w,h)*.30),k==='panel'?23:18)
    const dx=[x,x+edge,x+w-edge,x+w],dy=[y,y+edge,y+h-edge,y+h]
    const ax=[sx,sx+border,sx+sw-border,sx+sw],ay=[sy,sy+border,sy+sh-border,sy+sh]
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      if(i===1&&j===1&&k==='frame')continue
      ctx.drawImage(img,ax[i],ay[j],ax[i+1]-ax[i],ay[j+1]-ay[j],
        dx[i],dy[j],dx[i+1]-dx[i],dy[j+1]-dy[j])
    }
  }
  function sprite(k,x,y,w,h,angle=0,alpha=1,flip=false){
    const [img,sx,sy,sw,sh]=cell(k)
    w=Math.max(1,Math.round(w*2));h=Math.max(1,Math.round(h*2))
    const tx=Math.round(2*x),ty=Math.round(2*y)
    const gray=grayControls.has(k)
    if(gray)ctx.filter='grayscale(100%)'
    if(alpha!==1)ctx.globalAlpha=alpha
    if(k==='wall'){
      ctx.drawImage(img,sx+48,sy+29,sw-96,sh-58,tx-Math.round(w/2),ty-Math.round(h/2),w,h)
    }else if((k==='panel'||k==='frame')&&w>1.36*h){
      rim(img,sx,sy,sw,sh,tx-Math.round(w/2),ty-Math.round(h/2),w,h,k)
    }else if(angle||flip){
      ctx.save();ctx.translate(tx,ty)
      if(angle)ctx.rotate(angle)
      if(flip)ctx.scale(-1,1)
      ctx.drawImage(img,sx,sy,sw,sh,-w/2,-h/2,w,h)
      ctx.restore()
    }else ctx.drawImage(img,sx,sy,sw,sh,tx-Math.round(w/2),ty-Math.round(h/2),w,h)
    if(alpha!==1)ctx.globalAlpha=1
    if(gray)ctx.filter='none'
  }
  function fit(k,x,y,w,h,alpha=1,angle=0,flip=false){
    const [,,,a,b]=cell(k),f=Math.min(w/a,h/b)
    sprite(k,x,y,a*f,b*f,angle,alpha,flip)
  }
  // Sample the bottom of a full tile without changing its scale. The same
  // source coordinates remain visible as the wet concrete rises.
  function revealTile(k,x,y,w,h,f=1){
    const [img,sx,sy,sw,sh]=cell(k)
    const px=Math.round(w*2),py=Math.round(h*2),n=Math.round(py*clamp(f))
    if(n)ctx.drawImage(img,sx,sy+sh*(1-n/py),sw,sh*n/py,Math.round(2*x-px/2),Math.round(2*y)-n,px,n)
  }
  function clipArt(k,cx,cy,w,h,ax,ay,aw,ah){
    const [img,sx,sy,sw,sh]=cell(k)
    ctx.drawImage(img,sx+ax*sw,sy+ay*sh,aw*sw,ah*sh,Math.round(2*cx-w),Math.round(2*cy-h),Math.round(w*2),Math.round(h*2))
  }
  return {sprite,fit,revealTile,clipArt}
}

export function draw(ctx,frame){
  const {art,save:s,play:g,time}=frame
  ctx.imageSmoothingEnabled=true
  ctx.imageSmoothingQuality='high'
  const {sprite,fit,revealTile,clipArt}=painter(ctx,art)
  const picture=name=>art.picture(ctx,name)
  const button=(k,x,y,size=18)=>fit(k==='a'?'action':'back',x,y,size,size)
  const index=(n,x,y,h=16)=>fit(digit(n),x,y,h,h)
  function amount(n,x,y,h=15,coin=true){
    const digits=String(Math.max(0,Math.floor(n))).split('')
    const span=(digits.length+1)*h*0.86+(coin?1.12*h:0)
    let left=x-span/2+0.43*h
    for(const d of digits){index(d,left,y,h);left+=h*0.86}
    fit('times',left,y,h*0.68,h*0.68)
    if(coin)fit('coin',left+h*1.05,y,h*1.1,h*1.1)
  }
  function skyline(cx,cy,h){
    const u=h/(ROOF-GRADE+STOREY),left=cx-12*u,base=cy+h/2+GRADE*u
    const {old,fresh}=blueprint('finish','after')
    for(const p of old)if(p.y>=GRADE)piece(p,left,base,u)
    for(const p of fresh)piece(p,left,base,u)
  }
  function town(){
    picture('town')
    fit('logo',180,24,102,50)
    PROJECTS.forEach(({icon},i)=>{
      const x=TOWN.x[i%3],y=TOWN.y[Math.floor(i/3)]
      if(i===g.cursor)sprite('frame',x,y,97,80)
      fit(icon,x,y,76,61)
      if(s.completed.includes(i))fit('tick',x-30,y-23,21,21)
      if(s.jobs[i])fit('plans',x-28,y+21,24,20)
      if(i===g.cursor)button('a',x+34,y+25,24)
    })
    fit('arrow',149,220,16,14)
    fit('arrow',211,220,16,14,1,Math.PI)
    button('a',180,220,20)
  }
  if(frame.screen==='title'){
    picture('payday')
    fit('logo',180,47,206,90)
    fit('townHighrise',180,148,104,111)
    fit('hero',78,152,87,101,1,0,true)
    fit('mayor',282,152,88,101)
    button('a',180,222,22)
    return
  }
  if(s.scene==='town')return town()
  const c=current(s),fx=g.fx||{},age=time-fx.at
  const shake=time-g.shake<190?2*Math.cos((time-g.shake)/20):0
  const review=(x=303,y=224)=>{button('b',x-14,y);fit('plans',x+11,y,29,21)}
  function story(){
    picture('payday')
    const reply=s.beat===1,x=(reply?204:146)+shake
    fit('mayor',80,151,100,107)
    fit(reply?'clapB2':'hero',273,151,105,104)
    fit('balloon',x,56,173,103,1,0,reply)
    if(!s.beat)fit(project(s).icon,x,46,95,66)
    if(reply){fit(assembly(s)?'hook':c.machine,x-16,47,78,49);fit('tick',x+43,48,33,34)}
    if(s.beat===2){amount(c.fee,x-30,46,20);fit('plans',x+43,47,53,41)}
    button('b',40,218);button('a',290,218)
    fit(s.beat===2?'plans':'forward',317,218,27,21)
  }

  // Map a single world rectangle to the plan, actual site or finished elevation.
  function piece(p,left,bottom,u,alpha=1,override=null){
    const k=override||partArt(p),turned=p.turn&&!override&&p.kind!=='pier'
    const x=left+(p.x+p.w/2)*u,y=bottom-(p.y+p.h/2)*u
    if(!override&&k==='mainLine'){
      sprite(k,x,y,(p.w+1.8)*u,p.h*u,0,alpha)
      return
    }
    if(!override&&k==='sideLine'){
      const sign=p.x===0?1:-1
      sprite(k,x+sign*.53*u,y,(p.w+1.35)*u,p.h*u,0,alpha,sign<0)
      return
    }
    if(!override&&k==='sling'&&p.y===GRADE+10){
      // Each pair hangs down from a different part of the cable curve.
      const heights={0:[1.9,5.0],6:[8.4,7.1],10:[6.68,6.68],14:[7.1,8.4],20:[5.0,1.9]}
      const lengths=heights[p.x]||[6,6]
      for(let i=0;i<2;i++){
        const h=lengths[i]*u
        ctx.globalAlpha=alpha
        clipArt('sling',x+(2*i-1)*u,bottom-p.y*u-h/2,.48*u,h,i*.72,0,.28,1)
        ctx.globalAlpha=1
      }
      return
    }
    if(!override&&k==='riprap'){
      sprite(k,x,y-.3*u,p.w*u,(p.h+.6)*u,0,alpha)
      return
    }
    if(!override&&['glass','door','balcony'].includes(p.kind)){
      // The opaque stone backing covers the post and girder seams at the edges.
      clipArt('cladding',x,y,p.w*u+.25,p.h*u+.25,.12,.13,.2,.075)
      if(k==='cladding'){
        // Keep the two stone rails and the side trim at native proportions.
        const w=p.w*u,h=p.h*u,rail=h*.16
        clipArt(k,x,y-h/2+rail/2,w,rail,0,.1,1,.2)
        clipArt(k,x,y,w,h-2*rail+.5,0,.298,1,.53)
        clipArt(k,x,y+h/2-rail/2,w,rail,0,.82,1,.18)
        return
      }
    }
    sprite(k,x,y,(turned?p.h:p.w)*u,(turned?p.w:p.h)*u,turned?Math.PI/2:0,alpha,mirrored(p))
  }
  function mirrored(p){
    return p.kind==='loco'||p.x>=12&&['sideLine','bleacher','jetGate'].includes(p.kind)
  }
  // Present merchandise with its installed proportions, including the stone window rails.
  function product(k,x,y,w,h){
    const [a,b]=dimensions(k,k==='pier'?1:0)
    if(!b)return fit(icon(k),x,y,w,h)
    const u=Math.min(w/a,h/b)
    piece({kind:k,x:0,y:0,w:a,h:b},x-a*u/2,y+b*u/2,u)
  }
  function wetConcrete(save,left,bottom,u,fill=0){
    const width=u*UNIT
    save.partial.forEach((n,i)=>{
      const height=(i===save.x&&fill?fill:n)/POUR_MS*width
      if(height>0)revealTile('slab',left+(i+.5)*width,bottom-save.work[i]*width,width,width,height/width)
    })
  }
  function bank(x,line,w,h){
    const sample=Math.min(.94,.94*w/h)
    clipArt('soilBank',x,line+h/2,w,h,.04,.018,sample,.965)
    const n=Math.max(1,Math.round(w/52)),band=w/n
    for(let i=0;i<n;i++)fit('greenSod',x-w/2+band*(i+.5),line-Math.min(3,band*.067),band+.3,7)
  }
  function ground(left,bottom,u,side){
    const line=bottom-GRADE*u
    for(const sign of [-1,1]){
      const x=sign<0?left-side/2:left+WIDTH*u+side/2
      bank(x,line,side,GRADE*u)
    }
  }
  function model(id,mode,cx,cy,maxW,maxH,live=null){
    const row=current({id})
    if(row.plot){
      const u=Math.min(maxW/26,maxH/(row.top+5))
      const line=cy+(row.top-5)*u/2
      elevation(row,mode,live,cx-12*u,line,u)
      return
    }
    const high=row.stage>=4?ROOF+(row.stage===5?STOREY:0):id==='level'?24:17
    const u=Math.min(maxW/30,maxH/high),left=cx-WIDTH*u/2,base=cy+high*u/2
    const {old,fresh}=blueprint(id,mode,live)
    const after=mode==='after'
    ground(left,base,u,3*u)
    sprite('wall',cx,base-GRADE*u/2,WIDTH*u,GRADE*u,0,0.7)
    for(const p of old)piece(p,left,base,u,after&&row.stage>1?0.54:1)
    for(const p of fresh)piece(p,left,base,u)
    if(id==='pour'&&live)wetConcrete(live,left,base,u)
    // Digging removes precisely the outlined cells. Keep their edges visible in the empty cut.
    if((id==='dig'&&after)||(id==='pour'&&!after&&!live))for(const p of CONTENT[1].parts)piece(p,left,base,u,0.36,'wireline')
    if(id==='level'&&!after)for(const p of fresh)piece(p,left,base,u,0.68,'wireline')

  }
  // Every elevation and live worksite shares the same grade and piece coordinates.
  function elevation(row,mode,live,left,line,u,site=false,party=false){
    const base=line+GRADE*u, end=left+WIDTH*u
    const {old,fresh}=blueprint(row.id,mode,live)
    const stadium=project(row).id==='stadium',after=mode==='after'
    const x=site?180:left+12*u,w=site||party&&project(row).water?360:24*u
    const soil=line+(stadium?4*u:0)
    if(site&&stadium)sprite('wall',x,line+2*u,w,4*u)
    if(site&&project(row).water)clipArt('lagoon',x,line+4,w,8,.2,.24,.6,.14)
    if(project(row).water){
      const h=site||party?240-line:4*u
      sprite('lagoon',x,line+h/2,w,h)
      if(site)bank(left/2,line,left,h)
    }else{
      if(stadium&&site){
        bank(left/2,line,left,240-line)
        bank((end+360)/2,line,360-end,240-line)
      }
      if(!stadium&&row.machine==='dozer'&&after)bank(x,line,w,4*u)
      else {
        const h=site?240-soil:(stadium?1:4)*u
        clipArt('soilBank',x,soil+h/2,w,h,.03,.05,.9,.38)
      }
    }
    const skins=[...old,...fresh].filter(p=>['jetGate','terminalHall','archBase','bleacher','radarBase',
      'stationHall','beaconDoor','redCourse','ivoryCourse'].includes(p.kind))
    for(const p of old){
      if(p.kind==='steel'&&skins.some(q=>q.x<=p.x&&q.x+q.w>=p.x+p.w&&q.y<=p.y&&q.y+q.h>=p.y+p.h))continue
      // Keep the supporting structure legible behind the work in progress.
      const behind=site&&((row.cover&&p.kind==='steel')||
        (row.hanging&&['sideLine','mainLine','sling'].includes(p.kind))||
        (row.id==='runway'&&p.kind==='asphalt'))
      piece(p,left,base,u,behind?(p.kind==='steel'?.27:.49):after&&!party?.57:1)
    }
    for(const p of fresh)if(!(party&&row.id==='train'))piece(p,left,base,u)
    if(!site&&row.removes){
      if(!after)for(const p of fresh)piece(p,left,base,u,.64,'wireline')
      else if(row.id==='bowl')for(const p of row.parts)piece(p,left,base,u,.48,'wireline')
    }
    if(!site&&row.machine==='cement'&&!after){
      for(const p of row.parts)if(!fresh.includes(p))piece(p,left,base,u,.48,'wireline')
      if(live)wetConcrete(live,left,base-row.parts[0].y*u,u)
    }
    return base
  }
  function overview(){
    picture('plan')
    const active=stageIndex(s),i=g.cursor,stages=project(s).stages
    stages.forEach((id,j)=>{
      const x=stages.length===5?GUIDE.stages[j]:180+(j-(stages.length-1)/2)*50
      index(j+1,x,15,15)
      if(j===i)sprite('frame',x+shake,53,stages.length===6?50:60,54)
      model(id,'after',x,53,stages.length===6?43:51,42)
      if(j!==active)fit(j<active?'tick':'lock',x+19,72,14,16)
    })
    model(stages[i],'after',180,145,200,115)
    if(i>0)fit('arrow',54,138,21,19)
    if(i<stages.length-1)fit('arrow',306,138,21,19,1,Math.PI)
    if(i===active){button('b',40,GUIDE.bar);fit('pause-exit',64,GUIDE.bar,20,20);button('a',162,GUIDE.bar);fit('plans',192,GUIDE.bar,40,26)}
    else {button('b',43,GUIDE.bar);fit(i>active?'lock':'tick',180,GUIDE.bar,24,23)}
  }
  function plan(){
    picture('plan')
    const live=s.review?s:null
    const shopPlan=s.review&&s.back==='shop'
    if(shopPlan)tabs(1,false)
    const y=shopPlan?83:69,h=shopPlan?83:110
    index(c.stage,39,shopPlan?53:16,17)
    model(s.id,'before',GUIDE.plan[0],y,122,h,live)
    fit('forward',180+shake,y,26,22)
    model(s.id,'after',GUIDE.plan[1],y,122,h)
    sprite('panel',180,167,302,76)
    fit('cart',61,167,36,33)
    const list=Object.entries(c.order)
    list.forEach(([k,n],i)=>{
      const span=225/list.length,x=86+span*(i+.5)
      amount(n,x,149,13,false)
      if(s.id==='finish'){
        const [w,h]=dimensions(k)
        piece({kind:k,x:0,y:0,w,h},x-w*1.44,175+h*1.44,2.88)
      }else product(k,x,175,Math.min(71,span-9),36)
    })
    button('b',40,GUIDE.bar)
    fit(s.review?(s.back==='site'?'site':'cart'):'plans',65,GUIDE.bar,29,21)
    if(s.fromTabs&&s.review){
      fit('arrow',160,GUIDE.bar,18,14);fit('arrow',200,GUIDE.bar,18,14,1,Math.PI)
    }else if(s.review){
      fit('arrow',113,GUIDE.bar,15,14);fit('pause-exit',132,GUIDE.bar,19,19)
      fit('arrow',166,GUIDE.bar,14,14,1,Math.PI/2);fit('shopFront',186,GUIDE.bar,21,20)
      if(shopPlan){fit('arrow',216,GUIDE.bar,14,14,1,Math.PI);fit('site',237,GUIDE.bar,19,19)}
    }
    button('a',268,GUIDE.bar)
    fit('forward',292,GUIDE.bar,19,15)
    fit(s.back==='site'?'site':'cart',318,GUIDE.bar,24,21)
  }
  function tabs(active,focus){
    for(let i=0;i<3;i++){
      const x=81+99*i,t=i===active
      sprite('panel',x,21,94,35,0,t?1:.58)
      if(t)sprite('frame',x+(focus?shake:0),21,98,37)
      if(t&&focus)button('a',x-30,21,17)
      fit(['shopFront','plans','site'][i],x+(i===2?13:0),21,39,27)
      if(i===2)fit('forward',x-10,21,19,18)
    }
  }
  function shop(){
    picture('plan')
    const focus=g.tab>=0
    tabs(focus?g.tab:0,focus)
    fit('pig',57,54,35,25)
    amount(s.coins,116,54,16)
    const selling=g.cart&&g.refund>=0
    const canReturn=c.sells.some(k=>sellCount(s,k))
    fit('cart',selling?211:250,54,39,25)
    const list=c.sells,n=list.length,dy=141/n
    const shelf=i=>68+dy*(i+.5)
    const cartY=shelf
    list.forEach((k,i)=>{
      const y=shelf(i),selected=!focus&&!g.cart&&i===g.cursor
      const x=selected?99+shake:99
      sprite('panel',x,y,139,dy-1,0,selected?1:.58)
      if(selected)sprite('frame',x,y,143,dy+2)
      if(GOODS[k].pack>1)amount(GOODS[k].pack,x-46,y,11,false)
      product(k,x-13,y,42,dy-3)
      amount(GOODS[k].price,x+38,y,12)
      if(selected)button('a',x-69,y,18)
      const count=remaining(s,k)
      const cy=cartY(i)
      if(!count){
        // A rented machine already in service is present but cannot be sold twice.
        if(!assembly(s)&&s.stock[k]){
          product(k,235,cy,37,dy-3)
          fit('tick',276,cy,17,16)
        }
        return
      }
      const selectedCart=g.cart&&g.refund===i
      sprite('hudPlate',253,cy,136,dy-1,0,selectedCart?1:.55)
      if(selectedCart){
        sprite('frame',252,cy,141,dy+2)
        button('a',191,cy,16)
        fit('discard',207,cy,15,15)
        fit('forward',248,53,23,18,1,Math.PI)
        amount(value(k,sellCount(s,k)),294,54,15)
      }
      product(k,235,cy,37,dy-3)
      amount(count,276,cy,13,false)
    })
    if(age<310&&fx.k){
      const t=fx.type==='buy'?age/310:1-age/310,i=list.indexOf(fx.k)
      product(fx.k,mix(91,229,t),mix(shelf(i),cartY(i),t)-24*Math.sin(t*Math.PI),38,22)
    }
    if(!focus){
      if(!g.cart){
        fit('arrow',42,223,15,14,1,Math.PI/2);fit('shopFront',64,223,23,20)
        fit('tealRight',120,223,16,14);fit(canReturn?'cart':'site',146,223,26,21)
        if(canReturn){
          fit('tealRight',186,223,16,14);fit('site',211,223,24,20)
          fit('tealRight',179,shelf(g.cursor),16,14)
        }
      }else{
        fit('tealLeft',40,223,16,14);fit('shopFront',63,223,22,20)
        button('a',117,223,17);fit('discard',138,223,17,17)
        fit('tealRight',198,223,16,14);fit('site',222,223,23,20)
      }
    }else{
      fit('arrow',54,223,15,14);fit('arrow',84,223,15,14,1,Math.PI)
      fit('arrow',146,223,15,14,1,-Math.PI/2);fit(g.tab===2?'cart':'shopFront',170,223,25,20)
    }
    review(309,222)
  }
  // Move in on the completed project once the ribbon is down. The builders
  // stay at the ceremony while the field, railway or bay fills the view.
  function opening(t,zoom){
    const id=s.id,night=id==='beacon'?ease((t-1100)/1650):0
    const u=mix(Math.min(9,125/c.top),Math.min(13.2,181/c.top),zoom)
    const line=mix(141,id==='field'?190:208,zoom),left=180-12*u
    if(night)sprite('nightBay',180,line/2,361,line+2,0,night)
    elevation(c,'after',null,left,line,u,false,true)
    if(project(c).water&&zoom<1){
      // Keep the ribbon party on the near shore as the camera moves toward the bay.
      const edge=Math.round(350+130*zoom)
      if(edge<480)art.picture({drawImage(img){
        ctx.drawImage(img,0,edge,720,480-edge,0,edge,720,480-edge)
      }},'payday')
    }
    if(id==='beacon'){
      // The vessel catches the beam as it approaches the rocky point.
      const phase=Math.max(0,t-2050)%8500
      const turn=ease((phase-3650)/850)
      const x=386-129*ease(phase/3900)+129*ease((phase-4340)/3740)
      const lamp=line-29.5*u
      const lit=ease((t-1960)/720)
      const angle=(phase-3900)*Math.PI*4/8500
      const reach=182*Math.cos(angle)
      const slope=.13+1.03*ease((phase-2870)/840)*(1-ease((phase-4380)/760))
      if(lit){
        sprite('lightRay',180+reach*Math.cos(slope)/2,lamp+Math.abs(reach)*Math.sin(slope)/2,
          Math.abs(reach),50,reach<0?-slope:slope,.78*lit,reach<0)
        fit('lampBulb',180,lamp,24,24,lit)
        fit('glints',180,lamp,45,43,lit*.81,angle/3)
      }
      const y=line-12
      sprite('ferry',x,y,48*(.42+.58*Math.abs(Math.cos(turn*Math.PI))),34,.02*Math.sin(t/200),lit,turn>.5)
      if(phase>3440&&phase<4670)fit('glints',x,y-25,32,31,Math.sin((phase-3440)/1230*Math.PI),phase/400)
    }else if(id==='roadway'&&t){
      const road=line-10*u
      for(const d of [-1,1])sprite('roadDeck',180+d*18*u,road+u,12*u,2*u)
      for(let j=0;j<4;j++){
        const d=j%2?-1:1
        const f=((t-600)/([4900,5700,4900,5700][j])+j*.25+1)%1
        fit(d>0?'townAuto':'sunAuto',180+420*d*(f-.5),road-(d>0?9:7),d>0?31:24,d>0?19:15,zoom)
      }
      fit('ferry',390-420*(t%11500)/11500,line-9,46,30,zoom)
    }else if(id==='train'){
      // Reverse to the first platform, wait for boarding, then shuttle.
      const phase=Math.max(0,t-2500)%12000
      const dx=t<2500?-7*ease((t-650)/1850):-7+14*ease((phase-2100)/3500)-14*ease((phase-8100)/3500)
      const base=line-4*u,origin=180+dx*u
      const right=phase>=6000
      const local=phase%6000
      for(const p of c.parts)piece(p,left+dx*u,line+GRADE*u,u)
      if(t>2140&&local<2240){
        for(let i=0;i<3;i++){
          const f=clamp((local-430*i)/1120)
          const from=right?218-i*13:139+i*13
          const door=origin-2*u
          const pose=f>0&&f<1?[1,0,2,0][Math.floor(t/110)%4]:0
          fit('board'+pose,mix(from,door,ease(f)),base-13-6*ease((f-.72)/.28),27,26,1-ease((f-.85)/.15),0,from>door)
        }
      }
      if(t>440)for(let i=0;i<4;i++){
        const f=(t/1170+i/4)%1
        fit('puff',origin+3*u-f*21,base-2.85*u-32*f,10+19*f,9+20*f,1-f)
      }
    }else if(id==='control-tower'&&t){
      for(const d of [-1,1])for(let i=0;i<5;i++)sprite('runStrip',180+d*(14+4*i)*u,line-u,4*u+.4,2*u,0,zoom)
      const f=Math.max(0,t-850)%6200/6200
      const rise=ease((f-.53)/.43)
      const x=-45+464*(.3*f+.7*f*f)
      const y=line-2*u-21-137*rise
      fit('plane',x,y,90,43,1,-.39*ease((f-.38)/.25))
      if(f>.42&&f<.75)fit('puff',x-40,y+13,23,14,1-ease((f-.42)/.33))
    }else if(id==='field'&&t){
      const phase=Math.max(0,t-3750)%6500
      const goal=phase>4280
      for(const d of [-1,1]){
        const x=180+d*8*u
        for(let j=0;j<6;j++){
          const a=clamp((t-2050-230*j)/170)
          if(a)for(let r=0;r<2;r++){
            ctx.globalAlpha=a
            clipArt(goal&&Math.floor(phase/290)%2?'fans':'crowd',x+(j-2.5)*1.26*u,
              line-(10.9-r*2.7)*u,1.29*u,3.25*u,j/6,0,1/6,1)
            ctx.globalAlpha=1
          }
        }
        fit('glints',180+d*10*u,line-16*u,43,44,.55+.31*Math.cos(t/220),t/475)
      }
      index(goal?1:0,165,line-4.2*u,15);index(0,195,line-4.2*u,15)
      const grass=line+8
      sprite('pitchTurf',180,grass,322,52,0,zoom)
      for(const d of [-1,1])fit('net',180+d*131,grass-15,50,38,zoom,0,d<0)
      const x=phase<1350?mix(137,215,phase/1350):phase<2820?mix(215,143,(phase-1350)/1470):
        mix(143,305,ease((phase-2820)/1460))
      const hop=phase<1350?phase/1350:phase<2820?(phase-1350)/1470:clamp((phase-2820)/1460)
      fit('kickRed'+(phase<280||Math.abs(phase-2820)<240?1:0),118+12*Math.sin(phase/880),grass-17,42,39,zoom)
      fit('kickBlue'+(Math.abs(phase-1350)<230?1:0),237+10*Math.cos(phase/790),grass-18,39,41,zoom)
      fit('football',x,grass-6-33*Math.sin(hop*Math.PI),15,15,zoom,phase/145)
      if(goal)fit('glints',304,grass-19,48,46,1,phase/300)
    }
  }
  function celebration(){
    picture('payday')
    const cut=s.scene==='reveal',t=cut?g.age:0
    const zoom=c.plot?ease((t-1450)/950):0
    if(!c.plot)skyline(180,85,144)
    else opening(t,zoom)
    if(cut&&zoom<1){
      for(let i=0;i<6;i++){
        const u=(t-260-i*350)%2400/1160
        if(u<0||u>=1)continue
        const x=i%2?284+(i%3-1)*23:74+(i%3-1)*25
        const y=40+i%3*28
        const size=90*ease(u/.55)*(1-zoom)
        fit(['fireGold','fireBlue','fireRose'][i%3],x,y,size,size,1-ease((u-.54)/.46),.24*u)
        for(let j=0;j<7;j++){
          const ang=j*6.283/7+i,r=56*u
          fit('glints',x+Math.cos(ang)*r,y+Math.sin(ang)*r+17*u*u,11,11,(1-zoom)*Math.sin(Math.PI*u),ang+u)
        }
      }
    }
    // Change hand, wing and instrument poses on the beat. Feet stay planted.
    const beat=Math.floor(t/240)%12
    const pose=beat>=8?2:beat%2
    fit('playM'+pose,180,190,108,52,1-zoom)
    fit('clapD'+pose,283,172,77,81,1-zoom)
    if(t<520)fit('scissorBeaver',94+19*Math.sin(Math.PI*t/520),174,98,86)
    else fit('clapB'+pose,78,171,94,84,1-zoom,0,true)
    if(t<165)fit('ribbon',180,161,210,55)
    else if(t<910){
      const split=ease((t-165)/745)
      for(let j=0;j<2;j++)clipArt('cutRibbon',180+(j*2-1)*(52+70*split),161+104*split*split,104,36,j*.5,0,.5,1)
      fit('spark',179,152,49,49,1-split,t/170)
    }
    if(!cut||t>1500){
      button('a',cut?281:163,222)
      fit(cut?'pause-exit':'ribbon',cut?309:198,222,cut?24:41,22)
    }
  }
  function payday(){
    picture('payday')
    const walk=clamp(g.age/960),step=Math.floor(g.age/115)%4
    const count=Math.min(award(s),Math.floor(Math.max(0,g.age-1040)/65))
    const x=mix(363,263,walk),face=walk<1?[0,1,2,1][step]:3
    const duck='duckWalk-'+face
    if(walk<1)fit(duck,x,142,86,111)
    else{
      fit('patron',x,143,110,119)
      model(s.id,'after',x-9,165,54,30)
    }
    fit(count>0?'banker-1':'banker-0',91,143,103,110)
    sprite('panel',91,51,115,54)
    amount(s.bank+count,91,51,18)
    if(walk===1){
      sprite('panel',262,51,114,54)
      amount(award(s)-count,262,51,18)
      if(count<award(s))fit('forward',178,51,35,24,1,Math.PI)
      else fit('tick',178,51,30,27)
    }
    const extra=surplus(s)
    if(extra){
      sprite('panel',99,218,144,35)
      button('b',43,218,17);fit('cart',67,218,24,20)
      fit('forward',90,218,16,13)
      amount(extra,130,218,14)
    }
    button('a',286,217)
    fit('forward',315,217,26,21)
  }
  function siteBase(left,u,line){
    // Crop scenery at the horizon. All soil edges are placed on the actual cut,
    // so a painted grass line can never span the hole or overlap a truck.
    art.picture({drawImage(img){
      const h=Math.min(300,Math.round(2*line))
      ctx.drawImage(img,0,300-h,720,h,0,0,720,Math.round(2*line))
    }},'upper')
    if(c.plot)return elevation(c,'before',s,left,line,u,true)
    const bottom=line+GRADE*u,end=left+WIDTH*u
    for(const [x,w] of [[0,left],[end,360-end]]){
      if(line>=240)continue
      bank(x+w/2,line,w,Math.max(240-line,GRADE*u))
    }
    if(line<240){
      sprite('wall',(left+end)/2,line+GRADE*u/2,end-left,GRADE*u)
      if(bottom<240)clipArt('soilBank',(left+end)/2,(bottom+240)/2,end-left,240-bottom,.02,.79,.96,.16)
    }
    const {old,fresh}=blueprint(s.id,'before',s)
    for(const p of old)if(bottom-p.y*u<290){
      const behind=s.id==='finish'&&p.y>=GRADE
      piece(p,left,bottom,u,behind?.26:1)
    }
    for(const p of fresh)piece(p,left,bottom,u)
    return bottom
  }
  function prompts(k,top=false){
    const y=top?17:225
    button('a',37,y,18)
    product(k,62,y,28,21)
    review(308,y)
    if(top){
      fit('arrow',164,y,17,15,1,-Math.PI/2)
      fit('shopFront',190,y,27,23)
    }
    if(g.queue)fit('glints',g.queue==='b'?288:49,y,14,14)
  }
  function excavator (cx,y,travel,tilt,line) {
    const m=g.motion, moving=m?.kind==='drive'
    const t=m?.kind==='dig'?m.elapsed:0
    const turn=moving && m.turn?clamp(m.elapsed/m.turn):1
    const dir=moving && turn>=0.5?m.dir:s.dir
    const rotation=Math.abs(Math.cos(turn*Math.PI))
    const yaw=0.55+0.45*rotation
    const reach=ease(t/235), cut=ease((t-235)/185)
    const lift=ease((t-420)/230), fold=ease((t-680)/320)
    const wave=age<380 && ['up','down'].includes(fx.type)?Math.sin(age/120)*(fx.type==='up'?-6:6):0
    const rolling=moving?Math.sin(travel*Math.PI):0
    const rock=Math.sin(travel*Math.PI*6)*rolling
    const x=cx+shake-dir*(4+2*reach-2*fold)*Math.abs(2*turn-1)
    const pitch=tilt+dir*(cut-lift)*0.085
    const deck=y-6+rock
    if (moving && rolling>0.15) {
      fit('puff',x-dir*(13+9*travel),y-3-6*travel,16,11,0.82*rolling)
    }
    sprite('crawler',x,deck,31,11,pitch)
    range(4,j=>{
      const dx=(j-1.5)*6.6
      sprite('roller',x+dx,deck+dx*pitch,7,7,travel*dir*10)
    })
    sprite('cabBody',x,y-21+rock,29*yaw,24,pitch,1,dir<0)
    const base=[x+dir*10*rotation,y-15+pitch*dir*10+rock]
    const extension=30+5*reach-24*cut+21*lift-2*fold
    const tip=[Math.min(332,x+dir*extension*rotation),y-17+13*reach+11*cut-35*lift+11*fold+wave+rock]
    const dx=tip[0]-base[0], dy=tip[1]-base[1]
    const dist=Math.max(1,Math.hypot(dx,dy)), a=(dist*dist+20*20-22*22)/(2*dist)
    const b=Math.sqrt(Math.max(0,20*20-a*a))
    const elbow=[base[0]+(a*dx+dir*rotation*b*dy)/dist,base[1]+(a*dy-dir*rotation*b*dx)/dist]
    function arm (part,p,q) {
      const angle=Math.atan2(q[1]-p[1],q[0]-p[0])
      sprite(part,(p[0]+q[0])/2,(p[1]+q[1])/2,Math.hypot(q[0]-p[0],q[1]-p[1])+5,8,angle)
    }
    arm('boom',base,elbow)
    arm('link',elbow,tip)
    const curl=dir*(0.4*reach-1.25*cut+1.3*ease((t-630)/105)-0.45*fold)
    const bx=Math.min(332,tip[0]-dir*2-4*Math.sin(curl)), by=tip[1]+4*Math.cos(curl)
    sprite('bucket',bx,by,15*yaw,14,curl,1,dir<0)
    if (t>=MOTOR.bite && t<MOTOR.handoff) {
      const p=clamp((t-MOTOR.lift)/(MOTOR.handoff-MOTOR.lift))
      const px=mix(bx-dir*3,PIT.truck+6,p)
      const py=mix(by-2,line-23,p)-Math.min(37,by*0.68)*Math.sin(Math.PI*p)
      fit('soil',px,Math.max(7,py),16,12,1,p*3)
      const burst=clamp((t-MOTOR.bite)/285)
      range(5,j=>{
        const r=j/4-0.5
        fit('soil',cx+43*r*burst,y+5-(11+4*(j%3))*Math.sin(burst*Math.PI),8,6,1-burst,j+burst*4)
      })
      fit('puff',cx-dir*11,y-8*burst,25,15,1-burst)
    }
  }
  function concretePump(tx,x,line,floor){
    const wag=age<320&&['up','down'].includes(fx.type)?Math.sin(age/100)*(fx.type==='up'?-6:6):0
    const root=tx+20,base=line-25,reach=x-root
    // Two linked folds, four rigid arms. Each pair opens as the hose travels
    // farther across the cut. The line and the hinge caps are separate art.
    const dx=reach/4,rise=Math.sqrt(Math.max(20*20,54*54-dx*dx))
    const joints=[[root,base],[root+dx,base-rise],[root+2*dx,base-6],
      [root+3*dx,base-rise-4+wag*.4],[x,base-7+wag]]
    for(let j=1;j<joints.length;j++){
      const [a,b]=joints[j-1],[c,d]=joints[j]
      sprite('pumpArm',(a+c)/2,(b+d)/2,Math.hypot(c-a,d-b)+4,8,Math.atan2(d-b,c-a))
    }
    fit('pump',tx,line-17,58,34)
    const end=joints[4][1]
    const sway=drivingHose()
    sprite('nozzle',x+sway/2,end+12,6,25,-Math.atan2(sway,24))
    for(const [a,b] of joints)fit('hinge',a,b,10,10)
    if(!g.pouring)return
    // Repeat the wet stream at a fixed scale and crop its last segment.
    const top=end+23,span=Math.max(0,floor-top),offset=(time/6)%24
    for(let y=top-offset;y<floor;y+=24){
      const start=Math.max(y,top),length=Math.min(floor,y+24)-start
      if(length>0.5)clipArt('wetMix',x,start+length/2,6,length,.09,.1+.62*(start-y)/24,.82,.62*length/24)
    }
    if(span>2)fit('puff',x,floor-2,17,9,.58+.2*Math.sin(time/49))
    function drivingHose(){
      const m=g.motion
      return m? -m.dir*6*Math.sin(Math.PI*m.elapsed/m.duration):0
    }
  }
  function earth(){
    const level=c.machine==='dozer',pour=c.machine==='cement',pave=c.machine==='paver'
    const {left,scale:u,truck}=PIT, w=4*u
    const spread=c.machine==='tipper'
    const line=pave||spread?157:level?110:s.id==='apron'?173:c.plot?139:PIT.ground,base=siteBase(left,u,line)
    const bottom=c.plot&&pour?base-c.parts[0].y*u:base
    const col=i=>left+(i+.5)*w
    const height=i=>level?line-w*(c.target[i]-s.work[i]):line+w*s.work[i]
    const m=g.motion,driving=m?.kind==='drive',t=m?.kind==='dig'?m.elapsed:0
    const travel=driving?clamp((m.elapsed-m.turn)/MOTOR.drive):0
    const x=driving?mix(col(m.from),col(m.to),ease(travel)):col(s.x)
    if(pave||spread){
      for(const p of c.parts)if(!s.work[p.x/UNIT])piece(p,left,base,u,.55,'wireline')
      if(!s.work[s.x])sprite('frame',x,line-1.5*u,w+2,3*u+2)
      const dir=driving?m.dir:s.dir
      const stroke=Math.sin(Math.PI*clamp(t/MOTOR.dig))
      const done=driving?mix(s.work[m.from],s.work[m.to],travel):t?ease(t/MOTOR.bite):s.work[s.x]
      const y=line-u*(pave?2.6-.6*done:1.2*done)
      if(spread){
        const tilt=ease(t/320)*(1-ease((t-510)/340))
        fit('tipper',x+shake-dir*(11+7*tilt),y-15,44,30,1,-dir*.15*tilt,dir>0)
        if(tilt)range(5,i=>{
          const f=(t/280+i*.2)%1
          fit('asphalt',x+dir*(i*4-9),y-20+19*f*f,11,8,tilt,f*2)
        })
      }else fit('paver',x+shake+dir*stroke*8,y-15,37,31,1,0,dir>0)
      if(t>120)fit('puff',x-dir*12,y-6,27,16,stroke)
      if(!t&&!driving&&s.work[s.x]&&!g.finish){
        const d=s.work.slice(s.x+1).includes(0)?1:-1
        fit('arrow',x+d*28,y-16,17,15,1,d>0?Math.PI:0)
      }
      prompts(c.machine,true)
      return
    }
    if(pour){
      for(const p of c.parts)if(p.y>=(c.plot?c.parts[0].y:0)+s.work[p.x/UNIT]*UNIT)piece(p,left,base,u,0.38,'wireline')
    }else{
      if(level)range(24,i=>sprite('dash',left+4.5+i*u,line,6,2))
      // Grass borders the undisturbed banks. Movable soil has no extra seam.
    }
    const target=driving&&travel>.5?m.to:s.x
    if(s.work[target]<c.target[target]&&!m?.bit){
      const y=pour?bottom-w*(s.work[target]+.5):height(target)+w/2
      sprite('frame',col(target),y,w+1,w+1,0,driving?.62:1)
    }
    const crew=g.crew,elapsed=time-crew?.at
    const full=crew?.full&&elapsed<(pour?790:1000)
    const roll=full?clamp((elapsed-(pour?330:540))/460):0
    const tx=pour?truck:truck-93*Math.sin(Math.PI*roll)
    const empty=!loads(s)&&!full
    if(empty)fit('cart',truck,line-20,49,38)
    else if(pour){
      wetConcrete(s,left,bottom,u,g.pouring?g.fill:0)
      if(s.id==='apron')bank(left/2,bottom-w,left,240-bottom+w)
      concretePump(tx,x,s.id==='apron'?bottom-w:line,bottom-w*(s.work[s.x]+(g.fill||0)/POUR_MS))
      if(elapsed<550)fit('raker',col(crew.x),bottom-crew.stage*w-11,32,22)
    }else{
      const hauled=(full&&roll<.5?LOAD:total(s.work)%LOAD)-(m?.bit&&t<MOTOR.handoff?1:0)
      fit('dirtTruck',tx,line-12,42,25)
      range(hauled,i=>fit('soil',tx+2+i%3*6,line-18-3.5*Math.floor(i/3),9,6))
    }
    if(!pour){
      let y=height(s.x),tilt=0
      if(driving){
        const delta=height(m.to)-y
        const slope=delta<0?ease(travel/.6):ease((travel-.4)/.6)
        y+=delta*slope-2*Math.sin(travel*Math.PI)
        tilt=m.dir*Math.sign(delta)*.23*Math.sin(slope*Math.PI)
      }else if(m?.bit)y-=w*(1-ease((t-MOTOR.bite)/355))
      if(level){
        const dir=driving&&m.elapsed>m.turn/2?m.dir:s.dir
        const push=Math.sin(Math.PI*clamp(t/720)),dx=dir*(-5+push*6)
        const wobble=Math.sin(travel*Math.PI*5)
        fit('tractor',x+dx+shake,y-13+wobble,28,27,1,tilt,dir<0)
        const blade=age<380&&['up','down'].includes(fx.type)?Math.sin(age/120)*(fx.type==='up'?-6:5):0
        sprite('blade',x+dx+dir*15,y-6+7*push+blade,12,15,.24*dir*push,1,dir<0)
        if(t>180&&t<940){
          const p=clamp((t-400)/530)
          fit('soil',mix(x+dir*14,truck+6,p),mix(y-1,line-19,p)-40*Math.sin(Math.PI*p),20,11,1,p*4)
          fit('puff',x+dir*10,y-5,31,22,1-p)
        }
      }else excavator(x,y,travel,tilt,line)
    }
    if(!m&&s.work[s.x]===c.target[s.x]&&!g.finish){
      const d=s.work.some((v,i)=>i>s.x&&v<c.target[i])?1:-1
      fit('arrow',x+d*26,pour?57:Math.max(18,height(s.x)-20),16,13,1,d>0?Math.PI:0)
    }
    prompts(empty?'cart':level?'dozer':pour?'cement':'scoopIcon',true)
  }
  function yard(){
    const list=choices(s),columns=Math.min(4,list.length)
    sprite('panel',180,118,302,list.length>4?154:104)
    list.forEach((k,i)=>{
      const x=180+(i%columns-(columns-1)/2)*(250/columns)
      const y=list.length>4?83+68*Math.floor(i/4):114
      if(i===g.cursor)sprite('frame',x+shake,y,58,61)
      product(k,x,y-6,43,30)
      if(k!=='cart')amount(remaining(s,k),x,y+16,12,false)
      if(i===g.cursor)button('a',x+22,y+20,16)
    })
    button('b',43,220);fit('site',65,220,21,21)
  }
  // The badges describe the load on this hook, including its current orientation.
  function controls(lift){
    const y=220,k=s.hook,loaded=!!k,reload=s.last&&remaining(s,s.last)>0
    const [w,h]=dimensions(k,s.turn)
    const miniature=(x,cy,mw,mh)=>{
      if(!loaded)return fit('hook',x,cy,mw,mh)
      const scale=Math.min(mw/w,mh/h)
      if(k==='pier'&&!s.turn)return sprite(k,x,cy,h*scale,w*scale,-Math.PI/2)
      const item={kind:k,w,h,turn:s.turn,x:s.x,y:0}
      piece(item,x-(s.x+w/2)*scale,cy+h*scale/2,scale)
    }
    const stockIcon=x=>{
      const item=c.sells.find(k=>remaining(s,k)>0)||'cart'
      product(item,x,y-4,23,12)
      fit('rack',x,y+7,32,13)
    }
    const blink=fx.type==='aim'&&age<155
    const horizontal=blink&&['left','right'].includes(fx.button)
    const vertical=blink&&!horizontal
    const turnable=rotatable(k)
    // A non-rotating load uses the left edge to exchange pieces.
    if(lift||turnable||!loaded){
      sprite('hudPlate',55,y,79,36)
      fit(lift||turnable?'padVertical':'padDown',38,y,vertical?29:25,27)
      if(turnable)fit('tealSpin',72,y,24,24,1,g.car?.turn*Math.PI/2||0)
      else if(lift){
        fit('tealDown',72,y-7,12,12,1,Math.PI)
        fit('tealDown',72,y+7,12,12)
      }else stockIcon(72)
    }else{
      sprite('hudPlate',55,y,79,36)
      fit('tealLeft',37,y,20,18)
      stockIcon(69)
    }
    sprite('hudPlate',149,y,105,36)
    fit('padHorizontal',117,y,horizontal?28:24,27)
    fit('tealLeft',139,y,13,13)
    miniature(164+(horizontal?(fx.button==='left'?-3:3):0),y,26,19)
    fit('tealRight',188,y,13,13)
    sprite('hudPlate',245,y,83,36)
    button('a',221,y,21)
    if(loaded){
      const f=ease((g.age%1500-260)/690)
      fit('tealDown',241,y,13,14)
      fit('seatMark',263,y+8,28,9)
      miniature(263,y-7+10*f,23,10)
    }else if(reload)product(s.last,258,y,33,19)
    else stockIcon(257)
    sprite('hudPlate',317,y,57,36)
    button('b',306,y,17);fit('plans',328,y,23,21)
  }
  // Track the highest load while keeping every lower unfinished slot on screen.
  // Only zoom out when one stack gets too far ahead to fit at normal scale.
  function towerView(built){
    let low=ROOF,high=GRADE
    c.parts.forEach((p,i)=>{
      if(built.includes(i))high=Math.max(high,p.y+p.h)
      else low=Math.min(low,p.y)
    })
    const top=Math.min(ROOF,high+STOREY)
    const u=Math.min(TOWER.scale,148/Math.max(1,top-low))
    return {u,line:Math.max(TOWER.ground,48+(top-GRADE)*u)}
  }
  function crane(){
    const underground=s.id==='parking',lift=s.id==='finish'
    const welding=g.weld,elapsed=time-welding?.at,base=TOWER.ground
    const high=s.built.reduce((max,i)=>Math.max(max,c.parts[i].y+c.parts[i].h),GRADE)
    let u=underground?8.35:lift?6.05:Math.min(8,148/c.top)
    let line=underground?BASEMENT.ground:lift?200:base
    if(s.id==='structure'){
      const view=towerView(s.built)
      const from=welding&&elapsed<460?towerView(s.built.slice(0,-1)):view
      const t=from===view?1:ease(elapsed/460)
      u=mix(from.u,view.u,t);line=mix(from.line,view.line,t)
    }
    const left=underground?BASEMENT.left:c.plot?218-WIDTH*u/2:224-WIDTH*u/2
    const truck=underground?BASEMENT.truck:left-64
    const bottom=siteBase(left,u,line),mast=left-16,yardY=underground?line:lift?174:159-30*clamp((line-base)/93)
    const surface=Math.min(line,240)
    if(!underground){
      if(lift)for(let y=218;y>150;y-=39)sprite('mast',mast,y,24,42)
      sprite('rack',mast-45,yardY+17,99,42)
    }
    const stock=c.sells.filter(k=>remaining(s,k)>0)
    const markers=stock.length?stock:['cart']
    markers.forEach((k,i)=>{
      const x=truck+(i-(markers.length-1)/2)*Math.min(28,63/markers.length)
      product(k,x,yardY-11,Math.min(29,64/markers.length),19)
    })
    if(!s.hook&&!g.swing&&s.scene!=='yard'){
      fit('tealLeft',truck-(lift?0:9),yardY-33,19,16)
      if(!lift)fit('tealDown',truck+10,yardY-33,16,15)
    }
    for(let i=0;i<c.parts.length;i++){
      if(s.built.includes(i))continue
      const p=c.parts[i]
      if(!c.plot&&!lift&&p.y>high+4)continue
      const py=bottom-(p.y+p.h)*u
      if(!lift&&py<31)continue
      if(c.plot)piece(p,left,bottom,u,.21)
      piece(p,left,bottom,u,lift?.76:c.plot?.46:.26,'wireline')
    }
    const [w,h]=dimensions(s.hook,s.turn)
    const travel=s.scene==='yard'?1:g.swing?ease(g.swing/SWING):ease((g.returning||0)/290)
    const position=g.car||{x:s.x+w/2,y:s.y+(h||6)/2,turn:s.turn}
    const span=Math.cos(travel*Math.PI)
    const center=mast+span*(span<0?mast-truck:left+position.x*u-mast)
    if(!lift){
      for(let y=surface-20;y>0;y-=39)sprite('mast',mast,y,24,42)
      const len=span*(span<0?74:218)
      range(3,i=>sprite('truss',mast+len*(i+.5)/3,9,Math.abs(len)/3+2,13))
      fit('cab',mast,23,52,46,1,0,span<0)
    }
    const liftY=mix(bottom-position.y*u,yardY-42,travel)
    const drop=g.drop
    // A queued release and repeat taps get feedback while the trolley catches up.
    if(drop&&!drop.elapsed)fit('glints',48,213,18,18)
    if(fx.type==='aim'&&age<165&&!drop){
      const angle={left:0,right:Math.PI,up:Math.PI/2,down:-Math.PI/2}[fx.button]
      fit('tealLeft',center,lift?Math.max(10,liftY-h*u/2-8):29,13,11,1-age/165,angle)
    }
    const spin=position.turn*Math.PI/2
    const [sw,sh]=dimensions(s.hook)
    const half=(Math.abs(Math.sin(spin))*sw+Math.abs(Math.cos(spin))*sh)*u/2
    let top=lift?liftY-half:32
    if(s.hook){
      const p=landing(s),target=bottom-(p.y+h)*u
      if(drop){
        const t=drop.returning?(690-drop.elapsed)/(690-drop.duration):drop.elapsed/drop.duration
        if(lift&&drop.returning)top-=10*Math.sin(t*Math.PI)
        else top=mix(top,target,ease(t))
      }
      if(!travel&&!lift){
        // Follow the trolley across every half-block, even at a wrong position.
        piece({...p,x:(center-left)/u-w/2},left,bottom,u,1,'wireline')
      }
      const rock=drop?.returning?.08*Math.sin(drop.elapsed/25):0
      if(lift){
        piece({...p,kind:s.hook,x:0,y:0},center+shake-w*u/2,top+h*u,u)
        if(drop)fit('spark',center,top,23,23,1,drop.elapsed/40)
      }else{
        const carried={kind:s.hook,x:s.x}
        if(s.hook==='pier')sprite('pier',center+shake,top+half,sh*u,sw*u,spin+rock-Math.PI/2)
        else sprite(partArt(carried),center+shake,top+half,sw*u,sh*u,spin+rock,1,mirrored(carried))
        const dx=(Math.abs(Math.cos(spin))*sw+Math.abs(Math.sin(spin))*sh)*u*.42
        for(const d of [-1,1])sprite('cable',center+d*dx/2,top-5,1.8,Math.hypot(dx,11),-d*Math.atan2(dx,11))
      }
    }
    if(lift){
      const platform=Math.min(202,liftY+(s.hook?half+12:0))
      const side=s.hook?Math.max(17,u*w/2):17
      for(const d of [-1,1])sprite('cable',center+d*side,platform/2,1.1,platform)
      if(side>19)sprite('trimmer',center,platform+6,side*2+2,5)
      fit('lift',center,platform,38,27)
      if(s.hook&&!travel&&!drop){
        if(s.y<(s.hook==='crown'?ROOF:ROOF-h))fit('tealDown',center+side+10,liftY-7,13,12,1,Math.PI)
        if(s.y>GRADE)fit('tealDown',center+side+10,liftY+7,13,12)
      }
    }else{
      const knot=top-(s.hook?10:0)
      sprite('cable',center,knot/2,2,knot)
      fit('hook',center,knot-6,9,16)
      fit('trolley',center,10,18,11)
    }
    if(welding&&elapsed<970){
      const x=left+(welding.x+welding.w/2)*u,y=bottom-welding.y*u
      const t=ease(Math.min(elapsed/320,(970-elapsed)/280))
      for(const d of [-1,1]){
        const px=mix(d<0?left+4:left+WIDTH*u-4,x+d*12,t)
        const spriteName=t<1?'moleWalk-'+Math.floor(elapsed/72)%2:'welder'
        fit(spriteName,px,y-9,24,18,1,0,t<1?d>0:d<0)
      }
      if(t===1)fit('spark',x,y-6,17,17,1,elapsed/60)
    }
    if(s.scene==='yard')yard()
    else controls(lift)
  }
  if(s.scene==='reveal'||s.scene==='ribbon')celebration()
  else if(s.scene==='story')story()
  else if(s.scene==='overview')overview()
  else if(s.scene==='plan')plan()
  else if(s.scene==='shop')shop()
  else if(s.scene==='payday')payday()
  else if(assembly(s))crane()
  else earth()
}
