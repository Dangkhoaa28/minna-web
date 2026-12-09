"""Sinh file MP3 cho từng câu hội thoại luyện nghe (tiếng Trung + tiếng Nhật) bằng edge-tts.

Chạy (cần mạng tới speech.platform.bing.com, cần node + ffmpeg):
    pip install edge-tts
    python tools/tts_dialogs.py            # chỉ sinh câu mới/đã sửa
    python tools/tts_dialogs.py --force    # sinh lại tất cả

Kết quả:
    audio/dlg/zh/<bài>-<câu>.mp3, audio/dlg/ja/<bài>-<câu>.mp3  (câu đánh số từ 0, 2 chữ số)
    data/audio-dialogs.js   window.DIALOG_AUDIO = { base, zh: {bài: [1,0,...]}, ja: {...} }
    tools/tts-dialogs-cache.json   (mã băm nội dung + giọng, để biết câu nào cần sinh lại)
Mỗi nhân vật một giọng nam/nữ, tốc độ chậm hơn chút, nén mono 32 kbps.
"""
import asyncio, hashlib, json, os, re, subprocess, sys, tempfile

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio", "dlg")
CACHE = os.path.join(ROOT, "tools", "tts-dialogs-cache.json")
MANIFEST = os.path.join(ROOT, "data", "audio-dialogs.js")
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")

FILES = {
    "zh": ["dialogs-zh-hsk1.js", "dialogs-zh-hsk2.js", "dialogs-zh-hsk3.js"],
    "ja": ["dialogs-ja-n5.js", "dialogs-ja-n4.js", "dialogs-ja-n3.js", "dialogs-ja-n2.js"],
}
GLOBAL = {"zh": "ZH_DIALOGS", "ja": "JA_DIALOGS"}
# An (nhân vật chính, nữ) luôn giọng nữ chính. (giọng, pitch). Nhân vật thứ hai cùng giới: zh đổi giọng khác, ja (chỉ có 1 nam 1 nữ) đổi cao độ.
VOICES = {
    "zh": {"F": [("zh-CN-XiaoxiaoNeural", "+0Hz"), ("zh-CN-XiaoyiNeural", "+0Hz")],
           "M": [("zh-CN-YunxiNeural", "+0Hz"), ("zh-CN-YunyangNeural", "+0Hz")]},
    "ja": {"F": [("ja-JP-NanamiNeural", "+0Hz"), ("ja-JP-NanamiNeural", "-8Hz")],
           "M": [("ja-JP-KeitaNeural", "+0Hz"), ("ja-JP-KeitaNeural", "+10Hz")]},
}
RATE = {"zh": "-15%", "ja": "-10%"}
BITRATE = "32k"

MALE_PREFIX = ("thầy", "anh", "bác", "ông", "chú", "bố")
FEMALE_PREFIX = ("cô", "chị", "bà", "mẹ", "em gái")
MALE = {"vương minh", "tanaka", "suzuki", "yamada", "kimura", "tài xế", "cảnh sát", "trưởng phòng",
        "giáo sư", "phó giáo sư", "thợ cắt tóc", "chủ quán"}
FEMALE = {"an", "lý nguyệt", "lin", "sato", "thủ thư", "người dẫn chương trình"}


def gender(vi_name):
    n = vi_name.strip().lower()
    if n.startswith(FEMALE_PREFIX) or n in FEMALE:
        return "F"
    if n.startswith(MALE_PREFIX) or n in MALE:
        return "M"
    return None


def cast(lang, roles):
    """Trả về {vai: (giọng, pitch)} cho bài."""
    ga, gb = gender(roles["A"][1]), gender(roles["B"][1])
    if ga is None and gb is None:
        ga, gb = "F", "M"
    elif ga is None:
        ga = "M" if gb == "F" else "F"
    elif gb is None:
        gb = "M" if ga == "F" else "F"
    # Nữ: An giữ giọng nữ chính, các nhân vật nữ khác giọng nữ phụ (giữ cố định giữa các bài).
    # Nam: giọng nam chính; nếu cả hai vai đều nam thì vai B giọng nam phụ.
    def pick(r, g):
        if g == "F":
            return VOICES[lang]["F"][0 if roles[r][1].strip().lower() == "an" else 1]
        return VOICES[lang]["M"][1 if (r == "B" and ga == gb) else 0]
    return {"A": pick("A", ga), "B": pick("B", gb)}


def load(lang):
    js = "global.window={};const fs=require('fs');for(const f of process.argv.slice(1))eval(fs.readFileSync(f,'utf8'));" \
         "process.stdout.write(JSON.stringify(window.%s))" % GLOBAL[lang]
    paths = [os.path.join(ROOT, "data", f) for f in FILES[lang]]
    return json.loads(subprocess.check_output(["node", "-e", js] + paths))


def speak_text(lang, d, line):
    if lang == "zh":
        return line[1]
    # Tiếng Nhật: đọc câu chữ Hán (ngữ điệu tự nhiên hơn), riêng tên riêng thay bằng cách đọc trong furigana.
    names = set(d.get("n") or [])
    out = re.sub(r"\{([^|}]+)\|([^}]+)\}", lambda m: m.group(2) if m.group(1) in names else m.group(1), line[2] or "")
    return out if out.replace(" ", "") else line[1]


async def synth(text, voice, pitch, rate, dst):
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as t:
        raw = t.name
    try:
        for attempt in range(4):
            try:
                await edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, proxy=PROXY).save(raw)
                if os.path.getsize(raw) > 0:
                    break
            except Exception as e:  # mạng chập chờn: thử lại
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
    manifest = {"base": "audio/dlg/"}
    jobs = []
    for lang in ("zh", "ja"):
        os.makedirs(os.path.join(OUT, lang), exist_ok=True)
        data = load(lang)
        manifest[lang] = {}
        for lid, d in data.items():
            voices = cast(lang, d["r"])
            manifest[lang][lid] = [1] * len(d["lines"])
            for i, line in enumerate(d["lines"]):
                text = speak_text(lang, d, line)
                voice, pitch = voices.get(line[0], voices["A"])
                key = "%s/%s-%02d" % (lang, lid, i)
                h = hashlib.sha1(("%s|%s|%s|%s|%s" % (text, voice, pitch, RATE[lang], BITRATE)).encode()).hexdigest()[:12]
                dst = os.path.join(OUT, key + ".mp3")
                if cache.get(key) == h and os.path.exists(dst):
                    continue
                jobs.append((key, h, text, voice, pitch, RATE[lang], dst, lang, lid, i))
    print("Cần sinh:", len(jobs), "câu")
    sem = asyncio.Semaphore(12)
    done = 0

    async def run(job):
        nonlocal done
        key, h, text, voice, pitch, rate, dst, lang, lid, i = job
        async with sem:
            try:
                await synth(text, voice, pitch, rate, dst)
                cache[key] = h
            except Exception as e:
                print("LỖI", key, e, file=sys.stderr)
                manifest[lang][lid][i] = 0
                cache.pop(key, None)
            done += 1
            if done % 50 == 0:
                print(done, "/", len(jobs))
                json.dump(cache, open(CACHE, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)

    await asyncio.gather(*(run(j) for j in jobs))
    json.dump(cache, open(CACHE, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
    with open(MANIFEST, "w", encoding="utf-8") as f:
        f.write("// Danh sách file MP3 đọc hội thoại luyện nghe (tools/tts_dialogs.py, giọng Microsoft Edge Neural).\n")
        f.write("// File: base + lang + '/' + bài + '-' + số câu 2 chữ số + '.mp3', ví dụ audio/dlg/zh/1001-00.mp3.\n")
        f.write("// Mỗi bài là mảng theo thứ tự câu: 1 = có file, 0 = chưa có (dùng giọng trình duyệt).\n")
        f.write("window.DIALOG_AUDIO = " + json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("Xong. Manifest:", MANIFEST)


if __name__ == "__main__":
    asyncio.run(main("--force" in sys.argv))
