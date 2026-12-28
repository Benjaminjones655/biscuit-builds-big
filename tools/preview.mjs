// Package a separate desktop test page. The Cubby pages and kit files stay untouched.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { posix } from 'node:path'
import { create, parts } from '../kit/main.js'
import { soundFiles } from '../kit/instruments.js'
const root=new URL('../',import.meta.url)
const read=file=>readFileSync(new URL(file,root))
const imports={}
function include(file) {
  const key='preview/'+file
  if (imports[key]) return key
  imports[key]=true
  const js=read(file).toString().replace(/\b(from|load)\s*(\(?\s*)'([.][^']+\.js)'/g,(_,word,open,path)=>
    word+' '+open+"'"+include(posix.join(posix.dirname(file),path))+"'")
  imports[key]='data:text/javascript;base64,'+Buffer.from(js).toString('base64')
  return key
}
include('kit/browser.js')
include('kit/main.js')
const assets=Object.fromEntries([...create.files,...soundFiles(parts.sounds)].map(file=>[
  file,'data:'+(file.endsWith('.png')?'image/png':'audio/mpeg')+';base64,'+read(file).toString('base64')
]))
const html=`<!doctype html>
<html lang="en"><meta charset="utf-8">
<title>Biscuit Builds Big</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body { margin:0; height:100dvh; display:grid; place-items:center; background:#15232b }
canvas { width:min(100vw,150dvh); image-rendering:auto; aspect-ratio:3/2 }
</style>
<canvas id="screen" width="720" height="480"></canvas>
<script type="importmap">${JSON.stringify({imports})}</script>
<script type="module">
import { boot } from 'preview/kit/browser.js'
import { create } from 'preview/kit/main.js'
const assets=${JSON.stringify(assets)}
function Picture () {
  const img=new Image()
  Object.defineProperty(img,'src',{
    set(key) { img.setAttribute('src',assets[key]) },
    get() { return img.getAttribute('src') }
  })
  return img
}
const scratch=new Map()
let storage
try { storage=window.localStorage } catch {}
if (!storage || location.hash || location.search.includes("trial")) storage={getItem:k=>scratch.get(k)??null,setItem:(k,v)=>scratch.set(k,v),removeItem:k=>scratch.delete(k)}
const win={
  Image:Picture, fetch:key=>fetch(assets[key]), localStorage:storage,
  document,location,Date,URLSearchParams,AudioContext:window.AudioContext,CustomEvent,MediaStream,MediaRecorder,Blob,
  addEventListener:window.addEventListener.bind(window),dispatchEvent:window.dispatchEvent.bind(window),
  requestAnimationFrame:window.requestAnimationFrame.bind(window),setTimeout:window.setTimeout.bind(window),btoa
}
boot({win,id:'biscuit-builds-big-preview',create})
</script></html>`
writeFileSync(new URL('../Biscuit Builds Big.html',root),html)
mkdirSync(new URL('playtest/',root),{recursive:true})
for (const [word,title] of Object.entries({trial:'Start',
  'airport-opening':'Airport Opening','stadium-opening':'Stadium Opening','railway-opening':'Railway Opening',
  'bridge-opening':'Bridge Opening','lighthouse-opening':'Lighthouse Opening',
  'asphalt-bed':'Asphalt',runway:'Runway',hangar:'Hangar',terraces:'Terraces','depot-frame':'Station Frame',
  pylons:'Pylons',suspenders:'Suspenders','light-frame':'Lighthouse Frame',
  airport:'Airport',stadium:'Stadium',railway:'Railway',bridge:'Bridge',lighthouse:'Lighthouse',level:'Level',dig:'Dig',pour:'Pour',parking:'Parking',crane:'Crane',structure:'Structure',finish:'Finishes',ribbon:'Ribbon'})) {
  const url='../../Biscuit%20Builds%20Big.html'+(word==='trial'?'?trial':'#'+word)
  writeFileSync(new URL('playtest/'+title+'.html',root),
    '<!doctype html><meta charset="utf-8"><title>Biscuit Builds Big</title><meta http-equiv="refresh" content="0;url='+url+'">')
}
