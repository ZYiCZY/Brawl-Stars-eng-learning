// 對戰規則和出題。這個檔案不碰畫面，所以 tests/engine.test.mjs 可以直接跑。
import {P5,P6,TL} from './toeic.js';
import {PARA,READ,IL} from './ielts.js';
import {WORDS} from './words.js';

// gad 是道具（每場兩次），pas 是 5 級解鎖的被動技能
export const HEROES={
 boba:{zh:'珍奶手',role:'射手',hp:100,atk:22,need:0,superZh:'珍珠暴雨',superText:'打出 2.5 倍傷害',gad:['加大杯','下一次答對傷害加倍'],pas:['續杯','連對加成變兩倍']},
 tofu:{zh:'臭豆腐哥',role:'坦克',hp:140,atk:22,need:0,superZh:'臭氣護盾',superText:'擋兩次攻擊，打出 1.3 倍傷害',gad:['泡菜','補 25% 血'],pas:['厚皮','受到的傷害少四分之一']},
 crisp:{zh:'鹽酥雞俠',role:'刺客',hp:85,atk:24,need:20,superZh:'起鍋衝刺',superText:'打出兩倍傷害，重置敵人攻擊',gad:['九層塔','跳過這一題'],pas:['背水一戰','血量低於一半時傷害多三成']},
 mango:{zh:'芒果冰妹',role:'法師',hp:95,atk:22,need:45,superZh:'雪花冰暴',superText:'打出 1.5 倍傷害，敵人停 15 秒',gad:['冰塊','敵人停 12 秒'],pas:['冰鎮','敵人攻擊倒數慢兩成']},
 lamp:{zh:'天燈妹',role:'補師',hp:105,atk:22,need:80,superZh:'祈福火光',superText:'補 40% 血，打出 1.5 倍傷害',gad:['許願','只留兩個選項'],pas:['暖光','每次答對補 5 滴血']},
 ball:{zh:'地瓜球弟',role:'連擊手',hp:90,atk:23,need:120,superZh:'彈彈連發',superText:'連續打兩下，各 1.3 倍傷害',gad:['再炸一次','大招多兩格'],pas:['空心','大招只要兩格就能放']},
 squid:{zh:'魷魚姐',role:'控場',hp:110,atk:22,need:170,superZh:'墨汁風暴',superText:'打出兩倍傷害，多一次提示',gad:['偷看','看中文提示，不扣提示次數'],pas:['長手','聽力和閱讀題傷害多兩成']},
 corn:{zh:'玉米爺',role:'老將',hp:125,atk:23,need:230,superZh:'烤肉醬轟炸',superText:'打出兩倍傷害，補 15% 血',gad:['玉米鬚','下一次答錯不受傷'],pas:['老經驗','打錯題小怪傷害再多五成']},
};
// 只影響敵人，和英文難度無關
export const DIFF=[
 {zh:'平日',hp:1,atk:1,win:8,lose:2},
 {zh:'週末',hp:1.35,atk:1.25,win:11,lose:4},
 {zh:'王者',hp:1.8,atk:1.55,win:14,lose:6},
];
export const MODES={
 boss:{zh:'打王',text:'三分鐘內打倒兩隻小怪和大魔王。'},
 pearl:{zh:'搶珍珠',text:'答對搶珍珠，答錯會掉。先拿到 10 顆並守住 15 秒就贏。'},
 last:{zh:'最後一攤',text:'十個人只留一個。每打倒一個對手就變強，但敵人會越來越快。'},
 knock:{zh:'三戰兩勝',text:'一對一，先打贏兩回合。每回合血量重來。'},
};
export const MAPS=[
 {id:'market',zh:'夜市',need:0,foes:['pigeon','bag','claw']},
 {id:'metro',zh:'捷運站',need:30,foes:['pigeon','suitcase','gate']},
 {id:'store',zh:'超商',need:70,foes:['bag','receipt','micro']},
];
export const FOE={pigeon:'搶食鴿',bag:'塑膠袋怪',claw:'夾娃娃機王',suitcase:'迷路行李箱',gate:'閘門將軍',receipt:'發票蛇',micro:'微波爐大王',ink:'錯題小怪'};
const POWERS=[[60,14],[75,16],[120,20]];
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
export function nextQuestions({exam,rating,used,due=[],listen=true,last='',only='',rnd=Math.random}){
 const ok=q=>q&&!used.has(q.id)&&(listen||!LISTEN.has(q.kind));
 const back=due.map(question).find(ok);
 if(back&&rnd()<.45)return [{...deal(back,rnd),back:true}];
 const lv=pickLevel(rating,rnd),pool=only?BANK[exam].filter(q=>q.kind===only):BANK[exam];
 // 先選題型再選題目，不然單字題會蓋過其他題型；同題型盡量不連續
 for(const l of [lv,...[1,2,3].filter(x=>x!==lv).sort((a,b)=>Math.abs(a-lv)-Math.abs(b-lv))]){
  const here=pool.filter(q=>q.lv===l&&ok(q));if(!here.length)continue;
  let kinds=[...new Set(here.map(q=>q.kind))];if(kinds.length>1)kinds=kinds.filter(k=>k!==last);
  const kind=kinds[Math.floor(rnd()*kinds.length)],same=here.filter(q=>q.kind===kind),q=same[Math.floor(rnd()*same.length)];
  return (q.group?same.filter(x=>x.group===q.group):[q]).map(x=>deal(x,rnd));
 }
 used.clear();return nextQuestions({exam,rating,used,due:[],listen:listen||LISTEN.has(only),last,only,rnd});
}

export const heroStats=(id,lv)=>{const h=HEROES[id],k=1+(lv-1)*.07;return {hp:Math.round(h.hp*k),atk:Math.round(h.atk*k)};};
export const upgradeCost=lv=>40+lv*35;
const PASSIVE=5,has=(b,h)=>b.hero===h&&b.lv>=PASSIVE;
export const chargeOf=b=>has(b,'ball')?2:CHARGE;
export function newBattle({exam,diff,hero,lv=1,hints=3,mode='boss',map=0}){
 const s=heroStats(hero,lv),d=DIFF[diff],ids=MAPS[map].foes;
 const mk=(id,[hp,atk])=>({id,hp:Math.round(hp*d.hp),max:Math.round(hp*d.hp),atk:Math.round(atk*d.atk)});
 const b={exam,diff,hero,lv,mode,map,max:s.hp,hp:s.hp,atk:s.atk,t:MATCH,foe:0,foes:ids.map((id,i)=>mk(id,POWERS[i])),
  combo:0,best:0,charge:0,shield:0,right:0,wrong:0,hints,gadgets:2,double:false,guard:false,freeze:0,gauge:0,clock:0,over:'',log:[]};
 if(mode==='pearl'){b.foes=[mk(ids[2],[1,0])];b.me=1;b.you=0;b.hold=0;b.owner='';}
 if(mode==='knock'){b.foes=[mk(ids[2],[92,17])];b.wins=0;b.losses=0;b.t=240;}
 if(mode==='last'){b.left=10;b.foes=Array.from({length:9},(_,i)=>mk(ids[i%3],[36+i*6,23+i*3]));b.t=240;}
 return b;
}
export const foeOf=b=>b.foes[b.foe];
const PEARL=22; // 一顆珍珠相當於多少傷害
function heal(b,part){
 if(b.mode==='pearl'){b.me+=part*5;return [{type:'gain',n:Math.round(part*5)}];}
 const n=Math.min(b.max-b.hp,Math.round(b.max*part));b.hp+=n;return [{type:'heal',n}];
}
function round(b,won){
 won?b.wins++:b.losses++;b.gauge=0;b.freeze=0;const f=foeOf(b);
 if(b.wins===2)b.over='win';else if(b.losses===2)b.over='lose';else{b.hp=b.max;f.hp=f.max;}
 return {type:'round',won};
}
function strike(b,n){
 n=Math.round(n*(has(b,'crisp')&&b.mode!=='pearl'&&b.hp<b.max/2?1.3:1));
 if(b.mode==='pearl'){const was=Math.floor(b.me);b.me+=n/PEARL;return [{type:'gain',n:Math.floor(b.me)-was}];}
 const f=foeOf(b);f.hp=Math.max(0,f.hp-n);const ev=[{type:'hit',n}];
 if(f.hp)return ev;
 if(b.mode==='knock'){ev.push(round(b,true));return ev;}
 ev.push({type:'down',id:f.id});b.gauge=0;
 if(b.mode==='last'){
  b.left--;b.atk=Math.round(b.atk*1.06);b.hp=Math.min(b.max,b.hp+Math.round(b.max*.05));ev.push({type:'cube'});
  if(b.left===1)b.over='win';else b.foe++;
 }else if(b.foe===b.foes.length-1)b.over='win';else b.foe++;
 return ev;
}
function foeHits(b){
 b.gauge=0;
 if(b.guard){b.guard=false;return [{type:'block'}];}
 if(b.shield){b.shield--;return [{type:'block'}];}
 if(b.mode==='pearl'){const n=Math.min(Math.floor(b.me),has(b,'tofu')?1:2);b.me-=n;b.you+=1;return [{type:'drop',n}];}
 const n=Math.round(foeOf(b).atk*(has(b,'tofu')?.75:1));b.hp=Math.max(0,b.hp-n);const ev=[{type:'hurt',n}];
 if(!b.hp){if(b.mode==='knock')ev.push(round(b,false));else b.over='lose';}
 return ev;
}
export function answer(b,q,ok){
 if(b.over)return [];
 b.log.push({id:q.id,ok,back:!!q.back});
 if(!ok){b.wrong++;b.combo=0;return foeHits(b);}
 b.right++;b.combo++;b.best=Math.max(b.best,b.combo);b.charge=Math.min(chargeOf(b),b.charge+1);if(b.mode!=='knock')b.gauge=0;
 let n=b.atk*q.power*(1+Math.min(5,b.combo-1)*(has(b,'boba')?.2:.1));
 if(q.back)n*=has(b,'corn')?2:1.5;if(b.double){n*=2;b.double=false;}
 if(has(b,'squid')&&(q.say||q.passage))n*=1.2;
 const ev=strike(b,n);
 if(has(b,'lamp')&&!b.over)ev.push(...heal(b,.05));
 return ev;
}
export function useSuper(b){
 if(b.over||b.charge<chargeOf(b))return [];
 b.charge=0;const ev=[{type:'super'}],hit=k=>{if(!b.over)ev.push(...strike(b,b.atk*k));};
 ({boba(){hit(2.5);},tofu(){b.shield=2;ev.push({type:'shield'});hit(1.3);},crisp(){b.gauge=0;hit(2);},mango(){hit(1.5);b.freeze=15;},
  lamp(){ev.push(...heal(b,.4));hit(1.5);},ball(){hit(1.3);hit(1.3);},squid(){b.hints++;hit(2);},corn(){ev.push(...heal(b,.15));hit(2);}})[b.hero]();
 return ev;
}
// 道具。skip、cut、peek 由畫面處理題目
export function useGadget(b,q){
 if(b.over||!b.gadgets||(b.hero==='lamp'&&(!q.options||q.options.length<3)))return null;
 b.gadgets--;
 const type={boba:'double',tofu:'heal',crisp:'skip',mango:'freeze',lamp:'cut',ball:'charge',squid:'peek',corn:'guard'}[b.hero];
 if(type==='double')b.double=true;if(type==='freeze')b.freeze=12;if(type==='guard')b.guard=true;
 if(type==='charge')b.charge=Math.min(chargeOf(b),b.charge+2);if(type==='skip')b.gauge=0;
 return {type,events:type==='heal'?heal(b,.25):[]};
}
// 看解析時不會呼叫 tick，所以讀解析不扣時間
export function tick(b,dt,limit){
 if(b.over)return [];
 b.t=Math.max(0,b.t-dt);b.clock+=dt;const ev=[];
 if(b.mode==='pearl'){
  if(!b.freeze)b.you+=dt/[18.5,14,10.5][b.diff];
  const me=Math.floor(b.me),you=Math.floor(b.you),owner=me>=10&&me>you?'me':you>=10&&you>me?'you':'';
  if(owner!==b.owner){b.owner=owner;b.hold=0;}
  if(owner){b.hold+=dt;if(b.hold>=15){b.over=owner==='me'?'win':'lose';return ev;}}
  if(!b.t){b.over=me>you?'win':me===you?'time':'lose';return ev;}
 }
 if(b.mode==='last'&&Math.floor(b.clock/30)>Math.floor((b.clock-dt)/30)&&b.left>2){b.left--;b.foes.pop();ev.push({type:'out'});}
 if(!b.t){b.over='time';return ev;}
 if(b.freeze){b.freeze=Math.max(0,b.freeze-dt);return ev;}
 const speed=(has(b,'mango')?.8:1)*(b.mode==='last'?1+b.clock/80:1);
 // 三戰兩勝的對手照自己的節奏出手，你答對也不會停
 b.gauge+=dt*speed/(b.mode==='knock'?[13,11,9][b.diff]:limit);if(b.gauge>=1)ev.push(...foeHits(b));
 return ev;
}
export const score=b=>Math.max(0,b.right*100+b.best*30-b.wrong*30+(b.over==='win'?200+Math.round(b.t):0));
export const rankOf=b=>b.over==='win'?1:b.left;
const PLACE=[10,7,5,3,1,0,-1,-2,-3,-4];
export function rewards(b,featured=false){
 const d=DIFF[b.diff],trophies=b.mode==='last'?PLACE[rankOf(b)-1]+(rankOf(b)<=3?b.diff*2:-(rankOf(b)>6)*b.diff):b.over==='win'?d.win:b.over==='time'?(b.right>=5?2:-d.lose):-d.lose;
 return {trophies,coins:(b.right*5+(b.over==='win'?30:0))*(featured?2:1)};
}

/* 進度：獎盃路、每日任務、寶箱、成就 */
export const HATS={cap:'鴨舌帽',crown:'紙皇冠',leaf:'香菜',glasses:'墨鏡',bow:'蝴蝶結',chef:'廚師帽',star:'星星髮夾',helmet:'安全帽'};
export const HATCOST={cap:120,leaf:120,bow:160,glasses:200,chef:240,star:280,helmet:320,crown:500};
export const ROAD=[[10,'coins',60],[20,'hero','crisp'],[30,'map',1],[45,'hero','mango'],[60,'box',1],[70,'map',2],[80,'hero','lamp'],[100,'hat','leaf'],[120,'hero','ball'],[145,'box',2],[170,'hero','squid'],[200,'coins',200],[230,'hero','corn'],[270,'box',3],[320,'hat','crown'],[400,'coins',500]];
export const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const seed=(s,n)=>parseInt(hash(s),36)%n;
export const featuredMode=(day=dayKey())=>Object.keys(MODES)[seed(day,4)];
const QUESTS=[['right',12,'答對 12 題'],['right',20,'答對 20 題'],['win',2,'贏 2 場'],['combo',5,'一場連對 5 題'],['listen',3,'答對 3 題聽力'],['read',3,'答對 3 題閱讀'],['back',2,'打倒 2 隻錯題小怪'],['play',3,'打完 3 場'],['practice',10,'在練習場答對 10 題']];
// 每天三個，不同種類；兩支手機同一天拿到一樣的任務
export function questsFor(day=dayKey()){const out=[];for(let i=0;out.length<3;i++){const q=QUESTS[seed(day+'q'+i,QUESTS.length)];if(!out.some(x=>x[0]===q[0]))out.push(q);}return out;}
export const RARE=[['一般',.55,40],['稀有',.28,70],['超稀有',.13,120],['傳說',.04,250]];
export function rollBox(rnd=Math.random){let x=rnd(),i=0;while(i<3&&x>=RARE[i][1]){x-=RARE[i][1];i++;}return i;}
export const BADGES=[
 ['first','第一攤','打完第一場',s=>s.games>=1],['ten','熟客','打完 10 場',s=>s.games>=10],['win10','地頭蛇','贏 10 場',s=>s.wins>=10],
 ['r100','百題斬','答對 100 題',s=>total(s)[0]>=100],['r500','五百壯士','答對 500 題',s=>total(s)[0]>=500],['learn5','收妖','學會 5 題錯題',s=>s.learned>=5],['learn25','除妖師','學會 25 題錯題',s=>s.learned>=25],
 ['cards12','收集家','拿到 12 張單字卡',s=>s.cards.length>=12],['cardsall','字典成精','收齊單字卡',s=>s.cards.length>=WORDS.length],['modes','全能攤販','四種模式都贏過',s=>Object.keys(MODES).every(m=>s.modeWins[m])],
 ['king','王中王','在王者難度贏一場',s=>s.kingWins>=1],['max','滿級','一個角色升到滿級',s=>Object.values(s.levels).some(l=>l>=MAXLV)],
];
export const total=s=>Object.values(s.kinds).reduce(([r,n],[a,b])=>[r+a,n+b],[0,0]);

/* 程度：ETS 對照，多益聽讀約 550 起是 B1、785 起是 B2、945 起是 C1；雅思 4–5 是 B1、5.5–6.5 是 B2、7 起是 C1 */
export const ratingFrom={toeic:s=>s<350?1:s<550?1.4:s<785?2:s<945?2.7:3,ielts:s=>s<3?1:s<4?1.4:s<5.5?2:s<7?2.7:3};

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
