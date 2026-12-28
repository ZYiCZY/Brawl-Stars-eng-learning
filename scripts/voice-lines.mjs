// 列出要錄音的聽力題：[{id, text, voice, speed}]。檔名就是題目編號，改了句子就會重錄。
import {BANK,LISTEN} from '../js/engine.js';
const VOICES={'en-US':['af_heart','am_michael','af_bella','am_fenrir'],'en-GB':['bf_emma','bm_george','bf_isabella','bm_fable']},n={};
const seen=new Set(),out=[];
for(const q of Object.values(BANK).flat())if(LISTEN.has(q.kind)&&!seen.has(q.id)){
 seen.add(q.id);const own=q.say.startsWith('My name is Lucy')||q.say.includes('this is Amy'),list=VOICES[q.voice],i=n[q.voice]=(n[q.voice]??-1)+1;
 out.push({id:q.id,text:q.say,voice:own?list[0]:list[i%list.length],speed:[.88,.95,1][q.lv-1]});
}
console.log(JSON.stringify(out));
