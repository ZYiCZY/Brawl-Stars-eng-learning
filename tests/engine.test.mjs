import test from 'node:test';import assert from 'node:assert/strict';
import * as E from '../js/engine.js';import {WORDS} from '../js/words.js';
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
const play=(hero,diff,acc,sec,lv,seed)=>{const rnd=seeded(seed),b=E.newBattle({exam:'toeic',diff,hero,lv}),used=new Set();while(!b.over){for(const q of E.nextQuestions({exam:'toeic',rating:2,used,rnd})){used.add(q.id);for(let i=0;i<sec*4&&!b.over;i++)E.tick(b,.25,q.limit);if(b.over)break;E.answer(b,q,rnd()<acc);if(b.charge>=3)E.useSuper(b);if(b.over)break;}}return b;};
test('平衡：每個角色都打得贏平日夜市，難度越高越難贏',()=>{
 for(const h of Object.keys(E.HEROES)){const win=(d,a,s,lv)=>{let n=0;for(let i=1;i<=400;i++)n+=play(h,d,a,s,lv,i*97).over==='win';return n/400;};
  const w=[win(0,.75,13,1),win(1,.75,13,1),win(2,.75,13,1)],top=win(2,.85,12,9);console.log(h,'七成五答對',w,'｜滿級八成五打夜王',top,'｜一半答對',win(0,.5,13,1),'｜平均秒數',Math.round([...Array(200)].reduce((n,_,i)=>n+180-play(h,0,.75,13,1,i*31+1).t,0)/200));
  assert.ok(w[0]>.55&&w[0]>=w[1]&&w[1]>=w[2]&&w[2]<.45&&top>.6);}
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
