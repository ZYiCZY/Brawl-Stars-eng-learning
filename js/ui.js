// 各頁面共用的小工具和存檔。
import * as E from './engine.js';
import {load,save,payQuests} from './store.js';
import {heroArt} from './art.js';
import {sfx as play} from './sound.js';
export let S=load();
export const setS=s=>{S=s;keep();};
let saved=()=>{};export const onSave=f=>saved=f;
export const keep=()=>{save(S);saved();};
export const $=s=>document.querySelector(s);
export const app=$('#app'),tabs=$('#tabs');
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const EXAM={toeic:'多益',ielts:'雅思'};
export const sfx=n=>play(n,S.quiet);
let timer;export const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(timer);timer=setTimeout(()=>e.classList.remove('on'),2600);};
export const seg=(act,items,on,label)=>`<div class="seg" role="group" aria-label="${label}">${items.map(([v,t,off])=>`<button data-a="${act}" data-v="${v}" aria-pressed="${String(v)===String(on)}" ${off?'disabled':''}>${t}</button>`).join('')}</div>`;
export const me=()=>heroArt(S.hero,S.hat);
export const pct=([r,n])=>n?Math.round(r/n*100):0;
export const wide=(n,label='')=>`<div class="track" role="img" aria-label="${label||n+'%'}"><i style="width:${Math.max(0,Math.min(100,n))}%"></i></div>`;
export function quests(){const got=payQuests(S);if(got.length){keep();toast(got.includes(9)?'今天的任務全部完成，送你一個寶箱':'任務完成，金幣 +'+40*got.length);}}
export function wrongItem(q,extra=''){
 return `<li><small>${E.KIND[q.kind]}${extra}</small><p lang="en">${esc(q.blank?q.title+'：'+q.stem:q.say||q.stem)}</p>${q.passage?`<details><summary>看短文</summary><p class="passage" lang="en">${esc(q.passage)}</p></details>`:''}<p>答案：<b lang="en">${esc(E.answerOf(q))}</b></p><small>${esc(q.why)}</small></li>`;
}
export async function copy(text,msg){try{await navigator.clipboard.writeText(text);toast(msg);}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();toast(ok?msg:'複製失敗，請再按一次');}}
