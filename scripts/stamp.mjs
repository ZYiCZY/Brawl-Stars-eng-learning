// 改了 js 或 css 之後跑一次：在 index.html 蓋上版本，手機才不會新舊檔案混在一起。
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),files=readdirSync(new URL('js/',root)).filter(f=>f.endsWith('.js')).sort();
export function stamped(){
 const h=createHash('sha256');for(const f of [...files.map(f=>'js/'+f),'style.css'])h.update(readFileSync(new URL(f,root)));const v=h.digest('hex').slice(0,8);
 const map=JSON.stringify({imports:Object.fromEntries(files.map(f=>['./js/'+f,`./js/${f}?v=${v}`]))});
 return readFileSync(new URL('index.html',root),'utf8').replace(/<script type="importmap">.*?<\/script>/s,`<script type="importmap">${map}</script>`).replace(/style\.css(\?v=\w+)?"/,`style.css?v=${v}"`).replace(/src="js\/main\.js(\?v=\w+)?"/,`src="js/main.js?v=${v}"`);
}
if(process.argv[1]===new URL(import.meta.url).pathname)writeFileSync(new URL('index.html',root),stamped());
