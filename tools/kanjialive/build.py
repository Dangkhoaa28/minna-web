import json,re,subprocess,os
m=json.load(open('map.json'))
R=json.loads(subprocess.check_output(['node','-e',"global.window={};require('/tmp/work/mw3/data/radicals.js');console.log(JSON.stringify(window.RADICALS.map(r=>[r.n,r.c,r.v])))"]))
main={v['ch']:k for k,v in m.items() if v['ch']}
alias={'長':'nagai','幺':'itogashira','尢':'dainomageashi','麦':'mugi','麥':'mugi','黄':'ki-yellow','黃':'ki-yellow','歯':'ha','齒':'ha','西':'nishi','艸':'kusakanmuri','辵':'shinnyou','邑':'oozato','阜':'kozatohen','戸':'to','网':'amigashira','老':'oikanmuri'}
def inner(path):
  s=open(path,encoding='utf-8').read()
  vb=re.search(r'<svg[^>]*viewBox="([^"]+)"',s).group(1)
  vb=' '.join(('%g'%float(x)) for x in vb.split())
  body=re.search(r'<svg[^>]*>([\s\S]*)</svg>',s).group(1)
  body=re.sub(r'<metadata[\s\S]*?</metadata>|<title[\s\S]*?</title>|<desc[\s\S]*?</desc>|<!--[\s\S]*?-->','',body)
  assert '<script' not in body and '<image' not in body and 'href' not in body, path
  body=re.sub(r'\s+',' ',body).replace('fill="#000000" stroke="none"','').strip()
  body=re.sub(r'(\d)\s+-',r'\1-',body)
  return [vb,body]
out={};names={}
for n,c,v in R:
  name=main.get(c) or alias.get(c)
  if not name: continue
  if any('no-rad-anim' in open(f'ra/radical-animations/{name}{i}.svg').read() for i in range(3)): continue
  out[c]=[inner(f'ra/radical-animations/{name}{i}.svg') for i in range(3)]
  names[c]=name
EXTRA={'西':'nishi','麦':'mugi','黄':'ki-yellow','歯':'ha','亻':'ninben','刂':'rittou','忄':'risshinben','扌':'tehen','氵':'sanzui','犭':'kemonohen','灬':'rekka','礻':'shimesuhen','衤':'koromohen','飠':'shokuhen','⺌':'shoukanmuri','⺍':'tsu'}
for c,name in EXTRA.items():
  if c in out: continue
  if any('no-rad-anim' in open(f'ra/radical-animations/{name}{i}.svg').read() for i in range(3)): continue
  out[c]=[inner(f'ra/radical-animations/{name}{i}.svg') for i in range(3)]; names[c]=name
js='/* Hoạt hình nguồn gốc bộ thủ (3 khung: hình vẽ cổ → giữa → chữ ngày nay).\n   Nguồn: Kanji alive (https://kanjialive.com), github.com/kanjialive/kanji-data-media, giấy phép CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).\n   Đã bỏ phần đầu XML, giữ nguyên hình. Khung toạ độ 1024×1024. */\nwindow.RADICAL_ANIM = '+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open('/tmp/work/mw3/data/radical-anim.js','w',encoding='utf-8').write(js)
print(len(out),'radicals',os.path.getsize('/tmp/work/mw3/data/radical-anim.js')/1e6,'MB')
json.dump(names,open('names.json','w'),ensure_ascii=False)
