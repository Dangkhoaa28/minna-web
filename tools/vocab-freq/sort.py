import json, math, re
from wordfreq import get_frequency_dict
d = get_frequency_dict('ja')
def seg(w):
    # tách tham lam theo từ dài nhất có trong từ điển; gộp tần suất như wordfreq: 1/f = Σ 1/f_i
    i, inv, n = 0, 0.0, 0
    while i < len(w):
        for j in range(len(w), i, -1):
            if w[i:j] in d: inv += 1 / d[w[i:j]]; n += 1; i = j; break
        else: return 0.0
    return max(3.0, math.log10(1 / inv) + 9 - (n - 1))
z = lambda w: math.log10(d[w]) + 9 if w in d else (seg(w) if w else 0.0)
raw = json.load(open('raw.json'))
out = {}; idmap = {}
for lv, off, src in [('n3', 100, '/tmp/work/mw3/data/vocab-n3.js'), ('n2', 200, '/tmp/work/mw3/data/vocab-n2.js')]:
    words = []
    for L in sorted(raw[lv], key=int):
        for i, line in enumerate(raw[lv][L].split('\n')):
            k, r, m = [s.strip() for s in line.split('|')]
            fk = max([z(x) for x in re.split('[、・]', k)] or [0]) if k else 0
            fr = z(r)
            score = fk if k and fk > 0 else (fr if not k else fr - 0.7)
            if '～' in k + r: score = 3.0           # tiền tố / hậu tố: không đo được tần suất riêng
            elif len(k) == 1: score = min(score - 1.0, 4.2)  # chữ đơn bị đếm cả trong từ ghép
            elif not k and len(r) <= 2 and re.fullmatch('[ぁ-ん]+', r): score -= 1.0  # từ kana ngắn dễ trùng với trợ từ
            if score <= 0: score = 3.0
            words.append((score, len(words), int(L), i, line, k, r))
    order = sorted(words, key=lambda w: (-w[0], w[1]))
    parts = {}
    for n, w in enumerate(order):
        NL = off + 1 + min(n // 50, len(order) // 50 - 1 if len(order) % 50 < 25 else n // 50)
        parts.setdefault(NL, []).append(w[4])
        idmap.setdefault(str(w[2]), {})[w[3]] = [NL, len(parts[NL]) - 1]
    out[lv] = (parts, order)
    text = open(src, encoding='utf-8').read()
    head = text[:text.index('window.RAW_')]
    head = head.replace('theo thứ tự あいうえお.', 'theo độ phổ biến: từ hay gặp nhất học trước.')
    head = head.replace('Nghĩa tiếng Việt do Claude dịch.', 'Nghĩa tiếng Việt do Claude dịch.\n// Độ phổ biến: tần suất từ trong tiếng Nhật theo wordfreq (rspeer/wordfreq, dữ liệu CC BY-SA 4.0).')
    var = 'RAW_N3' if lv == 'n3' else 'RAW_N2'
    body = ''.join(f"{L}:`" + '\n'.join(ls) + "`,\n" for L, ls in parts.items())
    open(f'/tmp/freq/vocab-{lv}.js', 'w', encoding='utf-8').write(head + f'window.{var}={{\n' + body + '};\n')
    print(lv, len(order), len(parts), 'zero-score', sum(1 for w in order if w[0] == 0))
    print(' top', [w[5] or w[6] for w in order[:25]])
    print(' end', [w[5] or w[6] for w in order[-15:]])
# compact map: old lesson -> list of [newLesson,newIndex] by old index
m = {L: [v[i] for i in sorted(v)] for L, v in idmap.items()}
open('/tmp/freq/vocab-idmap.js', 'w', encoding='utf-8').write(
 "// Bảng chuyển mã từ N3/N2 cũ (xếp theo あいうえお) sang mã mới (xếp theo độ phổ biến), để giữ tiến độ đã học.\n"
 "// VOCAB_ID_MAP_V1[phần cũ][vị trí cũ] = [phần mới, vị trí mới].\nwindow.VOCAB_ID_MAP_V1=" + json.dumps(m, separators=(',', ':')) + ";\n")
