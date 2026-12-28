// 用手機尺寸真的玩一輪：node tests/play.smoke.cjs http://127.0.0.1:8123/ 截圖資料夾
const {chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{
 const [,,url,out]=process.argv,br=await chromium.launch(),errs=[];
 const phone=async(size)=>{const c=await br.newContext({viewport:size||{width:390,height:844},hasTouch:true,isMobile:true,permissions:['clipboard-read','clipboard-write']});
  await c.addInitScript(()=>{delete Navigator.prototype.share;delete window.speechSynthesis;const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){window.__clip=this.src.split('/').pop().replace('.mp3','');this.addEventListener('playing',()=>window.__heard=(window.__heard||0)+1,{once:true});return play.call(this);};});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/ERR_|Failed to load/.test(m.text())&&errs.push(m.text()));return p;};
 const shot=(p,n)=>out&&p.screenshot({path:`${out}/${n}.png`});
 const wide=async p=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'畫面太寬');
 const enter=async(p,n,s)=>{await p.fill('#name',n);await p.fill('#score',String(s));await p.click('#start .btn');};
 const seen={};
 // 打一場。miss：第幾題故意答錯
 const fight=async(p,miss=[],tag='')=>{
  const bank=await p.evaluate(async()=>{const E=await import('./js/engine.js');window.__E=E;return true;});
  for(let i=0;i<60;i++){
   if(await p.locator('text=這場的錯題').count()||await p.locator('[data-a=share]').count())return i;
   const k=await p.locator('.kind span').first().textContent();await wide(p);
   if(!seen[k]){seen[k]=1;await shot(p,`q-${tag}-${Object.keys(seen).length}`);}
   if(await p.locator('.super.ready').count()){await p.click('.super');await p.waitForTimeout(800);if(await p.locator('[data-a=share]').count())return i;}
   const ans=await p.evaluate(()=>{const E=window.__E,stem=document.querySelector('.stem').textContent,clip=window.__clip,ps=document.querySelector('.passage b')?.textContent;
    const q=[...E.BANK.toeic,...E.BANK.ielts].find(q=>q.stem===stem&&(!q.say||q.id===clip)&&(!ps||q.title===ps));return q&&{a:E.answerOf(q),type:!!q.accept};});assert.ok(ans,'找不到題目');
   if(await p.locator('[data-a=replay]').count()){await p.waitForFunction(()=>window.__heard,null,{timeout:5000});assert.equal(await p.locator('[data-a=skiplisten]').count(),0,'音檔放不出來');}
   const wrong=miss.includes(i);
   if(ans.type){await p.fill('#typed',wrong?'zzz':ans.a);await p.click('#fill .btn');}
   else{const bs=p.locator('.opts button'),n=await bs.count();for(let j=0;j<n;j++){const t=await bs.nth(j).textContent();if((t===ans.a)!==wrong){await bs.nth(j).click();break;}}}
   await p.waitForSelector('.sheet');assert.equal(await p.locator('.sheet.good').count(),wrong?0:1);if(wrong&&i===miss[0])await shot(p,'wrong-'+tag);
   await p.click('[data-a=next]');
  }
  throw Error('打不完');
 };
 const a=await phone(),b=await phone({width:360,height:640});
 await a.goto(url);await shot(a,'1-setup');await enter(a,'阿吉',650);await shot(a,'2-home');await wide(a);
 assert.match(await a.textContent('#app'),/B1–B2/);
 await a.click('[data-a=fight]');await fight(a,[1,2],'toeic');await a.waitForTimeout(300);await shot(a,'3-result');assert.match(await a.textContent('h1'),/拿下/);
 await a.click('[data-a=share]');await a.waitForTimeout(200);const msg=await a.evaluate(()=>navigator.clipboard.readText());assert.match(msg,/#d=/);
 // 朋友從連結進來：先設定，再接受戰帖
 const link=msg.split('\n')[1];await b.goto(link);await enter(b,'<b>小魚</b>',830);assert.match(await b.textContent('.note'),/阿吉/);assert.match(await b.textContent('#app'),/B2–C1/);await shot(b,'4-duel');
 await b.click('[data-a=duel]');await fight(b,[0],'small');assert.match(await b.textContent('.vs'),/阿吉/);await shot(b,'5-duel-result');await b.click('[data-a=share]');await b.waitForTimeout(200);
 const back=await b.evaluate(()=>navigator.clipboard.readText());
 await a.click('#tabs [data-v=pals]');await a.fill('#paste',back);await a.click('[data-a=paste]');assert.match(await a.textContent('.note'),/<b>小魚/);assert.equal(await a.locator('.stage .you').count(),1);await shot(a,'6-home-rival');
 await a.click('[data-a=noduel]');await a.click('[data-a=exam][data-v=ielts]');await a.click('[data-a=fight]');await fight(a,[],'ielts');await a.click('[data-a=again]');await fight(a,[0],'ielts');
 for(const v of ['heroes','book','pals']){await a.click(`#tabs [data-v=${v}]`);await wide(a);await shot(a,'7-'+v);}
 await a.click('#tabs [data-v=home]');assert.ok(await a.locator('[data-a=box]').count(),'應該有寶箱');await a.click('[data-a=box]');await shot(a,'8-box');
 const t1=await a.evaluate(()=>JSON.parse(localStorage['night-market-rumble-v1']));await a.reload();assert.equal((await a.evaluate(()=>JSON.parse(localStorage['night-market-rumble-v1']))).trophies,t1.trophies);assert.equal(t1.cards.length,1);
 // 時間：看解析時要停，離開要算輸
 await a.click('[data-a=fight]');await a.waitForTimeout(1300);const c1=await a.textContent('#clock');assert.notEqual(c1,'3:00');
 await a.click('[data-a=quit]');const c2=await a.textContent('#clock');await a.waitForTimeout(1300);assert.equal(await a.textContent('#clock'),c2);await a.click('[data-a=giveup]');assert.match(await a.textContent('h1'),/趴/);
 assert.deepEqual(errs,[]);console.log('全部通過，看過的題型：',Object.keys(seen).join('、'));await br.close();
})().catch(e=>{console.error(e);process.exit(1);});
