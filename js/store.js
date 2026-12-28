// 進度存在這支手機的瀏覽器。讀不到或存不進去時，遊戲照樣能玩。
import {HEROES,HATS,MAPS,MODES,ROAD,KIND,BADGES,clampRating,question,dayKey,questsFor,ratingFrom} from './engine.js';
import {WORDS} from './words.js';
const KEY='night-market-rumble-v1';
const num=(x,min,max,d)=>Number.isFinite(x)?Math.min(max,Math.max(min,Math.round(x))):d;
export const cleanName=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,12);
export function monday(d=new Date()){const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');}
export const fresh=()=>({v:1,id:Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>x.toString(36).padStart(2,'0')).join('').slice(0,10),name:'',hero:'boba',levels:Object.fromEntries(Object.keys(HEROES).map(h=>[h,1])),exam:'toeic',diff:0,rating:{toeic:2,ielts:2},
 trophies:0,peak:0,wins:0,games:0,coins:0,toBox:0,boxes:0,cards:[],book:{},week:{from:monday(),right:0,total:0},rivals:{},room:'',mute:false,quiet:false,mode:'boss',map:0,
 hats:[],hat:'',road:[],kinds:{},modeWins:{},kingWins:0,learned:0,badges:[],days:[],quest:{day:dayKey(),n:{},paid:[]},flash:{},
 plan:{toeic:{now:null,goal:null,date:''},ielts:{now:null,goal:null,date:''}}});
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
 const obj=(o,ok)=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).filter(ok)),arr=(a,ok)=>[...new Set(Array.isArray(a)?a.filter(ok):[])];
 if(!Object.hasOwn(MODES,s.mode))s.mode='boss';s.map=num(x.map,0,MAPS.length-1,0);
 s.hats=arr(x.hats,h=>Object.hasOwn(HATS,h));if(!s.hats.includes(s.hat))s.hat='';
 // 舊版在 40、100 獎盃直接解鎖角色，獎盃路從頭可以領，不會少東西
 s.road=arr(x.road,t=>ROAD.some(r=>r[0]===t));s.badges=arr(x.badges,i=>BADGES.some(b=>b[0]===i));s.days=arr(x.days,d=>/^\d{4}-\d\d-\d\d$/.test(d)).slice(-60);
 s.kinds=obj(x.kinds,([k,v])=>Object.hasOwn(KIND,k)&&Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&n>=0));
 s.modeWins=obj(x.modeWins,([k,v])=>Object.hasOwn(MODES,k)&&Number.isFinite(v));s.kingWins=num(x.kingWins,0,1e6,0);s.learned=num(x.learned,0,1e6,0);
 s.flash=obj(x.flash,([w,v])=>WORDS.some(y=>y[2]===w)&&Number.isFinite(v?.due)&&Number.isFinite(v?.box));
 s.quest=x.quest?.day===dayKey()?{day:x.quest.day,n:obj(x.quest.n,([,v])=>Number.isFinite(v)),paid:arr(x.quest.paid,i=>[0,1,2,9].includes(i))}:b.quest;
 s.plan=Object.fromEntries(['toeic','ielts'].map(e=>[e,cleanPlan(e,x.plan?.[e])]));s.mute=!!x.mute;s.quiet=!!x.quiet;
 return s;
}
const LIMITS={toeic:[10,990],ielts:[0,9]};
export function cleanPlan(exam,p){const [lo,hi]=LIMITS[exam],n=v=>v!==null&&v!==''&&Number.isFinite(+v)?Math.min(hi,Math.max(lo,+v)):null;return {now:n(p?.now??null),goal:n(p?.goal??null),date:/^\d{4}-\d\d-\d\d$/.test(p?.date)?p.date:''};}
// 改了現在的分數，題目難度才會重設；只改目標或日期不會動到
export function setPlan(s,exam,p){const old=s.plan[exam].now,next=cleanPlan(exam,p);s.plan[exam]=next;if(next.now!==null&&next.now!==old)s.rating[exam]=ratingFrom[exam](next.now);}
export function today(s){const d=dayKey();if(s.quest.day!==d)s.quest={day:d,n:{},paid:[]};return s.quest;}
export function bump(s,what,n=1,max=false){const q=today(s).n;q[what]=max?Math.max(q[what]||0,n):(q[what]||0)+n;}
export function payQuests(s){
 const q=today(s),got=[];questsFor().forEach(([k,need],i)=>{if(!q.paid.includes(i)&&(q.n[k]||0)>=need){q.paid.push(i);s.coins+=40;got.push(i);}});
 if(!q.paid.includes(9)&&[0,1,2].every(i=>q.paid.includes(i))){q.paid.push(9);s.boxes++;got.push(9);}return got;
}
export function played(s){const d=dayKey();if(!s.days.includes(d))s.days=[...s.days,d].slice(-60);}
export function newBadges(s){const got=BADGES.filter(b=>!s.badges.includes(b[0])&&b[3](s));s.badges.push(...got.map(b=>b[0]));s.coins+=got.length*30;return got;}
// 備份：一段文字，可以貼到另一支手機
export const backup=s=>'NMR1.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s))));
export function restore(text){try{const m=String(text).match(/NMR1\.([A-Za-z0-9+/=]+)/),x=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0))));if(x.v!==1||!cleanName(x.name))return null;return clean(x);}catch{return null;}}
export function load(){try{return clean(JSON.parse(localStorage.getItem(KEY)));}catch{return fresh();}}
export function save(s){try{localStorage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}

// 名片：別人看得到的就只有這些
export const cardOf=s=>({i:s.id,n:s.name,h:s.hero,t:s.trophies,w:s.wins,r:s.week.right,a:s.week.total,m:s.week.from,x:s.hat,u:Date.now()});
export function cleanCard(c){
 if(!c||typeof c.i!=='string'||!/^[a-z0-9]{4,40}$/i.test(c.i))return null;
 const n=cleanName(c.n);if(!n||!Object.hasOwn(HEROES,c.h))return null;
 return {i:c.i,n,h:c.h,t:num(c.t,0,1e6,0),w:num(c.w,0,1e6,0),r:num(c.r,0,1e5,0),a:num(c.a,0,1e5,0),m:/^\d{4}-\d\d-\d\d$/.test(c.m)?c.m:'',x:Object.hasOwn(HATS,c.x)?c.x:'',u:num(c.u,0,Date.now()+864e5,0)};
}
export function keepRival(s,card){
 const c=cleanCard(card);if(!c||c.i===s.id)return false;
 if(s.rivals[c.i]?.u>c.u)return false;s.rivals[c.i]=c;
 for(const old of Object.values(s.rivals).sort((a,b)=>b.u-a.u).slice(8))delete s.rivals[old.i];
 return true;
}
