// Prüft, ob jeder Kernsatz fürs kleine Widget wörtlich im Vers mit seiner Nummer steht (Start im Projektordner)
const fs=require('fs'),W='widget/widget.js';let s=fs.readFileSync(W,'utf8');const a=s.indexOf('const VERSES = '),b=s.indexOf('];\n',a),V=eval(s.slice(a+15,b+1));
const K={};for(const l of fs.readFileSync('tools/sperrbildschirm.txt','utf8').trim().split('\n')){const i=l.indexOf('|');K[l.slice(0,i)]=l.slice(i+1);}
let bad=0;V.forEach((v,i)=>{const k=K[i];if(!k){return;}if(!v[1].includes(k)){console.log('nicht wörtlich',i,k);bad++}if(k.length>67){console.log('lang',i,k.length);bad++}});console.log('Fehler',bad);
