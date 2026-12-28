import test from 'node:test';import assert from 'node:assert/strict';
import * as E from '../js/engine.js';import {WORDS} from '../js/words.js';
import * as St from '../js/store.js';
import {fresh,clean,keepRival,cardOf} from '../js/store.js';import {challengeLink,readChallenge} from '../js/share.js';
const seeded=n=>()=>(n=Math.imul(n^n>>>15,n|1)+0x6D2B79F5|0,((n^n>>>14)>>>0)/4294967296);
const all=[...new Map(Object.values(E.BANK).flat().map(q=>[q.id,q])).values()];
test('題庫：編號不重複、選項不重複、都有中文和解析',()=>{
 for(const e of ['toeic','ielts']){const ids=E.BANK[e].map(q=>q.id);assert.equal(new Set(ids).size,ids.length);}
 for(const q of all){assert.ok([1,2,3].includes(q.lv)&&q.zh&&q.why&&q.stem,q.id);if(q.options){assert.ok(q.options.length>=3,q.stem);assert.equal(new Set(q.options).size,q.options.length,q.stem+q.options);}else assert.ok(q.accept.every(Boolean));}
 for(const q of all.filter(q=>['p5','cloze','il'].includes(q.kind)))assert.equal(q.stem.split('___').length,2,q.stem);
 for(const q of all.filter(q=>q.kind==='p6'))assert.ok(q.passage.includes(`(${q.blank})`));
 assert.equal(new Set(WORDS.map(w=>w[2])).size,WORDS.length);
});
test('洗牌後答案仍正確',()=>{for(const q of all)for(let i=0;i<5;i++){const d=E.deal(q,seeded(i+7));assert.ok(E.isRight(d,q.accept?q.accept.at(-1).toUpperCase()+'.':d.answer));assert.equal(E.answerOf(d),q.accept?q.accept[0]:q.fixed?q.options[q.answer]:q.options[0]);}});
test('題目跟著程度走',()=>{
 const share=(r,l)=>{const rnd=seeded(42);let n=0;for(let i=0;i<3000;i++)n+=E.nextQuestions({exam:'toeic',rating:r,used:new Set(),rnd})[0].lv===l;return n/3000;};
 assert.ok(share(2,2)>.99);assert.ok(Math.abs(share(2.7,3)-.7)<.05);
 let r=2;for(let i=1;i<=30;i++)r=E.nextRating(r,true,i);assert.ok(r===3);for(let i=0;i<60;i++)r=E.nextRating(r,false,0);assert.equal(r,1);
});
test('出題不重複，題目用完會重來，靜音時沒有聽力題',()=>{
 for(const exam of ['toeic','ielts']){const used=new Set(),rnd=seeded(3);let last='';for(let i=0;i<400;i++){const g=E.nextQuestions({exam,rating:2.4,used,listen:false,last,rnd});assert.ok(g.length);for(const q of g){assert.ok(!E.LISTEN.has(q.kind));used.add(q.id);last=q.kind;}}}
});
const play=(mode,hero,diff,acc,sec,lv,seed)=>{const rnd=seeded(seed),b=E.newBattle({exam:'toeic',diff,hero,lv,mode}),used=new Set();let g=0;while(!b.over){assert.ok(g++<500);for(const q of E.nextQuestions({exam:'toeic',rating:2,used,rnd})){used.add(q.id);for(let i=0;i<sec*4&&!b.over;i++)E.tick(b,.25,q.limit);if(b.over)break;E.answer(b,q,rnd()<acc);if(b.charge>=E.chargeOf(b))E.useSuper(b);if(!b.over&&b.log.length%6===3)E.useGadget(b,q);if(b.over)break;}}return b;};
test('平衡：每個角色在每個模式都打得贏平日，難度越高越難贏',()=>{const off=[];
 for(const m of Object.keys(E.MODES))for(const h of Object.keys(E.HEROES)){
  const win=(d,a,s,lv)=>{let n=0;for(let i=1;i<=200;i++){const b=play(m,h,d,a,s,lv,i*97);n+=m==='last'?E.rankOf(b)<=3:b.over==='win';}return Math.round(n/2);};
  const w=[win(0,.75,13,1),win(1,.75,13,1),win(2,.75,13,1)],top=win(2,.85,12,9),low=win(0,.5,13,1);let t=0;for(let i=1;i<=100;i++)t+=play(m,h,0,.75,13,1,i*31).clock/100;
  console.log(m,h,w.join('/'),'滿級',top,'半對',low,Math.round(t)+'秒');
  if(!(w[0]>=55&&w[0]>=w[1]&&w[1]>=w[2]&&w[2]<=(m==='last'?95:65)&&top>=60&&low<w[0]&&t>60))off.push(m+' '+h);}
 assert.deepEqual(off,[]);
});
test('大招、護盾、補血、時間到',()=>{
 const q=E.deal(E.BANK.toeic[0]);let b=E.newBattle({exam:'toeic',diff:0,hero:'tofu'});b.charge=3;E.useSuper(b);assert.equal(b.shield,2);E.answer(b,q,false);assert.equal(b.hp,b.max);assert.equal(b.shield,1);assert.deepEqual(E.useSuper(b),[]);
 b=E.newBattle({exam:'toeic',diff:0,hero:'lamp'});b.hp=10;b.charge=3;E.useSuper(b);assert.ok(b.hp>10&&b.hp<=b.max);
 E.tick(b,999,1e9);assert.equal(b.over,'time');assert.deepEqual(E.answer(b,q,true),[]);
});
test('錯題小怪要答對兩次、隔一天才算學會',()=>{const id=E.BANK.toeic[0].id,k={};E.review(k,id,false,0);assert.deepEqual(E.dueIds(k,'toeic',0),[id]);assert.equal(E.review(k,id,true,0),'hurt');assert.deepEqual(E.dueIds(k,'toeic',1000),[]);assert.equal(E.dueIds(k,'toeic',864e5).length,1);assert.equal(E.review(k,id,true,864e5),'learned');assert.deepEqual(k,{});});
test('戰帖可以來回，壞資料會被擋掉',()=>{
 const s=fresh();s.name='小魚<b>';s.trophies=55;const l=challengeLink(s,{exam:'ielts',diff:1,score:920,right:8,wrong:2},'https://x.tw/a/?y=1#z'),c=readChallenge('來打我 '+l+' 哈哈');
 assert.equal(c.card.n,'小魚<b>');assert.equal(c.score,920);assert.equal(c.card.t,55);assert.ok(l.startsWith('https://x.tw/a/?openExternalBrowser=1#d='));
 for(const bad of ['','#d=abc','#d='+'A'.repeat(50)])assert.equal(readChallenge(bad),null);
 const me=fresh();me.name='我';assert.ok(keepRival(me,c.card));assert.ok(!keepRival(me,cardOf(me)));
 assert.equal(keepRival(me,{...c.card,h:'constructor'}),false);
});
test('壞掉的存檔會修好',()=>{const s=clean({v:1,name:'a',hero:'__proto__',trophies:-5,rating:{toeic:99},book:{nope:{due:1}},rivals:{x:{i:1}},cards:['zzz']});assert.equal(s.hero,'boba');assert.equal(s.trophies,0);assert.equal(s.rating.toeic,3);assert.deepEqual([s.book,s.rivals,s.cards],[{},{},[]]);});
test('每一題聽力都有錄音',async()=>{const {statSync}=await import('node:fs');for(const q of all.filter(q=>E.LISTEN.has(q.kind)))assert.ok(statSync(new URL(`../assets/voice/${q.id}.mp3`,import.meta.url)).size>4000,q.say);});
test('搶珍珠要守住 15 秒，最後一攤會剩一個，三戰兩勝每回合補滿血',()=>{
 let b=E.newBattle({exam:'toeic',diff:0,hero:'boba',mode:'pearl'});b.me=10;for(let i=0;i<59;i++)E.tick(b,.25,1e9);assert.equal(b.over,'');E.tick(b,.25,1e9);E.tick(b,.25,1e9);assert.equal(b.over,'win');
 b=E.newBattle({exam:'toeic',diff:0,hero:'boba',mode:'last'});b.atk=9999;const q=E.deal(E.BANK.toeic[0]);let n=0;while(!b.over){E.answer(b,q,true);n++;}assert.equal(n,9);assert.equal(E.rankOf(b),1);
 b=E.newBattle({exam:'toeic',diff:0,hero:'boba',mode:'last'});for(let i=0;i<239*4;i++)E.tick(b,.25,1e9);assert.equal(b.left,3);assert.ok(E.foeOf(b));
 b=E.newBattle({exam:'toeic',diff:0,hero:'boba',mode:'knock'});b.hp=1;E.answer(b,q,false);assert.equal(b.losses,1);assert.equal(b.hp,b.max);assert.equal(b.over,'');
});
test('道具和被動技能',()=>{const q=E.deal(E.BANK.toeic[0]),nb=(h,lv=1)=>E.newBattle({exam:'toeic',diff:0,hero:h,lv});
 let b=nb('corn');E.useGadget(b,q);E.answer(b,q,false);assert.equal(b.hp,b.max);E.useGadget(b,q);assert.equal(E.useGadget(b,q),null);
 b=nb('mango');E.useGadget(b,q);E.tick(b,11,10);assert.equal(b.hp,b.max);b=nb('ball',5);assert.equal(E.chargeOf(b),2);b=nb('boba');E.useGadget(b,q);assert.equal(E.answer(b,q,true)[0].n,44);
});
test('每日任務、獎盃路、成就、備份',()=>{
 for(let i=0;i<60;i++){const d=E.dayKey(new Date(2027,0,i)),q=E.questsFor(d);assert.equal(new Set(q.map(x=>x[0])).size,3);assert.ok(E.MODES[E.featuredMode(d)]);}
 const s=fresh();s.name='阿吉';for(const [k,n] of E.questsFor())St.bump(s,k,n);assert.deepEqual(St.payQuests(s),[0,1,2,9]);assert.equal(s.coins,120);assert.equal(s.boxes,1);assert.deepEqual(St.payQuests(s),[]);
 for(const h of Object.keys(E.HEROES))if(E.HEROES[h].need)assert.ok(E.ROAD.some(r=>r[1]==='hero'&&r[2]===h&&r[0]===E.HEROES[h].need));E.MAPS.forEach((m,i)=>i&&assert.ok(E.ROAD.some(r=>r[1]==='map'&&r[2]===i&&r[0]===m.need)));
 s.games=1;assert.deepEqual(St.newBadges(s).map(b=>b[0]),['first']);assert.equal(St.newBadges(s).length,0);
 St.setPlan(s,'toeic',{now:'830',goal:'900',date:'2027-03-01'});assert.equal(s.rating.toeic,2.7);s.rating.toeic=2.9;St.setPlan(s,'toeic',{now:'830',goal:'950',date:'x'});assert.equal(s.rating.toeic,2.9);assert.equal(s.plan.toeic.date,'');
 const r=St.restore('你好 '+St.backup(s));assert.equal(r.name,'阿吉');assert.equal(r.rating.toeic,2.9);assert.equal(St.restore('NMR1.xxx'),null);
 const c=[0,0,0,0],rnd=seeded(5);for(let i=0;i<20000;i++)c[E.rollBox(rnd)]++;assert.ok(Math.abs(c[3]/20000-.04)<.01);
});
test('舊版存檔升級後進度都在',()=>{const s=clean({v:1,id:'abc123',name:'阿吉',hero:'crisp',levels:{boba:3,tofu:1,crisp:2,lamp:1},exam:'ielts',diff:1,rating:{toeic:2.1,ielts:2.2},trophies:44,peak:44,wins:4,games:6,coins:77,toBox:3,boxes:1,cards:['attack'],book:{},week:{},rivals:{},room:'',mute:false});assert.equal(s.levels.boba,3);assert.equal(s.levels.corn,1);assert.equal(s.trophies,44);assert.equal(s.hero,'crisp');assert.deepEqual(s.road,[]);});
test('index.html 的版本是最新的（沒過就跑 node scripts/stamp.mjs）',async()=>{const {stamped}=await import('../scripts/stamp.mjs'),{readFileSync}=await import('node:fs');assert.equal(readFileSync(new URL('../index.html',import.meta.url),'utf8'),stamped());});
test('同步：自動上傳下載，兩邊都改過才問人',async()=>{
 const {decide,mark}=await import('../js/sync.js'),mk=o=>({...fresh(),name:'阿吉',games:3,...o}),a=mk({trophies:5}),b={...a,trophies:9},R=(s,rev)=>({remote:{rev},remoteState:s}),meta=(s,rev,uid='u')=>({uid,rev,mark:mark(s)});
 assert.equal(decide({local:a,remote:null,meta:null,uid:'u'}),'up');assert.equal(decide({local:fresh(),remote:null,meta:null,uid:'u'}),'none');
 assert.equal(decide({local:fresh(),...R(a,3),meta:null,uid:'u'}),'down');assert.equal(decide({local:b,...R(a,3),meta:null,uid:'u'}),'ask');assert.equal(decide({local:a,...R(clean(JSON.parse(JSON.stringify(a))),3),meta:null,uid:'u'}),'same');
 assert.equal(decide({local:b,...R(a,3),meta:meta(a,3),uid:'u'}),'up');assert.equal(decide({local:a,...R(b,4),meta:meta(a,3),uid:'u'}),'down');assert.equal(decide({local:{...a,wins:9},...R(b,4),meta:meta(a,3),uid:'u'}),'ask');
 assert.equal(decide({local:a,remote:null,meta:meta(a,3,'other'),uid:'u'}),'ask');assert.equal(decide({local:b,...R(a,3),meta:meta(b,3,'other'),uid:'u'}),'ask');
 assert.equal(mark({...a,exam:'ielts',mute:true,quest:{day:'x'}}),mark(a));
});
