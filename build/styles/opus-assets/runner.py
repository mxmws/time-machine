"""Ask Opus to draw only the assets listed in the catalog."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import time
import os

os.umask(0o077)
model = "claude-opus-5-5"
catalog = json.loads(Path("catalog.json").read_text(encoding="utf-8"))
brief = Path("brief.txt").read_text(encoding="utf-8")
assert len({asset["id"] for batch in catalog for asset in batch}) == 20
start = time.monotonic()

def draw(job):
    index, batch = job
    ids = {asset["id"] for asset in batch}
    prompt = brief + "\n\n" + json.dumps(batch, ensure_ascii=False)
    print("Drawing batch", index, sorted(ids), flush=True)
    for attempt in range(1, 3):
        response = subprocess.run(
            ["claude", "-p", "--model", model, "--output-format", "json", "--tools", "",
             "--strict-mcp-config", "--disable-slash-commands", "--no-session-persistence",
             "--system-prompt", "You draw original SVG illustrations for a historical tabletop game. Follow the art brief and output valid JSON."],
            input=prompt, text=True, encoding="utf-8", capture_output=True, timeout=600)
        Path(f"response-{index}-{attempt}.json").write_text(response.stdout, encoding="utf-8")
        try:
            answer = json.loads(response.stdout)
            models = list(answer.get("modelUsage", {}))
            if response.returncode or answer.get("is_error") or model not in models:
                raise ValueError(f"CLI exit {response.returncode}, models {models}")
            raw = answer["result"].strip()
            if raw.startswith("```"):
                raw = raw.split("\n", 1)[1].removesuffix("```")
            designs = json.loads(raw)
            if set(designs) != ids or any(set(item) != {"svg"} or not item["svg"].startswith("<svg")
                                          for item in designs.values()):
                raise ValueError("Invalid asset list or vector data")
        except (ValueError, KeyError) as error:
            print("Batch", index, "attempt", attempt, str(error), flush=True)
        else:
            Path(f"batch-{index}.json").write_text(json.dumps(designs, ensure_ascii=False), encoding="utf-8")
            print("Finished batch", index, len(designs), models, flush=True)
            return designs
    raise RuntimeError(f"Could not complete batch {index}")

with ThreadPoolExecutor(max_workers=2) as pool:
    drawings = {}
    for batch in pool.map(draw, enumerate(catalog, 1)):
        drawings.update(batch)
Path("drawings.json").write_text(json.dumps(drawings, ensure_ascii=False, indent=2), encoding="utf-8")
Path("receipt.json").write_text(json.dumps({"model": model, "assets": list(drawings),
    "seconds": round(time.monotonic() - start)}, indent=2), encoding="utf-8")
print("Finished", len(drawings), "illustrations", flush=True)
