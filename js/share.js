// 戰帖：把分數和名片放進網址 # 後面，不需要伺服器。
import {MODES,MAPS} from './engine.js';
import {cardOf,cleanCard} from './store.js';
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
// openExternalBrowser 讓 LINE 用手機的瀏覽器開，不然進度會存在 LINE 裡面
export function challengeLink(s,r,base){return base.split(/[?#]/)[0]+'?openExternalBrowser=1#d='+enc({v:1,c:cardOf(s),e:r.exam,d:r.diff,g:r.mode,p:r.map,s:r.score,k:r.right,x:r.wrong});}
export function readChallenge(text){
 const m=String(text||'').match(/#d=([\w-]{20,1200})/);if(!m)return null;
 try{
  const o=dec(m[1]),c=cleanCard(o.c),int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
  if(o.v!==1||!c||!['toeic','ielts'].includes(o.e)||!int(o.d,2)||!int(o.s,20000)||!int(o.k,200)||!int(o.x,200))return null;
  return {card:c,exam:o.e,diff:o.d,mode:Object.hasOwn(MODES,o.g)?o.g:'boss',map:int(o.p,MAPS.length-1)?o.p:0,score:o.s,right:o.k,wrong:o.x};
 }catch{return null;}
}
