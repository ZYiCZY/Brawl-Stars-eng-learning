// 對戰規則和出題。這個檔案不碰畫面，所以 tests/engine.test.mjs 可以直接跑。
import {P5,P6,TL} from './toeic.js';
import {PARA,READ,IL} from './ielts.js';
import {WORDS} from './words.js';

export const HEROES={
 boba:{zh:'珍奶手',en:'Boba',role:'射手',hp:100,atk:22,superZh:'珍珠暴雨',superText:'立刻打出兩倍半傷害',need:0},
 tofu:{zh:'臭豆腐哥',en:'Stinky',role:'坦克',hp:140,atk:22,superZh:'臭氣護盾',superText:'擋下兩次攻擊，並打出 1.3 倍傷害',need:0},
 crisp:{zh:'鹽酥雞俠',en:'Crispy',role:'刺客',hp:85,atk:24,superZh:'起鍋衝刺',superText:'打出兩倍傷害，並重置敵人的攻擊',need:40},
 lamp:{zh:'天燈妹',en:'Lantern',role:'補師',hp:105,atk:22,superZh:'祈福火光',superText:'補 40% 血，並打出 1.5 倍傷害',need:100},
};
// 只影響敵人，和英文難度無關
export const DIFF=[
 {zh:'平日夜市',hp:1,atk:1,win:8,lose:2},
 {zh:'週末人潮',hp:1.3,atk:1.2,win:11,lose:4},
 {zh:'夜市之王',hp:1.6,atk:1.4,win:14,lose:6},
];
export const FOES=[
 {id:'pigeon',zh:'搶食鴿',hp:60,atk:14},
 {id:'bag',zh:'塑膠袋怪',hp:75,atk:16},
 {id:'claw',zh:'夾娃娃機王',hp:120,atk:20},
];
export const MATCH=180,MAXLV=9,CHARGE=3;
export const KIND={p5:'文法單字',p6:'段落填空',tl:'聽力',para:'同義改寫',tfng:'是非未提及',il:'聽力填空',word:'單字',cloze:'單字填空'};
const LIMIT={p5:30,p6:50,tl:45,para:35,tfng:60,il:45,word:20,cloze:28};
const POWER={p5:1,p6:1.25,tl:1.25,para:1.15,tfng:1.35,il:1.35,word:.85,cloze:.95};
export const LISTEN=new Set(['tl','il']);

export function hash(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619);return (h>>>0).toString(36);}
const mk=(kind,lv,key,o)=>({id:kind+'-'+hash(key),kind,lv,limit:LIMIT[kind],power:POWER[kind],...o});
const split=s=>s.split('|');
const wordQs=WORDS.flatMap(([lv,topic,w,pos,zh,ex,exZh])=>{
 const peers=WORDS.filter(x=>x[0]===lv&&x[2]!==w&&x[1]!==topic),i=WORDS.findIndex(x=>x[2]===w);
 const three=[0,1,2].map(k=>peers[(i*5+k*4)%peers.length]);
 // 例句裡的字可能有變化（delayed），挖空時整個字一起挖
 const form=ex.match(new RegExp('\\b'+w.replace(/e$/,'')+'\\w*','i'))[0];
 const why=`${w}（${pos}）${zh}。${exZh}`;
 return [
  mk('word',lv,w,{skill:'單字',stem:w,sub:ex,options:[zh,...three.map(x=>x[4])],zh:exZh,why}),
  ...(form.toLowerCase()===w?[mk('cloze',lv,w+'#',{skill:'單字',stem:ex.replace(form,'___'),options:[w,...three.map(x=>x[2])],zh:exZh,why})]:[]),
 ];
});
const T3=['True','False','Not Given'];
export const BANK={
 toeic:[
  ...P5.map(([lv,skill,stem,o,zh,why])=>mk('p5',lv,stem,{skill,stem,options:split(o),zh,why})),
  ...P6.flatMap(p=>p.q.map(([skill,o,why],i)=>mk('p6',p.lv,p.title+i,{skill,group:p.title,title:p.title,passage:p.text,blank:i+1,stem:`第 ${i+1} 格填什麼？`,options:split(o),zh:p.zh,why}))),
  ...TL.map(([lv,skill,say,ask,o,zh,why])=>mk('tl',lv,say,{skill,say,voice:'en-US',stem:ask||'選出最適合的回應',options:split(o),zh,why})),
  ...wordQs,
 ],
 ielts:[
  ...PARA.map(([lv,stem,o,zh,why])=>mk('para',lv,stem,{skill:'同義改寫',stem,ask:'哪一句意思相同？',options:split(o),zh,why})),
  ...READ.flatMap(p=>p.q.map(([stem,a,why])=>mk('tfng',p.lv,stem,{skill:'T / F / NG',group:p.title,title:p.title,passage:p.text,stem,options:T3,fixed:true,answer:'TFN'.indexOf(a),zh:p.zh,why}))),
  ...IL.map(([lv,say,stem,o,zh,why])=>mk('il',lv,say,{skill:'筆記填空',say,voice:'en-GB',stem,accept:split(o),zh,why})),
  ...wordQs,
 ],
};
const byId=new Map(Object.values(BANK).flat().map(q=>[q.id,q]));
export const question=id=>byId.get(id);
export const answerOf=q=>q.accept?q.accept[0]:q.options[q.answer||0];

export function shuffle(a,rnd=Math.random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
// 選項洗牌；True / False / Not Given 照考試順序
export function deal(q,rnd=Math.random){
 if(q.accept)return {...q};
 if(q.fixed)return {...q};
 const right=q.options[0],options=shuffle(q.options,rnd);
 return {...q,options,answer:options.indexOf(right)};
}
const tidy=s=>String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/[£$.,!?]+$/g,'').replace(/^[£$]/,'').replace(/\s+/g,' ').trim();
export const isRight=(q,a)=>q.accept?q.accept.some(x=>tidy(x)===tidy(a)):a===q.answer;

// rating 1.0–3.0。2.3 = 大多出 2 級，三成出 3 級。
export const clampRating=r=>Math.min(3,Math.max(1,Math.round(r*100)/100));
export function pickLevel(rating,rnd=Math.random){const low=Math.floor(rating);return rnd()<rating-low?Math.min(3,low+1):low;}
export function nextRating(rating,ok,streak){return clampRating(rating+(ok?(streak>=3?.06:.02):-.05));}
export const bandName=r=>r<1.5?'A2–B1':r<2.5?'B1–B2':'B2–C1';

// 一場的題目：錯題小怪先插隊，其他依程度抽。段落題同一篇會連著出。
export function nextQuestions({exam,rating,used,due=[],listen=true,last='',rnd=Math.random}){
 const ok=q=>q&&!used.has(q.id)&&(listen||!LISTEN.has(q.kind));
 const back=due.map(question).find(ok);
 if(back&&rnd()<.45)return [{...deal(back,rnd),back:true}];
 const lv=pickLevel(rating,rnd),pool=BANK[exam];
 // 先選題型再選題目，不然單字題會蓋過其他題型；同題型盡量不連續
 for(const l of [lv,...[1,2,3].filter(x=>x!==lv).sort((a,b)=>Math.abs(a-lv)-Math.abs(b-lv))]){
  const here=pool.filter(q=>q.lv===l&&ok(q));if(!here.length)continue;
  let kinds=[...new Set(here.map(q=>q.kind))];if(kinds.length>1)kinds=kinds.filter(k=>k!==last);
  const kind=kinds[Math.floor(rnd()*kinds.length)],same=here.filter(q=>q.kind===kind),q=same[Math.floor(rnd()*same.length)];
  return (q.group?same.filter(x=>x.group===q.group):[q]).map(x=>deal(x,rnd));
 }
 used.clear();return nextQuestions({exam,rating,used,due:[],listen,last,rnd});
}

export const heroStats=(id,lv)=>{const h=HEROES[id],k=1+(lv-1)*.07;return {hp:Math.round(h.hp*k),atk:Math.round(h.atk*k)};};
export const upgradeCost=lv=>40+lv*35;
export function newBattle({exam,diff,hero,lv=1,hints=3}){
 const s=heroStats(hero,lv),d=DIFF[diff];
 return {exam,diff,hero,max:s.hp,hp:s.hp,atk:s.atk,t:MATCH,foe:0,foes:FOES.map(f=>({...f,hp:Math.round(f.hp*d.hp),max:Math.round(f.hp*d.hp),atk:Math.round(f.atk*d.atk)})),
  combo:0,best:0,charge:0,shield:0,right:0,wrong:0,hints,gauge:0,over:'',log:[]};
}
const foe=b=>b.foes[b.foe];
function strike(b,n){
 const f=foe(b);n=Math.round(n);f.hp=Math.max(0,f.hp-n);const ev=[{type:'hit',n}];
 if(!f.hp){ev.push({type:'down',id:f.id});if(b.foe===b.foes.length-1)b.over='win';else b.foe++;b.gauge=0;}
 return ev;
}
function foeHits(b){
 b.gauge=0;if(b.shield){b.shield--;return [{type:'block'}];}
 const n=foe(b).atk;b.hp=Math.max(0,b.hp-n);if(!b.hp)b.over='lose';return [{type:'hurt',n}];
}
export function answer(b,q,ok){
 if(b.over)return [];
 b.log.push({id:q.id,ok,back:!!q.back});
 if(!ok){b.wrong++;b.combo=0;return foeHits(b);}
 b.right++;b.combo++;b.best=Math.max(b.best,b.combo);b.charge=Math.min(CHARGE,b.charge+1);b.gauge=0;
 return strike(b,b.atk*q.power*(1+Math.min(5,b.combo-1)*.1)*(q.back?1.5:1));
}
export function useSuper(b){
 if(b.over||b.charge<CHARGE)return [];
 b.charge=0;const ev=[{type:'super'}];
 if(b.hero==='boba')ev.push(...strike(b,b.atk*2.5));
 if(b.hero==='tofu'){b.shield=2;ev.push({type:'shield'},...strike(b,b.atk*1.3));}
 if(b.hero==='crisp'){b.gauge=0;ev.push(...strike(b,b.atk*2));}
 if(b.hero==='lamp'){const n=Math.min(b.max-b.hp,Math.round(b.max*.4));b.hp+=n;ev.push({type:'heal',n},...strike(b,b.atk*1.5));}
 return ev;
}
// 看解析時不會呼叫 tick，所以讀解析不扣時間
export function tick(b,dt,limit){
 if(b.over)return [];
 b.t=Math.max(0,b.t-dt);if(!b.t){b.over='time';return [];}
 b.gauge+=dt/limit;return b.gauge>=1?foeHits(b):[];
}
export const score=b=>Math.max(0,b.right*100+b.best*30-b.wrong*30+(b.over==='win'?200+Math.round(b.t):0));
export function rewards(b){
 const d=DIFF[b.diff];
 return {trophies:b.over==='win'?d.win:b.over==='time'&&b.right>=5?2:-d.lose,coins:b.right*5+(b.over==='win'?30:0)};
}

// 錯題小怪：下一場就會回來，答對後隔一天再來一次，第二次也答對才算學會。
const DAY=864e5;
export function review(book,id,ok,now=Date.now()){
 const w=book[id];
 if(!ok){book[id]={n:(w?.n||0)+1,step:0,due:now};return 'back';}
 if(!w)return '';
 if(w.step===0){w.step=1;w.due=now+DAY;return 'hurt';}
 delete book[id];return 'learned';
}
export const dueIds=(book,exam,now=Date.now())=>{const here=new Set(BANK[exam].map(q=>q.id));return Object.keys(book).filter(id=>here.has(id)&&book[id].due<=now).sort((a,b)=>book[a].due-book[b].due);};
