"""Sinh file MP3 cho câu ví dụ từ vựng (tiếng Nhật + tiếng Trung) bằng edge-tts (giọng Microsoft Neural).

Chạy (cần mạng tới speech.platform.bing.com, cần node + ffmpeg):
    pip install edge-tts
    python tools/tts_examples.py            # chỉ sinh câu mới/đã sửa
    python tools/tts_examples.py --force    # sinh lại tất cả

Tên file = mã băm FNV-1a 32 bit (8 chữ số hex, chữ thường) của câu hiển thị ex[0] (chuỗi UTF-16 như JS),
nên app tính lại được tên file từ câu mà không cần bảng tra theo từ. Câu trùng nhau dùng chung 1 file.

Kết quả:
    audio/ex/ja/<hash>.mp3, audio/ex/zh/<hash>.mp3
    data/audio-examples.js   window.EXAMPLE_AUDIO = { base: "audio/ex/", ja: [hash,...], zh: [hash,...] }
    tools/tts-examples-cache.json   (mã băm nội dung + giọng, để biết câu nào cần sinh lại)
Tiếng Nhật đọc bản kana (thay {漢字|かな} bằng かな) để đọc đúng âm như phần ghi chú trong examples-ja-*.js.
"""
import asyncio, hashlib, json, os, re, subprocess, sys, tempfile

import edge_tts

ROOT = os.environ.get("MINNA_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio", "ex")
CACHE = os.path.join(ROOT, "tools", "tts-examples-cache.json")
MANIFEST = os.path.join(ROOT, "data", "audio-examples.js")
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")

FILES = {
    "ja": ["examples-ja-n5.js", "examples-ja-n4.js", "examples-ja-n3.js", "examples-ja-n2.js"],
    "zh": ["examples-zh-hsk1.js", "examples-zh-hsk2.js", "examples-zh-hsk3.js"],
}
GLOBAL = {"ja": "JA_EXAMPLES", "zh": "ZH_EXAMPLES"}
VOICE = {"ja": "ja-JP-NanamiNeural", "zh": "zh-CN-XiaoxiaoNeural"}
RATE = {"ja": "-10%", "zh": "-15%"}
BITRATE = "32k"


def fnv1a(s):
    """FNV-1a 32 bit trên các đơn vị UTF-16 (giống charCodeAt trong JS)."""
    h = 0x811C9DC5
    b = s.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return "%08x" % h


def load(lang):
    js = "global.window={};const fs=require('fs');for(const f of process.argv.slice(1))eval(fs.readFileSync(f,'utf8'));" \
         "process.stdout.write(JSON.stringify(window.%s))" % GLOBAL[lang]
    paths = [os.path.join(ROOT, "data", f) for f in FILES[lang]]
    return json.loads(subprocess.check_output(["node", "-e", js] + paths))


def speak_text(lang, ex):
    if lang == "zh":
        return ex[0]
    kana = re.sub(r"\{([^|{}]+)\|([^{}]+)\}", r"\2", ex[1] or "")
    return kana if kana.strip() else ex[0]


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
        for key, ex in load(lang).items():
            if not isinstance(ex, list) or not ex or not ex[0]:
                continue
            name = fnv1a(ex[0])
            if name in seen:
                if seen[name] != ex[0]:
                    print("TRÙNG MÃ BĂM", lang, name, seen[name], ex[0], file=sys.stderr)
                continue
            seen[name] = ex[0]
            text = speak_text(lang, ex)
            h = hashlib.sha1(("%s|%s|%s|%s" % (text, VOICE[lang], RATE[lang], BITRATE)).encode()).hexdigest()[:12]
            ck = "%s/%s" % (lang, name)
            dst = os.path.join(OUT, lang, name + ".mp3")
            if cache.get(ck) == h and os.path.exists(dst):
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
    manifest = {"base": "audio/ex/", "ja": sorted(have["ja"]), "zh": sorted(have["zh"])}
    with open(MANIFEST, "w", encoding="utf-8") as f:
        f.write("// Danh sách file MP3 đọc câu ví dụ từ vựng (tools/tts_examples.py, giọng Microsoft Edge Neural).\n")
        f.write("// File: base + lang + '/' + fnv1a32(câu ex[0]) + '.mp3' (8 chữ hex thường, băm trên mã UTF-16 như charCodeAt).\n")
        f.write("// Mã băm không có trong danh sách = chưa có file (dùng giọng trình duyệt).\n")
        f.write("window.EXAMPLE_AUDIO = " + json.dumps(manifest, separators=(",", ":")) + ";\n")
    print("Xong. ja:", len(have["ja"]), "zh:", len(have["zh"]), "Manifest:", MANIFEST)


if __name__ == "__main__":
    asyncio.run(main("--force" in sys.argv))
