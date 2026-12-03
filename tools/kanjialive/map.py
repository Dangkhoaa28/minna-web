import csv,unicodedata,os,json,re
rows=list(csv.DictReader(open('repo/language-data/japanese-radicals.csv',encoding='utf-8')))
files=set(f[:-4] for f in os.listdir('ra/radical-animations'))
dis={('⼄','otsu'):'otsu-nine',('⽕','hi'):'hi-fire',('⽕','hihen'):'hihen-fire',('⾔','gen'):'gen-word',('⻩','ki'):'ki-yellow'}
m={}
for r in rows:
  ch=r['Radical'] or ''; base=r['Variant-of'] or ''
  key=r['Reading-R']; owner=ch if ch else base
  name=dis.get((base if not ch else ch,key), dis.get((owner,key),key))
  if not all(name+str(i) in files for i in range(3)): continue
  nf=unicodedata.normalize('NFKC',ch) if ch else ''
  m.setdefault(name,{'ch':nf,'of':unicodedata.normalize('NFKC',base),'r':key,'pos':r['Position-R'],'mean':r['Meaning']})
print(len(m)); json.dump(m,open('map.json','w'),ensure_ascii=False,indent=0)
