"""Sinh MP3 phát âm từ vựng tiếng Nhật bằng edge-tts (giọng Nanami, -10%, giống câu ví dụ).

Chạy (cần mạng tới speech.platform.bing.com, cần node + ffmpeg):
    pip install edge-tts
    python tools/tts_words.py            # chỉ sinh từ mới/đã sửa
    python tools/tts_words.py --force    # sinh lại tất cả

Tên file = fnv1a(cách đọc đã làm sạch), làm sạch giống speakTts trong js/ui/components.js:
bỏ [..], ～, － rồi cắt khoảng trắng hai đầu. Từ trùng cách đọc dùng chung 1 file.

Kết quả:
    audio/word/ja/<hash>.mp3
    data/audio-words.js   window.WORD_AUDIO = { base: "audio/word/", ja: [hash,...] }
    tools/tts-words-cache.json
"""
import asyncio, hashlib, json, os, re, subprocess, sys, tempfile

import edge_tts

ROOT = os.environ.get("MINNA_ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio", "word", "ja")
CACHE = os.path.join(ROOT, "tools", "tts-words-cache.json")
MANIFEST = os.path.join(ROOT, "data", "audio-words.js")
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
FILES = ["vocab-n5.js", "vocab.js", "vocab-n3.js", "vocab-n2.js"]
VOICE, RATE, BITRATE = "ja-JP-NanamiNeural", "-10%", "32k"


def fnv1a(s):
    h = 0x811C9DC5
    b = s.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return "%08x" % h


def clean(reading):
    return re.sub(r"\[[^\]]*\]|[～－]", "", reading or "").strip()


def load():
    js = ("global.window={};const fs=require('fs');for(const f of process.argv.slice(1))eval(fs.readFileSync(f,'utf8'));"
          "const r={...window.RAW_N5,...window.RAW,...window.RAW_N3,...window.RAW_N2};const o=[];"
          "for(const l in r)for(const line of r[l].split('\\n'))o.push((line.split('|')[1]||'').trim());"
          "process.stdout.write(JSON.stringify(o))")
    return json.loads(subprocess.check_output(["node", "-e", js] + [os.path.join(ROOT, "data", f) for f in FILES]))


async def synth(text, dst):
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as t:
        raw = t.name
    try:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, VOICE, rate=RATE, proxy=PROXY).save(raw)
                if os.path.getsize(raw) > 0:
                    break
            except Exception:
                if attempt == 3:
                    raise
                await asyncio.sleep(2 + attempt * 3)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-ac", "1", "-ar", "24000", "-b:a", BITRATE, dst], check=True)
    finally:
        os.remove(raw)


async def main(force):
    cache = {} if force or not os.path.exists(CACHE) else json.load(open(CACHE, encoding="utf-8"))
    os.makedirs(OUT, exist_ok=True)
    have, jobs, seen = set(), [], {}
    for reading in load():
        text = clean(reading)
        if not text:
            continue
        name = fnv1a(text)
        if name in seen:
            if seen[name] != text:
                print("TRÙNG MÃ BĂM", name, seen[name], text, file=sys.stderr)
            continue
        seen[name] = text
        h = hashlib.sha1(("%s|%s|%s|%s" % (text, VOICE, RATE, BITRATE)).encode()).hexdigest()[:12]
        dst = os.path.join(OUT, name + ".mp3")
        if cache.get(name) == h and os.path.exists(dst):
            have.add(name)
            continue
        jobs.append((name, h, text, dst))
    print("Cần sinh:", len(jobs), "từ", flush=True)
    sem = asyncio.Semaphore(12)
    done = 0

    async def run(job):
        nonlocal done
        name, h, text, dst = job
        async with sem:
            try:
                await synth(text, dst)
                cache[name] = h
                have.add(name)
            except Exception as e:
                print("LỖI", name, text, e, file=sys.stderr)
                cache.pop(name, None)
            done += 1
            if done % 200 == 0:
                print(done, "/", len(jobs), flush=True)
                json.dump(cache, open(CACHE, "w", encoding="utf-8"))

    await asyncio.gather(*(run(j) for j in jobs))
    json.dump(cache, open(CACHE, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
    with open(MANIFEST, "w", encoding="utf-8") as f:
        f.write("// Danh sách file MP3 phát âm từ vựng tiếng Nhật (giọng Microsoft Nanami), sinh bằng tools/tts_words.py.\n")
        f.write("window.WORD_AUDIO=" + json.dumps({"base": "audio/word/", "ja": sorted(have)}, separators=(",", ":")) + ";\n")
    print("Xong:", len(have), "file", flush=True)


if __name__ == "__main__":
    asyncio.run(main("--force" in sys.argv))
