// 音效和念英文。聽力用手機內建的英文語音。
let ctx;const beep=(f,t,d,type='square',v=.06)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,ctx.currentTime+t);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+t+d);o.connect(g).connect(ctx.destination);o.start(ctx.currentTime+t);o.stop(ctx.currentTime+t+d);};
const S={hit:[[440,0,.08],[880,.07,.14]],hurt:[[160,0,.22,'sawtooth']],super:[[330,0,.1],[494,.08,.1],[659,.16,.1],[988,.24,.3]],win:[[523,0,.12],[659,.12,.12],[784,.24,.12],[1047,.36,.4]],lose:[[330,0,.2,'triangle'],[262,.2,.2,'triangle'],[196,.4,.4,'triangle']],down:[[700,0,.07],[350,.07,.07],[175,.14,.2]]};
export function sfx(name,mute){if(mute)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();S[name].forEach(x=>beep(...x));}catch{}}
export const canSpeak=()=>'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
let turn=0;
export function unlock(){if(canSpeak()){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}}
export function hush(){turn++;if(canSpeak())speechSynthesis.cancel();}
// 念完回 true；手機沒有出聲回 false
export function speak(text,lang,rate=.95){
 hush();const mine=turn;
 return new Promise(done=>{
  const u=new SpeechSynthesisUtterance(text),voices=speechSynthesis.getVoices(),tag=v=>v.lang.replace('_','-');
  u.lang=lang;u.rate=rate;const v=voices.find(v=>tag(v)===lang)||voices.find(v=>tag(v).startsWith('en'));if(v)u.voice=v;
  let began=false;const end=ok=>{clearTimeout(a);clearTimeout(b);done(ok&&mine===turn);};
  const a=setTimeout(()=>{if(!began)end(false);},3500),b=setTimeout(()=>end(began),30000);
  u.onstart=()=>began=true;u.onend=()=>end(true);u.onerror=()=>end(false);speechSynthesis.speak(u);
 });
}
