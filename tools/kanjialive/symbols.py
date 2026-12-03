import json,subprocess,math
K=json.loads(subprocess.check_output(['node','-e',"global.window={};require('/tmp/work/mw3/data/kanji.js');const o={};for(const c of '一二三五九七円年午色昼世')o[c]=window.KANJI[c].p;console.log(JSON.stringify(o))"]))
G='<g fill="none" stroke="#3b2f2f" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round">%s</g>'
def g(b,w=2.6): return G%(w,b)
def T(t,x,y,s=10): return f'<text x="{x}" y="{y}" font-size="{s}" text-anchor="middle" fill="#3b2f2f" stroke="none" font-family="sans-serif" font-weight="700">{t}</text>'
def pencil(x1,x2,y):
  return f'<path d="M{x1+10},{y-5} H{x2} V{y+5} H{x1+10} Z"/><path d="M{x1+10},{y-5} L{x1},{y} L{x1+10},{y+5}"/><path d="M{x1+3},{y-1.5} l0,3" stroke-width="3"/><path d="M{x2-8},{y-5} v10 M{x2-12},{y-5} v10" stroke-width="1.4"/><path d="M{x1+10},{y-1.6} H{x2-12} M{x1+10},{y+1.6} H{x2-12}" stroke-width=".9"/>'
def chop(x1,x2,y,w=5): return f'<path d="M{x1},{y-w/2+1} L{x2},{y-w/2} L{x2},{y+w/2} L{x1},{y+w/2-1} Z"/><path d="M{x2-14},{y-w/2} v{w}" stroke-width="1.2"/>'
def book(x,y,w,h=9,t=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="1.5"/><path d="M{x+4},{y} v{h}" stroke-width="1.2"/><path d="M{x+w-3},{y+2} h-{w*0.25}" stroke-width="1"/>'
F0={
'一':pencil(8,92,52)+'<path d="M6,64 h88" stroke-width="1.2" stroke-dasharray="2 3"/>',
'二':chop(26,74,34)+chop(10,90,64)+'<path d="M20,70 q30,26 60,0" stroke-width="2"/><path d="M24,72 h52" stroke-width="1.4"/>',
'三':book(26,22,48)+book(32,44,36)+book(14,66,72,11)+'<path d="M10,80 h80" stroke-width="1.4"/>',
'五':'<path d="M38,90 V58 C30,52 26,44 24,30 C23,25 30,24 31,30 L35,46"/><path d="M35,46 L36,16 C36,11 43,11 43,16 L44,44"/><path d="M44,44 L47,10 C47,5 54,5 54,10 L53,44"/><path d="M53,44 L58,16 C59,11 65,12 64,17 L60,48"/><path d="M60,48 L68,30 C70,26 76,28 74,33 L64,62 C62,72 60,80 60,90"/>'+T('5',84,22,16),
'九':'<circle cx="34" cy="16" r="7"/><path d="M34,23 L38,52"/><path d="M36,32 L14,40 M36,32 L58,26"/><path d="M38,52 L26,72 L18,90"/><path d="M38,52 L58,62 L78,58"/><circle cx="86" cy="58" r="7"/><path d="M80,54 l12,8 M80,62 l12,-8" stroke-width="1.2"/>'+T('9',76,22,16),
'七':T('7',28,64,54)+'<path d="M50,44 h10 l-3,-3 M60,44 l-3,3" stroke-width="2"/>'+T('7',78,24,54).replace('text-anchor="middle"','text-anchor="middle" transform="rotate(180 78 24)"'),
'円':'<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="34" stroke-width="1.2"/>'+T('100',50,46,18)+T('円',50,70,16)+''.join(f'<circle cx="{50+30*math.cos(a)}" cy="{50+30*math.sin(a)}" r="1.4" stroke-width="1"/>' for a in [i*math.pi/8 for i in range(16)]),
'年':'<rect x="16" y="16" width="68" height="74" rx="4"/><path d="M16,34 H84"/><path d="M30,10 v12 M50,10 v12 M70,10 v12" stroke-width="3"/>'+T('2026',50,30,11)+''.join(f'<rect x="{22+c*11}" y="{40+r*11}" width="7" height="7" stroke-width="1.2"/>' for r in range(4) for c in range(6))+T('365',50,96,0),
'午':'<circle cx="50" cy="56" r="36"/>'+''.join(f'<path d="M{50+30*math.sin(a)},{56-30*math.cos(a)} L{50+34*math.sin(a)},{56-34*math.cos(a)}" stroke-width="2"/>' for a in [i*math.pi/6 for i in range(12)])+'<path d="M50,56 V26" stroke-width="4"/><path d="M50,56 V32" stroke-width="2.4"/><circle cx="50" cy="56" r="2.6"/>'+T('12',50,40,9)+'<circle cx="86" cy="12" r="6"/><path d="M86,2 v3 M86,19 v3 M76,12 h3 M93,12 h3" stroke-width="1.4"/>',
'色':'<path d="M50,12 C24,12 10,30 12,52 C14,74 32,88 52,86 C60,85 60,76 54,72 C50,69 52,62 60,62 C76,62 90,56 90,40 C90,22 72,12 50,12 Z"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="6"/>' for x,y in [(32,32),(52,26),(72,34),(28,56)])+'<path d="M64,92 L92,64" stroke-width="4"/><path d="M92,64 l4,-6 l-2,8 z" stroke-width="2"/>',
'昼':'<circle cx="50" cy="24" r="12"/>'+''.join(f'<path d="M{50+17*math.cos(a)},{24+17*math.sin(a)} l{6*math.cos(a)},{6*math.sin(a)}" stroke-width="1.8"/>' for a in [i*math.pi/4 for i in range(8)])+'<rect x="22" y="60" width="56" height="28" rx="3"/><path d="M22,70 H78 M50,70 V88" stroke-width="1.6"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="3" stroke-width="1.2"/>' for x,y in [(32,79),(40,80),(36,84)])+'<path d="M58,78 h12 M58,83 h12" stroke-width="1.4"/><path d="M14,94 h72" stroke-width="1.4"/>',
'世':'<circle cx="50" cy="50" r="40"/><path d="M10,50 H90 M50,10 V90"/><path d="M50,10 C30,26 30,74 50,90 M50,10 C70,26 70,74 50,90" stroke-width="1.6"/><path d="M16,30 H84 M16,70 H84" stroke-width="1.6"/><path d="M30,36 c6,-4 12,2 8,8 c-4,4 -10,2 -8,-8z M60,58 c8,-2 14,6 6,12 c-6,2 -10,-4 -6,-12z" stroke-width="1.2"/>',
}
F1={
'一':'<path d="M10,50 H90" stroke-width="8"/><path d="M10,50 l8,-4 v8 z" stroke-width="2"/>',
'二':'<path d="M26,36 H74" stroke-width="7"/><path d="M12,64 H88" stroke-width="7"/>',
'三':'<rect x="26" y="24" width="48" height="6" rx="3" stroke-width="3"/><rect x="32" y="46" width="36" height="6" rx="3" stroke-width="3"/><rect x="14" y="70" width="72" height="7" rx="3" stroke-width="3"/>',
'五':'<path d="M22,22 H78" stroke-width="5"/><path d="M50,22 L40,82" stroke-width="5"/><path d="M28,52 H70 V82" stroke-width="5"/><path d="M12,84 H88" stroke-width="5"/>',
'九':'<path d="M44,14 C42,48 34,70 16,86" stroke-width="5"/><path d="M22,40 H62 C62,62 64,78 74,82 C80,84 86,82 88,74" stroke-width="5"/>',
'七':'<path d="M14,46 H86" stroke-width="5"/><path d="M42,18 V72 C42,82 48,84 60,84 H84 V74" stroke-width="5"/>',
'円':'<rect x="16" y="14" width="68" height="76" rx="8" stroke-width="5"/><path d="M50,14 V50 M16,50 H84" stroke-width="5"/>',
'年':'<rect x="16" y="16" width="68" height="74" rx="4" stroke-width="3"/><path d="M28,34 H72 M24,58 H80 M50,34 V90" stroke-width="5"/><path d="M36,34 V58" stroke-width="5"/>',
'午':'<circle cx="50" cy="54" r="34" stroke-width="2" stroke-dasharray="3 4"/><path d="M50,20 V90" stroke-width="5"/><path d="M28,34 H70 M16,58 H84" stroke-width="5"/>',
'色':'<path d="M44,12 L30,30 M44,16 H66 L54,34" stroke-width="5"/><path d="M28,40 V80 C28,86 32,88 40,88 H84 V76 M28,40 H70 V62 H28" stroke-width="5"/>',
'昼':'<path d="M24,16 H72 V30 H24 Z M24,30 C22,46 18,56 12,66 M48,30 C58,44 70,52 86,56" stroke-width="4"/><rect x="34" y="50" width="32" height="30" stroke-width="4"/><path d="M34,65 H66 M16,90 H84" stroke-width="4"/>',
'世':'<path d="M10,46 H90" stroke-width="5"/><path d="M30,20 V80 H80 M50,16 V66 M70,16 V66 H50" stroke-width="5"/>',
}
out={}
for c in F0:
  f2=''.join(f'<path d="{d}"/>' for d in K[c])
  out[c]=[['0 0 100 100',g(F0[c])],['0 0 100 100',g(F1[c],1)],['0 0 109 109',g(f2,5)]]
json.dump(out,open('sym.json','w'),ensure_ascii=False)
h='<html><body style="margin:0;background:#fff"><div style="display:grid;grid-template-columns:repeat(3,440px)">'
for c,fr in out.items(): h+='<div style="border:1px solid #ddd;display:flex;gap:6px;padding:4px">'+''.join(f'<svg viewBox="{vb}" width="136" height="136" style="fill:#3b2f2f;background:#fffdf7">{b}</svg>' for vb,b in fr)+'</div>'
open('sym.html','w').write(h+'</div></body></html>')
