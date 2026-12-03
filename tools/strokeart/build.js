const {render,K}=require('./gen');const SP=require('./spec');
const out={};const miss=[];
for(const [c,v] of Object.entries(K)){if(v.lv!==5)continue; if(!SP[c]){miss.push(c);continue;} out[c]=render(c,SP[c]);}
for(const c of Object.keys(SP)) if(!out[c]&&K[c]&&K[c].lv!==5) out[c]=render(c,SP[c]);
console.log('done',Object.keys(out).length,'missing',miss.join(''));
require('fs').writeFileSync(__dirname+'/art.json',JSON.stringify(out));
let h='<html><body style="margin:0;background:#fff;font-family:sans-serif"><div style="display:grid;grid-template-columns:repeat(10,120px);gap:6px;padding:6px">';
for(const [c,s] of Object.entries(out)) h+=`<div style="text-align:center"><svg viewBox="0 0 109 109" width="118" height="118">${s}</svg><div style="font-size:14px">${c} ${K[c].vi.split(/[;,]/)[0]}</div></div>`;
require('fs').writeFileSync(__dirname+'/sheet.html',h+'</div></body></html>');
