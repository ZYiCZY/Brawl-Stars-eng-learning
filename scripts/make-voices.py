"""用 Kokoro（開源、免費）幫聽力題錄音，再用 Whisper 聽一次，確認念的內容沒有錯。
由 .github/workflows/voices.yml 執行。只錄還沒有的句子，題目刪掉時音檔也會刪掉。"""
import difflib, json, pathlib, re, subprocess, sys
import numpy as np, soundfile as sf, whisper
from kokoro import KPipeline

root = pathlib.Path(__file__).resolve().parents[1]
out = root / "assets/voice"
out.mkdir(parents=True, exist_ok=True)
lines = json.loads(subprocess.check_output(["node", str(root / "scripts/voice-lines.mjs")], text=True))
want = {x["id"] for x in lines}
for old in out.glob("*.mp3"):
    if old.stem not in want:
        old.unlink()
todo = [x for x in lines if not (out / f"{x['id']}.mp3").exists()]
ears = whisper.load_model("small.en") if todo else None
pipes, report, bad = {}, [], []
letters = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
for x in todo:
    lang = x["voice"][0]
    pipes[lang] = pipes.get(lang) or KPipeline(lang_code=lang, repo_id="hexgrad/Kokoro-82M")
    parts = [np.asarray(r.audio) for r in pipes[lang](x["text"], voice=x["voice"], speed=x["speed"])]
    quiet = np.zeros(int(24000 * .15), dtype=np.float32)
    wav = root / "voice.wav"
    sf.write(wav, np.concatenate([quiet, *parts, quiet]), 24000)
    mp3 = out / f"{x['id']}.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "24000", "-ac", "1", "-b:a", "64k", str(mp3)], check=True)
    wav.unlink()
    heard = ears.transcribe(str(mp3), language="en", fp16=False)["text"].strip()
    same = difflib.SequenceMatcher(None, letters(x["text"]), letters(heard), autojunk=False).ratio()
    report.append(f"{same:.2f} {x['voice']} | {x['text']} | {heard}")
    if same < .7:
        bad.append(x["id"])
        mp3.unlink()
pathlib.Path("/tmp/voices.txt").write_text(f"Record {len(todo) - len(bad)} listening lines\n\n" + "\n".join(report) + "\n")
print("\n".join(report))
if bad:
    print("沒過檢查：", bad, file=sys.stderr)
