"""Sinh file MP3 cho câu ví dụ Ngữ pháp (tiếng Nhật + tiếng Trung) bằng edge-tts (giọng Microsoft Neural).

Chạy (cần mạng tới speech.platform.bing.com, cần node + ffmpeg):
    pip install edge-tts
    python tools/tts_grammar.py            # chỉ sinh câu mới/đã sửa
    python tools/tts_grammar.py --force    # sinh lại tất cả

Tên file = mã băm FNV-1a 32 bit (8 chữ số hex, chữ thường) của câu đúng như trong dữ liệu (chuỗi UTF-16 như JS),
giống tools/tts_examples.py. Câu trùng nhau dùng chung 1 file.
Câu lấy từ: ex[0] của GRAMMAR_MINNA1/MINNA/N3/N2 (ja) và GRAMMAR_ZH_HSK1-3 (zh); thêm phần chi tiết
GRAMMAR_ZH_DETAIL: forms[i][0], x[i][0], fix[1][0], ord[i][1]; GRAMMAR_JA_DETAIL: forms[i][0], x[i][0].

Kết quả:
    audio/gram/ja/<hash>.mp3, audio/gram/zh/<hash>.mp3
    data/audio-grammar.js   window.GRAMMAR_AUDIO = { base: "audio/gram/", ja: [hash,...], zh: [hash,...] }
    tools/tts-grammar-cache.json   (mã băm nội dung + giọng, để biết câu nào cần sinh lại)
Tiếng Nhật đọc bản kana lấy từ window.FURIGANA (data/furigana.js) để đọc đúng âm; câu không có furigana thì đọc nguyên câu (bỏ {…}).
"""
import asyncio, hashlib, json, os, re, subprocess, sys, tempfile

import edge_tts

ROOT = os.environ.get("MINNA_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio", "gram")
CACHE = os.path.join(ROOT, "tools", "tts-grammar-cache.json")
MANIFEST = os.path.join(ROOT, "data", "audio-grammar.js")
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")

FILES = {
    "ja": ["grammar.js", "grammar-ja-detail.js", "furigana.js"],
    "zh": ["grammar-zh.js", "grammar-zh-detail.js"],
}
VOICE = {"ja": "ja-JP-NanamiNeural", "zh": "zh-CN-XiaoxiaoNeural"}
RATE = {"ja": "-10%", "zh": "-15%"}
BITRATE = "32k"
# MINNA_TRUST_CACHE=1: coi câu đã có trong cache là đã có file (khi chạy trên máy không có thư mục audio cũ).
TRUST_CACHE = os.environ.get("MINNA_TRUST_CACHE") == "1"


def fnv1a(s):
    """FNV-1a 32 bit trên các đơn vị UTF-16 (giống charCodeAt trong JS)."""
    h = 0x811C9DC5
    b = s.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return "%08x" % h


def load(lang):
    """Trả về danh sách (câu gốc, câu để đọc)."""
    js = ("global.window={};const fs=require('fs');for(const f of process.argv.slice(1))eval(fs.readFileSync(f,'utf8'));"
          "const W=window,out=[];const add=(t,sp)=>{if(t)out.push([t,sp||t]);};"
          "const kana=(t)=>{const m=(W.FURIGANA||{})[t];const r=m?m.replace(/\\{([^|{}]+)\\|([^{}]+)\\}/g,'$2'):String(t).replace(/\\{[^}]+\\}/g,'');return r.indexOf('→')<0?r:r.replace(/\\s*→\\s*/g,'、');};"
          "if(process.env.L==='ja'){for(const k of ['GRAMMAR_MINNA1','GRAMMAR_MINNA','GRAMMAR_N3','GRAMMAR_N2'])for(const g of W[k]||[])for(const e of g.ex||[])add(e[0],kana(e[0]));"
          "for(const d of Object.values(W.GRAMMAR_JA_DETAIL||{})){(d.forms||[]).forEach(f=>f&&add(f[0],kana(f[0])));(d.x||[]).forEach(e=>add(e[0],kana(e[0])));}}"
          "else{for(const k of ['GRAMMAR_ZH_HSK1','GRAMMAR_ZH_HSK2','GRAMMAR_ZH_HSK3'])for(const g of W[k]||[])for(const e of g.ex||[])add(e[0]);"
          "for(const d of Object.values(W.GRAMMAR_ZH_DETAIL||{})){(d.forms||[]).forEach(f=>f&&add(f[0]));(d.x||[]).forEach(e=>add(e[0]));"
          "if(d.fix&&d.fix[1])add(d.fix[1][0]);(d.ord||[]).forEach(o=>add(o[1]));}}"
          "process.stdout.write(JSON.stringify(out))")
    paths = [os.path.join(ROOT, "data", f) for f in FILES[lang]]
    return json.loads(subprocess.check_output(["node", "-e", js] + paths, env={**os.environ, "L": lang}))


async def synth(text, voice, rate, dst):
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as t:
        raw = t.name
    try:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, voice, rate=rate, proxy=PROXY).save(raw)
                if os.path.getsize(raw) > 0:
                    break
            except Exception:  # mạng chập chờn: thử lại
                if attempt == 3:
                    raise
                await asyncio.sleep(2 + attempt * 3)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-ac", "1", "-ar", "24000",
                        "-b:a", BITRATE, dst], check=True)
    finally:
        os.remove(raw)


async def main(force):
    cache = {}
    if os.path.exists(CACHE) and not force:
        cache = json.load(open(CACHE, encoding="utf-8"))
    have = {"ja": set(), "zh": set()}
    jobs = []
    for lang in ("ja", "zh"):
        os.makedirs(os.path.join(OUT, lang), exist_ok=True)
        seen = {}
        for raw, text in load(lang):
            name = fnv1a(raw)
            if name in seen:
                if seen[name] != raw:
                    print("TRÙNG MÃ BĂM", lang, name, seen[name], raw, file=sys.stderr)
                continue
            seen[name] = raw
            h = hashlib.sha1(("%s|%s|%s|%s" % (text, VOICE[lang], RATE[lang], BITRATE)).encode()).hexdigest()[:12]
            ck = "%s/%s" % (lang, name)
            dst = os.path.join(OUT, lang, name + ".mp3")
            if cache.get(ck) == h and (os.path.exists(dst) or TRUST_CACHE):
                have[lang].add(name)
                continue
            jobs.append((ck, h, text, lang, name, dst))
    print("Cần sinh:", len(jobs), "câu", flush=True)
    sem = asyncio.Semaphore(12)
    done = 0

    async def run(job):
        nonlocal done
        ck, h, text, lang, name, dst = job
        async with sem:
            try:
                await synth(text, VOICE[lang], RATE[lang], dst)
                cache[ck] = h
                have[lang].add(name)
            except Exception as e:
                print("LỖI", ck, e, file=sys.stderr)
                cache.pop(ck, None)
            done += 1
            if done % 200 == 0:
                print(done, "/", len(jobs), flush=True)
                json.dump(cache, open(CACHE, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)

    await asyncio.gather(*(run(j) for j in jobs))
    json.dump(cache, open(CACHE, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
    manifest = {"base": "audio/gram/", "ja": sorted(have["ja"]), "zh": sorted(have["zh"])}
    with open(MANIFEST, "w", encoding="utf-8") as f:
        f.write("// Danh sách file MP3 đọc câu ví dụ Ngữ pháp (tools/tts_grammar.py, giọng Microsoft Edge Neural).\n")
        f.write("// File: base + lang + '/' + fnv1a32(câu gốc) + '.mp3' (8 chữ hex thường, băm trên mã UTF-16 như charCodeAt).\n")
        f.write("// Mã băm không có trong danh sách = chưa có file (dùng giọng trình duyệt).\n")
        f.write("window.GRAMMAR_AUDIO = " + json.dumps(manifest, separators=(",", ":")) + ";\n")
    print("Xong. ja:", len(have["ja"]), "zh:", len(have["zh"]), "Manifest:", MANIFEST)


if __name__ == "__main__":
    asyncio.run(main("--force" in sys.argv))
