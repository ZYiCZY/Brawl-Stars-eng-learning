// 進度存在這支手機的瀏覽器。讀不到或存不進去時，遊戲照樣能玩。
import {HEROES,clampRating,question} from './engine.js';
import {WORDS} from './words.js';
const KEY='night-market-rumble-v1';
const num=(x,min,max,d)=>Number.isFinite(x)?Math.min(max,Math.max(min,Math.round(x))):d;
export const cleanName=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,12);
export function monday(d=new Date()){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');}
export const fresh=()=>({v:1,id:Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(36).padStart(2,'0')).join('').slice(0,10),name:'',hero:'boba',levels:{boba:1,tofu:1,crisp:1,lamp:1},exam:'toeic',diff:0,rating:{toeic:2,ielts:2},
 trophies:0,peak:0,wins:0,games:0,coins:0,toBox:0,boxes:0,cards:[],book:{},week:{from:monday(),right:0,total:0},rivals:{},room:'',mute:false,zh:true});
export function clean(x){
 const b=fresh();if(!x||x.v!==1)return b;
 const s={...b,...x};s.name=cleanName(x.name);if(!Object.hasOwn(HEROES,s.hero))s.hero='boba';
 s.levels=Object.fromEntries(Object.keys(HEROES).map(h=>[h,num(x.levels?.[h],1,9,1)]));
 s.rating={toeic:clampRating(+x.rating?.toeic||2),ielts:clampRating(+x.rating?.ielts||2)};
 if(!['toeic','ielts'].includes(s.exam))s.exam='toeic';s.diff=num(x.diff,0,2,0);
 for(const k of ['trophies','peak','wins','games','coins','toBox','boxes'])s[k]=num(x[k],0,1e6,0);
 s.cards=Array.isArray(x.cards)?x.cards.filter(w=>WORDS.some(y=>y[2]===w)):[];
 s.book=Object.fromEntries(Object.entries(x.book||{}).filter(([id,w])=>question(id)&&Number.isFinite(w?.due)));
 s.rivals=Object.fromEntries(Object.entries(x.rivals||{}).map(([k,c])=>[k,cleanCard(c)]).filter(([,c])=>c));
 if(!x.week||x.week.from!==monday())s.week=b.week;
 return s;
}
export function load(){try{return clean(JSON.parse(localStorage.getItem(KEY)));}catch{return fresh();}}
export function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}

// 名片：別人看得到的就只有這些
export const cardOf=s=>({i:s.id,n:s.name,h:s.hero,t:s.trophies,w:s.wins,r:s.week.right,a:s.week.total,m:s.week.from,u:Date.now()});
export function cleanCard(c){
 if(!c||typeof c.i!=='string'||!/^[a-z0-9]{4,40}$/i.test(c.i))return null;
 const n=cleanName(c.n);if(!n||!Object.hasOwn(HEROES,c.h))return null;
 return {i:c.i,n,h:c.h,t:num(c.t,0,1e6,0),w:num(c.w,0,1e6,0),r:num(c.r,0,1e5,0),a:num(c.a,0,1e5,0),m:/^\d{4}-\d\d-\d\d$/.test(c.m)?c.m:'',u:num(c.u,0,Date.now()+864e5,0)};
}
export function keepRival(s,card){
 const c=cleanCard(card);if(!c||c.i===s.id)return false;
 if(s.rivals[c.i]?.u>c.u)return false;s.rivals[c.i]=c;
 for(const old of Object.values(s.rivals).sort((a,b)=>b.u-a.u).slice(8))delete s.rivals[old.i];
 return true;
}
