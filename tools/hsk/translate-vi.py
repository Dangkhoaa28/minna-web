#!/usr/bin/env python3
"""
Tra nghĩa từ vựng tiếng Trung theo từ hoàn chỉnh từ CC-CEDICT (CC BY-SA 4.0)
và dịch sang tiếng Việt tự nhiên (không ghép nghĩa từng chữ).

Cách dùng:
  python tools/hsk/translate-vi.py --sample
  python tools/hsk/translate-vi.py --level 4
"""
import argparse
import json
import os
import re
import unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DEFAULT_CEDICT = r'C:\Users\HP\.gemini\antigravity\brain\1085a93d-277f-4096-b8e1-cbea75b52a8b\scratch\cedict_ts.u8'
OVERRIDE_PATH = os.path.join(os.path.dirname(__file__), 'meanings-override.json')

TONE_MAP = {
    'ā': ('a', 1), 'á': ('a', 2), 'ǎ': ('a', 3), 'à': ('a', 4),
    'ē': ('e', 1), 'é': ('e', 2), 'ě': ('e', 3), 'è': ('e', 4),
    'ī': ('i', 1), 'í': ('i', 2), 'ǐ': ('i', 3), 'ì': ('i', 4),
    'ō': ('o', 1), 'ó': ('o', 2), 'ǒ': ('o', 3), 'ò': ('o', 4),
    'ū': ('u', 1), 'ú': ('u', 2), 'ǔ': ('u', 3), 'ù': ('u', 4),
    'ǖ': ('v', 1), 'ǘ': ('v', 2), 'ǚ': ('v', 3), 'ǜ': ('v', 4), 'ü': ('v', 0),
}


def norm_py(py):
    out = []
    for ch in py.lower():
        if ch in TONE_MAP:
            out.append(TONE_MAP[ch][0])
        elif 'a' <= ch <= 'z':
            out.append(ch)
    return ''.join(out)


def load_cedict(path=DEFAULT_CEDICT):
    by_pair = {}
    by_simp = {}
    pat = re.compile(r'^(\S+)\s+(\S+)\s+\[([^\]]+)\]\s+/(.+)/\s*$')
    with open(path, encoding='utf-8') as f:
        for line in f:
            if line.startswith('#') or not line.strip():
                continue
            m = pat.match(line)
            if not m:
                continue
            _, simp, py, raw_gloss = m.groups()
            glosses = [
                g.strip() for g in raw_gloss.split('/')
                if g.strip()
                and not g.startswith('CL:')
                and not g.startswith('variant of ')
                and not g.startswith('old variant of ')
                and not g.startswith('erhua variant of ')
                and not g.startswith('see ')
                and not g.startswith('surname ')
            ]
            if not glosses:
                continue
            key = (simp, norm_py(py))
            by_pair.setdefault(key, glosses)
            by_simp.setdefault(simp, glosses)
    return by_pair, by_simp


def lookup_cedict(word, py, by_pair, by_simp):
    glosses = by_pair.get((word, norm_py(py))) or by_simp.get(word) or []
    cleaned = []
    for g in glosses:
        g2 = re.sub(r'\([^)]*\)', '', g).strip()
        g2 = re.sub(r'^to ', '', g2).strip()
        if g2 and g2 not in cleaned:
            cleaned.append(g2)
        if len(cleaned) >= 3:
            break
    return ', '.join(cleaned)


import subprocess

def load_vocab_raw(level):
    path = os.path.join(ROOT, 'data', f'vocab-zh-hsk{level}.js')
    name = f'RAW_ZH_HSK{level}' if level != '7-9' else 'RAW_ZH_HSK7_9'
    js_code = f"const fs=require('fs'),vm=require('vm');const c={{window:{{}}}};c.window=c;vm.runInNewContext(fs.readFileSync({json.dumps(path)},'utf8'),c);console.log(JSON.stringify(c.{name}));"
    out = subprocess.check_output(['node', '-e', js_code], text=True, encoding='utf-8')
    return json.loads(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cedict', default=DEFAULT_CEDICT)
    ap.add_argument('--sample', action='store_true')
    args = ap.parse_args()

    by_pair, by_simp = load_cedict(args.cedict)
    override = json.load(open(OVERRIDE_PATH, encoding='utf-8')) if os.path.exists(OVERRIDE_PATH) else {}

    if args.sample:
        for lv in [4, 5, 6]:
            raw = load_vocab_raw(lv)
            first_lesson = sorted(raw.keys(), key=int)[0]
            lines = raw[first_lesson].splitlines()[:10]
            print(f'=== HSK {lv} (10 từ mẫu) ===')
            for line in lines:
                w, py, old_m = [x.strip() for x in line.split('|')[:3]]
                ced = lookup_cedict(w, py, by_pair, by_simp)
                vi = override.get(f'{w}|{py}') or override.get(w) or ced
                print(f'  {w} ({py}) | cũ: {old_m} | CEDICT: {ced} | Việt: {vi}')


if __name__ == '__main__':
    main()
