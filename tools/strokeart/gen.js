global.window={};require(__dirname+'/../../data/kanji.js');
const {svgPathProperties}=require('svg-path-properties') /* npm i svg-path-properties */;
const K=window.KANJI;
const r1=v=>Math.round(v*10)/10;
// ---------- primitives ----------
const P={
 drop:(x,y,a,s=1,c='#4dabf7')=>`<path d="M0,-6 C3,-2 4,1 4,3 A4,4 0 0 1 -4,3 C-4,1 -3,-2 0,-6Z" fill="${c}" stroke="#1864ab" stroke-width=".8" transform="translate(${r1(x)},${r1(y)}) rotate(${r1(a)}) scale(${s})"/>`,
 leaf:(x,y,a,s=1,c='#40c057')=>`<path d="M0,0 C3,-4 9,-4 12,0 C9,4 3,4 0,0Z" fill="${c}" stroke="#2b8a3e" stroke-width=".8" transform="translate(${r1(x)},${r1(y)}) rotate(${r1(a)}) scale(${s})"/>`,
 flame:(x,y,s=1)=>`<g transform="translate(${r1(x)},${r1(y)}) scale(${s})"><path d="M0,-14 C6,-6 8,-2 7,3 A7,7 0 0 1 -7,3 C-8,-2 -5,-5 -3,-9 C-2,-5 -1,-4 0,-3 C1,-6 1,-10 0,-14Z" fill="#ff922b" stroke="#e8590c" stroke-width="1"/><path d="M0,-4 C3,0 3,2 3,3 A3,3 0 0 1 -3,3 C-3,1 -1,-1 0,-4Z" fill="#ffe066"/></g>`,
 head:(x,y,r=7,c='#ffd8a8',k='#495057')=>`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${c}" stroke="${k}" stroke-width="1.6"/><circle cx="${r1(x-2.3)}" cy="${r1(y-1)}" r=".9" fill="#343a40"/><circle cx="${r1(x+2.3)}" cy="${r1(y-1)}" r=".9" fill="#343a40"/><path d="M${r1(x-2.2)},${r1(y+2)} q2.2,2 4.4,0" fill="none" stroke="#343a40" stroke-width=".9"/>`,
 hand:(x,y,c='#ffd8a8')=>`<circle cx="${r1(x)}" cy="${r1(y)}" r="3.6" fill="${c}" stroke="#495057" stroke-width="1.2"/>`,
 grass:(x,y,s=1)=>`<path d="M${r1(x-3*s)},${r1(y)} l-1.5,-5 M${r1(x)},${r1(y)} l0,-7 M${r1(x+3*s)},${r1(y)} l1.5,-5" stroke="#2f9e44" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
 snow:(x,y)=>`<path d="M${r1(x-7)},${r1(y+6)} L${r1(x)},${r1(y-2)} L${r1(x+7)},${r1(y+6)} l-3,-2 -2,3 -2,-3 -2,3 -2,-3Z" fill="#fff" stroke="#adb5bd" stroke-width=".8"/>`,
 apple:(x,y)=>`<g transform="translate(${r1(x)},${r1(y)})"><circle r="5" fill="#fa5252" stroke="#c92a2a" stroke-width="1"/><path d="M0,-5 l1,-3" stroke="#8b5a2b" stroke-width="1.3"/><path d="M1,-7 c3,-2 5,0 5,0 c-2,2 -4,1 -5,0Z" fill="#40c057"/><circle cx="-1.8" cy="-1.5" r="1.2" fill="#fff" opacity=".7"/></g>`,
 arrowhead:(x,y,a,c,s=1)=>`<path d="M0,0 L-9,-5.5 L-7,0 L-9,5.5Z" fill="${c}" transform="translate(${r1(x)},${r1(y)}) rotate(${r1(a)}) scale(${s})"/>`,
 wheel:(x,y,r=6)=>`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="#343a40"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r*.4}" fill="#ced4da"/>`,
 star:(x,y,r=3,c='#ffd43b')=>{let d='';for(let i=0;i<10;i++){const a=Math.PI/5*i-Math.PI/2,q=i%2?r*.45:r;d+=(i?'L':'M')+r1(x+q*Math.cos(a))+','+r1(y+q*Math.sin(a));}return `<path d="${d}Z" fill="${c}" stroke="#f08c00" stroke-width=".6"/>`},
 nugget:(x,y)=>`<path d="M${x-5},${y+3} L${x-3},${y-3} L${x+3},${y-4} L${x+6},${y+1} L${x+2},${y+5}Z" fill="#ffd43b" stroke="#e67700" stroke-width="1"/><path d="M${x-1},${y-2} l2,0" stroke="#fff" stroke-width="1.2"/>`,
 pebble:(x,y,a)=>`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="5.5" ry="4" fill="#a9825a" stroke="#6b4423" stroke-width="1" transform="rotate(${r1(a)} ${r1(x)} ${r1(y)})"/>`,
 grain:(x,y,a)=>`<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="2.6" ry="1.6" fill="#fcc419" stroke="#e67700" stroke-width=".6" transform="rotate(${r1(a)} ${r1(x)} ${r1(y)})"/>`,
 foot:(x,y,a)=>`<g transform="translate(${x},${y}) rotate(${a})" fill="#adb5bd"><ellipse rx="2.4" ry="3.6"/><circle cx="-1.6" cy="-5" r=".9"/><circle cx="0" cy="-5.6" r=".9"/><circle cx="1.6" cy="-5" r=".9"/></g>`,
};
// ---------- scenes ----------
const SCENE={
 none:'',
 sky:`<rect width="109" height="109" rx="10" fill="#e7f5ff"/><path d="M0,96 Q30,90 55,95 T109,93 V109 H0Z" fill="#d3f9d8"/>`,
 skyplain:`<rect width="109" height="109" rx="10" fill="#e7f5ff"/>`,
 ground:`<rect width="109" height="109" rx="10" fill="#e7f5ff"/><path d="M0,88 H109 V109 H0Z" fill="#e9d8c4"/>`,
 under:`<rect width="109" height="109" rx="10" fill="#e7f5ff"/><path d="M0,30 H109 V109 H0Z" fill="#f1e3d3"/>`,
 river:`<rect width="109" height="109" rx="10" fill="#e3fafc"/><path d="M0,0 H9 Q4,55 10,109 H0Z M109,0 H99 Q104,55 98,109 H109Z" fill="#b2f2bb"/>`,
 night:`<rect width="109" height="109" rx="10" fill="#1b2a4a"/>`,
 rain:`<rect width="109" height="109" rx="10" fill="#e9ecef"/>`,
 field:`<rect width="109" height="109" rx="10" fill="#fff9db"/><path d="M0,90 H109 V109 H0Z" fill="#d8f5a2"/>`,
 warm:`<rect width="109" height="109" rx="10" fill="#fff4e6"/>`,
 room:`<rect width="109" height="109" rx="10" fill="#fff8f0"/>`,
 sunset:`<defs><linearGradient id="SG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe8cc"/><stop offset="1" stop-color="#ffc078"/></linearGradient></defs><rect width="109" height="109" rx="10" fill="url(#SG)"/>`,
 snowy:`<rect width="109" height="109" rx="10" fill="#edf2ff"/>`,
 paper:`<rect width="109" height="109" rx="10" fill="#f8f9fa"/>`,
 pink:`<rect width="109" height="109" rx="10" fill="#fff0f6"/>`,
};
// ---------- stroke styles ----------
const SKIN='#ffd8a8';
function S(code,G,o){ // G: geometry helpers; o: kanji options
 const tone=o.tone||'#495057';
 const ang=G.ang, at=G.at;
 const base=(c,w=7)=>({c,w,deco:''});
 switch(code){
  case 'w': {const r=base('#1c7ed6',7);const [x,y]=at(1);r.under=`<path d="${G.d}" stroke="#a5d8ff" stroke-width="14" fill="none" stroke-linecap="round"/>`;r.deco=P.drop(x,y+7,0,1.1);return r;}
  case 'W': {const r=base('#1c7ed6',6.5);r.under=`<path d="${G.d}" stroke="#a5d8ff" stroke-width="12" fill="none" stroke-linecap="round"/>`;const [x,y]=at(1);r.deco=P.drop(x+ (G.dx(1)*6),y+(G.dy(1)*6),ang(1)-90,.9);return r;}
  case 't': return base('#8b5a2b',9);
  case 'b': {const r=base('#8b5a2b',6);for(const t of [.2,.5,.85]){const [x,y]=at(t);r.deco+=P.leaf(x,y,ang(t)-60,1)+P.leaf(x,y,ang(t)+60+180,1);}return r;}
  case 'r': {const r=base('#a0703f',5.5);const [x,y]=at(1);r.deco=`<path d="M${x},${y} l${r1(G.dx(1)*5-3)},${r1(G.dy(1)*5+2)} M${x},${y} l${r1(G.dx(1)*5+3)},${r1(G.dy(1)*5+1)}" stroke="#a0703f" stroke-width="2" stroke-linecap="round"/>`;return r;}
  case 'f': {const r=base('#e8590c',7);r.under=`<path d="${G.d}" stroke="#ffd8a8" stroke-width="13" fill="none" stroke-linecap="round"/>`;const [x,y]=at(0);r.deco=P.flame(x,y-2,.8);return r;}
  case 's': {const r=base('#f76707',6);const [x,y]=at(0);r.deco=P.flame(x,y-1,.55);return r;}
  case 'P': {const r=base(tone,7);const [x,y]=at(0);r.deco=P.head(x-G.dx(0)*8,y-G.dy(0)*8-1,6.5,SKIN,tone);r.front=1;return r;}
  case 'p': return base(tone,7);
  case 'a': {const r=base(tone,6.5);const [x,y]=at(1);r.deco=P.hand(x,y);return r;}
  case 'A': {const r=base(tone,6.5);const [x,y]=at(1),[u,v]=at(0);r.deco=P.hand(x,y)+P.hand(u,v);return r;}
  case 'g': {const r=base('#8d6e3f',8);for(const t of [.15,.5,.85]){const [x,y]=at(t);r.deco+=P.grass(x,y-4);}return r;}
  case 'G': return base('#2f9e44',7);
  case 'L': {const r=base('#37b24d',6.5);const [x,y]=at(1);r.deco=P.leaf(x,y,ang(1)-20,1.1);return r;}
  case 'S': {const r=base('#2f9e44',7);const [x,y]=at(0);r.deco=P.leaf(x,y,-40,1.2)+P.leaf(x,y,-140,1.2);return r;}
  case 'R': {const r=base('#e8a317',5.5);for(const t of [.15,.4,.65,.9]){const [x,y]=at(t);r.deco+=P.grain(x+G.nx(t)*3,y+G.ny(t)*3,ang(t)+30)+P.grain(x-G.nx(t)*3,y-G.ny(t)*3,ang(t)-30);}return r;}
  case 'm': {const r=base('#5c940d',8);return r;}
  case 'k': {const r=base('#74a9cf',7);return r;}
  case 'd': {const r=base('#339af0',5);const [x,y]=at(.6);r.deco=P.drop(x,y+1,ang(.5)-90,1.15);return r;}
  case 'o': {const r=base('#f59f00',7.5);r.under=`<path d="${G.d}" stroke="#ffec99" stroke-width="13" fill="none" stroke-linecap="round"/>`;return r;}
  case 'n': return base('#fcc419',7);
  case 'y': {const r=base('#e0a800',7);r.under=`<path d="${G.d}" stroke="#fff3bf" stroke-width="12" fill="none" stroke-linecap="round"/>`;return r;}
  case 'Y': {const r=base('#e0a800',5);const [x,y]=at(.5);r.under=P.nugget(Math.round(x),Math.round(y)).replace(/x-5|x\+6/g,m=>m);r.under=`<circle cx="${x}" cy="${y}" r="7" fill="#fff3bf" stroke="#fcc419" stroke-width="1"/>`;return r;}
  case 'T': {const r=base('#fab005',5);const [x,y]=at(.5);r.under=P.star(x,y,9,'#fff3bf');return r;}
  case 'D': {const r=base('#8b5a2b',5);const [x,y]=at(.55);r.under=`<ellipse cx="${x}" cy="${y}" rx="7.5" ry="6" fill="#e9d8c4" stroke="#a9825a" stroke-width="1" transform="rotate(${ang(.5)} ${x} ${y})"/>`;return r;}
  case 'h': return base('#c92a2a',7);
  case 'x': return base(o.box||'#495057',6.5);
  case 'X': {const r=base('#868e96',6.5);r.under=`<path d="${G.d}" stroke="#e9ecef" stroke-width="11" fill="none" stroke-linecap="round"/>`;return r;}
  case 'l': return base('#e64980',6.5);
  case 'e': return base('#a0522d',6.5);
  case 'i': return base('#1c7ed6',6.5);
  case 'u': return base('#2f9e44',6.5);
  case 'c': {const r=base('#9c6644',6.5);const [x,y]=at(.5);r.deco=P.apple(x,y-9);return r;}
  case 'C': return base('#e599f7',6.5);
  case 'J': {const r=base('#e03131',6.5);const [x,y]=at(1);r.deco=P.arrowhead(x+G.dx(1)*4,y+G.dy(1)*4,ang(1),'#e03131');return r;}
  case 'K': {const r=base('#e03131',6.5);const [x,y]=at(0);r.deco=P.arrowhead(x-G.dx(0)*4,y-G.dy(0)*4,ang(0)+180,'#e03131');return r;}
  case 'F': {const r=base('#e03131',5);const [x,y]=at(1);r.deco=`<path d="M${x},${y-3} l10,4 -10,4Z" fill="#ff6b6b"/>`;return r;}
  case 'E': {const r=base('#495057',6);const [x,y]=at(0),[u,v]=at(1);r.deco=P.wheel(x,y)+P.wheel(u,v);r.front=1;return r;}
  case 'V': {const r=base('#91a7ff',6);r.dash='2 0';r.under=`<path d="${G.d}" stroke="#edf2ff" stroke-width="12" fill="none" stroke-linecap="round"/>`;return r;}
  case 'q': {const r=base('#868e96',9);r.over=`<path d="${G.d}" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/>`;return r;}
  case 'H': {const r=base('#adb5bd',6);r.under=`<path d="${G.d}" stroke="#f1f3f5" stroke-width="12" fill="none" stroke-linecap="round"/>`;return r;}
  case 'M': {const r=base('#d9480f',8);return r;}
  case 'Z': {const r=base('#fab005',7);r.under=`<path d="${G.d}" stroke="#fff3bf" stroke-width="15" fill="none" stroke-linecap="round"/>`;const [x,y]=at(.5);r.deco=`<path d="M${x+6},${y-14} l-6,9 h5 l-7,10" stroke="#f59f00" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`;return r;}
  case 'B': {const r=base('#1c1c1c',4.5);const [x,y]=at(1);r.deco=`<path d="M${x-3},${y-6} Q${x},${y+8} ${x+3},${y-6}Z" fill="#343a40"/>`+`<circle cx="${x}" cy="${y+8}" r="2.3" fill="#343a40"/>`;return r;}
  case 'z': return base(tone,6.5);
  case 'Q': return base('#7048e8',6.5); // tím (số)
  case 'O': {const r=base('#1c7ed6',6.5);return r;}
  case 'E2': return base('#f783ac',6.5);
  default: throw new Error('style '+code);
 }
}
// ---------- extras ----------
const EX={
 rays:(x,y,r,n=12)=>{let s='';for(let i=0;i<n;i++){const a=2*Math.PI*i/n;s+=`<path d="M${r1(x+r*Math.cos(a))},${r1(y+r*Math.sin(a))} L${r1(x+(r+8)*Math.cos(a))},${r1(y+(r+8)*Math.sin(a))}" stroke="#fcc419" stroke-width="3" stroke-linecap="round"/>`;}return s;},
 glow:(x,y,r,c='#fff3bf')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,
 sun:(x,y,r=8)=>EX.rays(x,y,r+2,10)+`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd43b" stroke="#f59f00" stroke-width="1.2"/>`,
 stars:(...pts)=>{let s='';for(let i=0;i<pts.length;i+=2)s+=P.star(pts[i],pts[i+1],2.6,'#fff3bf');return s;},
 badge:(t,x=95,y=12)=>`<g transform="translate(${x},${y})"><rect x="${-4-t.length*3.2}" y="-7.5" width="${8+t.length*6.4}" height="15" rx="7.5" fill="#7048e8"/><text y="4.6" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff" font-family="system-ui,sans-serif">${t}</text></g>`,
 text:(t,x,y,size=12,c='#495057')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${c}" font-family="system-ui,sans-serif">${t}</text>`,
 arrow:(x1,y1,x2,y2,c='#e03131')=>{const a=Math.atan2(y2-y1,x2-x1)*180/Math.PI;return `<path d="M${x1},${y1} L${x2},${y2}" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 3"/>`+P.arrowhead(x2,y2,a,c,.8);},
 heart:(x,y,s=1)=>`<path d="M0,3 C-6,-2 -6,-7 -3,-8 C-1,-9 0,-7 0,-6 C0,-7 1,-9 3,-8 C6,-7 6,-2 0,3Z" fill="#ff6b6b" transform="translate(${x},${y}) scale(${s})"/>`,
 steam:(x,y)=>`<path d="M${x},${y} q-4,-5 0,-10 t0,-10 M${x+8},${y} q-4,-5 0,-10 t0,-10" stroke="#adb5bd" stroke-width="2" fill="none" stroke-linecap="round"/>`,
 waves:(x,y,dir=1)=>`<path d="M${x},${y-6} q${4*dir},6 0,12 M${x+5*dir},${y-10} q${6*dir},10 0,20" stroke="#7048e8" stroke-width="2" fill="none" stroke-linecap="round"/>`,
 clock:(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#ced4da" stroke-width="2"/>`,
 cloud:(x,y,s=1,c='#fff')=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-12,4 a6,6 0 0 1 2,-11 a8,8 0 0 1 15,-2 a6,6 0 0 1 8,7 a5,5 0 0 1 -1,6Z" fill="${c}" stroke="#ced4da" stroke-width="1"/></g>`,
 snowflake:(x,y)=>`<g stroke="#74c0fc" stroke-width="1.4" stroke-linecap="round"><path d="M${x-4},${y} h8 M${x},${y-4} v8 M${x-3},${y-3} l6,6 M${x+3},${y-3} l-6,6"/></g>`,
 face:(x,y)=>`<circle cx="${x-4}" cy="${y}" r="1.3" fill="#343a40"/><circle cx="${x+4}" cy="${y}" r="1.3" fill="#343a40"/><path d="M${x-3},${y+4} q3,2.5 6,0" stroke="#343a40" stroke-width="1.2" fill="none"/><circle cx="${x-7}" cy="${y+3}" r="1.8" fill="#ffa8a8"/><circle cx="${x+7}" cy="${y+3}" r="1.8" fill="#ffa8a8"/>`,
 pupil:(x,y)=>`<circle cx="${x}" cy="${y}" r="6" fill="#4dabf7"/><circle cx="${x}" cy="${y}" r="3" fill="#1b2a4a"/><circle cx="${x+1.5}" cy="${y-1.5}" r="1.1" fill="#fff"/>`,
 target:(x,y)=>`<circle cx="${x}" cy="${y}" r="26" fill="#fff5f5"/><circle cx="${x}" cy="${y}" r="17" fill="#ffe3e3"/><circle cx="${x}" cy="${y}" r="8" fill="#ffc9c9"/>`,
 zz:(x,y)=>`<text x="${x}" y="${y}" font-size="10" font-weight="700" fill="#748ffc" font-family="system-ui">z</text><text x="${x+6}" y="${y-7}" font-size="13" font-weight="700" fill="#748ffc" font-family="system-ui">Z</text>`,
 feet:(...p)=>{let s='';for(let i=0;i<p.length;i+=3)s+=P.foot(p[i],p[i+1],p[i+2]);return s;},
 sprout:(x,y)=>`<path d="M${x},${y+4} v-5" stroke="#2f9e44" stroke-width="1.6"/>`+P.leaf(x,y-1,-30,.5)+P.leaf(x,y-1,-150,.5),
 gem:(x,y)=>`<path d="M${x-6},${y-2} l3,-4 h6 l3,4 -6,7Z" fill="#63e6be" stroke="#087f5b" stroke-width="1"/>`,
 ink:(x,y)=>P.drop(x,y,0,.9,'#343a40'),
 flag:(x,y)=>`<path d="M${x},${y} v-14" stroke="#495057" stroke-width="1.6"/><path d="M${x},${y-14} l10,3.5 -10,3.5Z" fill="#fa5252"/>`,
 bubble:(x,y,t)=>`<g transform="translate(${x},${y})"><rect x="-10" y="-8" width="20" height="14" rx="6" fill="#fff" stroke="#adb5bd" stroke-width="1.2"/><path d="M-4,6 l-3,5 l7,-5" fill="#fff" stroke="#adb5bd" stroke-width="1.2" stroke-linejoin="round"/><text y="3" text-anchor="middle" font-size="9" font-weight="700" fill="#495057" font-family="system-ui">${t}</text></g>`,
 apples:(...p)=>{let s='';for(let i=0;i<p.length;i+=2)s+=P.apple(p[i],p[i+1]);return s;},
 grassrow:(y,...xs)=>xs.map(x=>P.grass(x,y)).join(''),
 shade:(x,y,w,h,c='#ffe3e3')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`,
 logs:(x,y)=>`<path d="M${x-14},${y} L${x+14},${y-5} M${x-14},${y-5} L${x+14},${y}" stroke="#8b5a2b" stroke-width="4" stroke-linecap="round"/>`,
 smoke:(x,y)=>EX.cloud(x,y,.6,'#f1f3f5'),
 coin:(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3bf" stroke="#fcc419" stroke-width="2"/>`,
 book:(x,y)=>`<g transform="translate(${x},${y})"><path d="M0,0 C-5,-3 -11,-3 -15,-1 V9 C-11,7 -5,7 0,10Z M0,0 C5,-3 11,-3 15,-1 V9 C11,7 5,7 0,10Z" fill="#fff" stroke="#1c7ed6" stroke-width="1.3"/></g>`,
 compass:(x,y)=>`<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="#adb5bd"/><path d="M${x},${y-6} l3,6 h-6Z" fill="#e03131"/><path d="M${x},${y+6} l3,-6 h-6Z" fill="#adb5bd"/>`+EX.text('B',x,y-10,7,'#e03131'),
};
EX.snow=P.snow;
const BEHIND=new Set(['rays','glow','sun','clock','target','shade','coin','stars','cloud']);
// ---------- render ----------
function geom(d){const p=new svgPathProperties(d),L=p.getTotalLength();
 const at=t=>{const q=p.getPointAtLength(L*Math.min(1,Math.max(0,t)));return [r1(q.x),r1(q.y)]};
 const tan=t=>{const a=at(Math.max(0,t-.06)),b=at(Math.min(1,t+.06));let dx=b[0]-a[0],dy=b[1]-a[1];const n=Math.hypot(dx,dy)||1;return [dx/n,dy/n]};
 return {d,at,ang:t=>{const [x,y]=tan(t);return Math.atan2(y,x)*180/Math.PI},dx:t=>tan(t)[0],dy:t=>tan(t)[1],nx:t=>-tan(t)[1],ny:t=>tan(t)[0]};}
function render(ch,spec){
 const k=K[ch];const codes=spec.s.split(' ');
 if(codes.length!==k.p.length) throw new Error(ch+' needs '+k.p.length+' styles, got '+codes.length);
 let back=SCENE[spec.bg||'none'],under='',strokes='',deco='',front='',over='';
 const XS=(spec.x||[]).map(e=>Array.isArray(e[1])?[e[0],e[1]]:[e[0],e.slice(1)]);
 for(const [n,a] of XS) if(BEHIND.has(n)) back+=EX[n](...a);
 k.p.forEach((d,i)=>{const G=geom(d);const st=S(codes[i],G,spec);
  if(st.under)under+=st.under;
  strokes+=`<path class="sa" d="${d}" stroke="${st.c}" stroke-width="${st.w}"/>`;
  if(st.over)over+=st.over;
  (st.front?front:(deco)); if(st.front)front+=st.deco; else deco+=st.deco;});
 for(const [n,a] of XS) if(!BEHIND.has(n)) front+=EX[n](...a);
 return back+under+`<g fill="none" stroke-linecap="round" stroke-linejoin="round">${strokes}</g>`+over+deco+front;
}
module.exports={render,K};
