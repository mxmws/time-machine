"""Resumable Opus illustration queue. Run from its private VPS directory."""
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from datetime import datetime, timezone
from hashlib import sha256
from pathlib import Path
import fcntl
import json
import os
import re
import shutil
import signal
import sqlite3
import subprocess
import tempfile
import time

from prepare import asset_id, validate

MODEL = "claude-opus-5-5"
WORKERS = 2
BATCH_SIZE = 5
USAGE_WINDOW = 5 * 3600
MIN_AVAILABLE_MB = 1536
MIN_FREE_DISK = 1024 * 1024 * 1024
MAX_WORKER_RSS_KB = 768 * 1024
MAX_RESPONSE_BYTES = 2 * 1024 * 1024
PROVIDER_BLOCKS = {"billing required", "authentication required", "missing model receipt"}

os.umask(0o077)

def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))

def write_atomic(path, text):
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(text, encoding="utf-8")
    temp.replace(path)

def log(message):
    print(datetime.now(timezone.utc).isoformat(timespec="seconds"), message, flush=True)

def utc_at(seconds):
    return datetime.fromtimestamp(seconds, timezone.utc).isoformat(timespec="seconds")

def resources_available():
    memory = Path("/proc/meminfo").read_text()
    available_mb = int(re.search(r"^MemAvailable:\s+(\d+)", memory, re.M)[1]) // 1024
    return available_mb >= MIN_AVAILABLE_MB and shutil.disk_usage(".").free >= MIN_FREE_DISK

def group_rss(pid):
    listing = subprocess.check_output(["ps", "-eo", "pgid=,rss="], text=True)
    return sum(int(rss) for pgid, rss in (line.split() for line in listing.splitlines()) if int(pgid) == pid)

def terminate(proc):
    try:
        os.killpg(proc.pid, signal.SIGTERM)
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        os.killpg(proc.pid, signal.SIGKILL)
        proc.wait()
    except ProcessLookupError:
        proc.wait()

def invoke(prompt, *, system_prompt="Draw original, detailed SVG props for a historical tabletop photo game.",
           effort=None, model=None):
    args = ["claude", "-p", "--model", model or MODEL, "--output-format", "stream-json", "--verbose",
            "--tools", "", "--strict-mcp-config", "--disable-slash-commands",
            "--no-session-persistence", "--max-turns", "1",
            "--system-prompt", system_prompt]
    if effort:
        args.extend(["--effort", effort])
    with tempfile.TemporaryFile() as prompt_file, tempfile.TemporaryFile() as out, tempfile.TemporaryFile() as err:
        prompt_file.write(prompt.encode("utf-8"))
        prompt_file.seek(0)
        proc = subprocess.Popen(args, stdin=prompt_file, stdout=out, stderr=err, start_new_session=True)
        started = time.monotonic()
        while proc.poll() is None:
            try:
                proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                if not resources_available() or group_rss(proc.pid) > MAX_WORKER_RSS_KB:
                    terminate(proc)
                    return None, "resources"
                if time.monotonic() - started > 900 or os.fstat(out.fileno()).st_size > MAX_RESPONSE_BYTES:
                    terminate(proc)
                    return None, "request limit"
        out.seek(0)
        err.seek(0)
        return (proc.returncode, out.read(MAX_RESPONSE_BYTES).decode("utf-8", "replace"),
                err.read(16000).decode("utf-8", "replace")), None

def parse_drawings(raw):
    raw = raw.strip()
    if raw.startswith("```"):
        raw = raw.partition("\n")[2].removesuffix("```").strip()
    try:
        parsed = json.loads(raw)
        return parsed if isinstance(parsed, dict) else {}
    except ValueError:
        # Keep each complete top-level entry when the output ended mid-batch.
        decoder = json.JSONDecoder()
        text = raw.lstrip()
        partial = {}
        if not text.startswith("{"):
            return partial
        text = text[1:].lstrip()
        while text:
            try:
                key, end = decoder.raw_decode(text)
                rest = text[end:].lstrip()
                if not isinstance(key, str) or not rest.startswith(":"):
                    break
                item, end = decoder.raw_decode(rest[1:].lstrip())
                partial[key] = item
                remainder = rest[1:].lstrip()[end:].lstrip()
                if not remainder.startswith(","):
                    break
                text = remainder[1:].lstrip()
            except ValueError:
                break
        return partial

def reset_epoch(value):
    try:
        if isinstance(value, (int, float)):
            return float(value) / 1000 if value > 1e12 else float(value)
        if isinstance(value, str) and value.isdigit():
            return reset_epoch(int(value))
        if isinstance(value, str):
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
            if dt.tzinfo:
                return dt.timestamp()
    except (ValueError, OverflowError):
        pass
    return 0

def response_details(returncode, stdout, stderr, *, model=None):
    events = []
    for line in stdout.splitlines():
        try:
            event = json.loads(line)
            if isinstance(event, dict):
                events.append(event)
        except ValueError:
            continue
    result = next((e for e in reversed(events) if e.get("type") == "result"), {})
    reported = set(result.get("modelUsage", {}))
    reported.update(e.get("message", {}).get("model") for e in events if e.get("type") == "assistant")
    raw = result.get("result") or ""
    if not raw:
        chunks = [c.get("text", "") for e in events if e.get("type") == "assistant"
                  for c in e.get("message", {}).get("content", []) if c.get("type") == "text"]
        raw = "".join(chunks)
    failure_text = stderr + "\n" + str(result.get("errors", "")) + "\n" + raw[:750]
    if re.search(r"can.t use your Claude subscription|payment is past due|pay or renew|"
                 r"billing[_ -]error|insufficient credits|credit balance is too low",
                 failure_text, re.I):
        return {}, "billing required", 0
    rate = [e.get("rate_limit_info", {}) for e in events if e.get("type") == "rate_limit_event"]
    quota = any(r.get("status") == "rejected" for r in rate) or bool(re.search(
        r"hit your limit|usage limit|usage cap|quota exhausted|token quota|rate[_ -]limit|\b429\b|too many requests",
        failure_text, re.I))
    if quota:
        now = time.time()
        resets = [reset_epoch(r.get("resetsAt") or r.get("resets_at")) for r in rate if r.get("status") == "rejected"]
        future = [when for when in resets if now < when < now + 31 * 86400]
        return {}, "usage window", max(future) + 60 if future else now + USAGE_WINDOW + 60
    if (returncode or result.get("is_error")) and re.search(
        r"not logged in|authentication|unauthorized|\b401\b|invalid api key", failure_text, re.I):
        return {}, "authentication required", 0
    if (model or MODEL) not in reported:
        return {}, "missing model receipt", 0
    return parse_drawings(raw), "incomplete drawing", 0

def draw(batch, brief, prior, repair):
    prompt = brief
    if repair:
        prompt += "\nThe earlier reply was incomplete. Use valid standalone XML and finish every requested drawing."
    if prior:
        prompt += "\nOther objects already drawn for these cities. Choose a materially different prop: " + json.dumps(
            prior, ensure_ascii=False)
    prompt += "\nBoard data:\n" + json.dumps(batch, ensure_ascii=False)
    output, failure = invoke(prompt)
    if failure:
        return {}, failure, 0
    return response_details(*output)

def take_batches(db, boards, active, slots):
    ids = {key for batch in active.values() for key in batch}
    rows = db.execute("SELECT id, attempts FROM boards WHERE svg IS NULL AND attempts < 7 AND next_at <= ? ORDER BY seq",
                      (time.time(),)).fetchall()
    groups = []
    good = [key for key, attempt in rows if key not in ids and attempt == 0]
    repair = [key for key, attempt in rows if key not in ids and attempt > 0]
    # Isolate a missing or truncated illustration on its next request.
    for key in repair[:slots]:
        groups.append(([key], True))
    for offset in range(0, BATCH_SIZE * (slots - len(groups)), BATCH_SIZE):
        batch = good[offset:offset + BATCH_SIZE]
        if batch:
            groups.append((batch, False))
    return groups

def save_result(db, keys, result):
    art, failure, pause_until = result
    saved = 0
    for key in keys:
        asset = art.get(key, {})
        name = asset.get("name", "") if isinstance(asset, dict) else ""
        if isinstance(name, str) and 2 <= len(name.strip()) <= 60:
            try:
                svg = validate(asset["svg"])
                if not re.search(r"<(?:path|circle|rect|ellipse|polygon|polyline|use|line)\b", svg):
                    raise ValueError("No visible geometry")
                fingerprint = sha256(svg.encode("utf-8")).hexdigest()
                db.execute("UPDATE boards SET svg=?, name=?, fingerprint=?, error=NULL WHERE id=?",
                           (svg, name.strip(), fingerprint, key))
            except (AssertionError, KeyError, TypeError, ValueError, SyntaxError, sqlite3.IntegrityError):
                log(f"Retry needed for {key}: invalid or repeated SVG")
            else:
                write_atomic(Path("svg") / (key + ".svg"), svg + "\n")
                saved += 1
                continue
        if not pause_until and failure not in (PROVIDER_BLOCKS | {"resources"}):
            db.execute("UPDATE boards SET attempts=attempts+1, next_at=?, error=? WHERE id=?",
                       (time.time() + 180, failure, key))
        elif failure == "resources":
            db.execute("UPDATE boards SET next_at=?, error=? WHERE id=?",
                       (time.time() + 180, failure, key))
    if pause_until:
        db.execute("UPDATE queue SET paused_until=max(paused_until,?)", (pause_until,))
        log("Usage limit reached. Next request at " + utc_at(pause_until))
    db.commit()
    log(f"Saved {saved}/{len(keys)} requested SVGs" + (f" ({failure})" if saved != len(keys) else ""))

def run():
    catalog = Path("catalog.json").read_bytes()
    signature = sha256(catalog).hexdigest()
    boards = {b["id"]: b for b in json.loads(catalog)}
    assert len(boards) == 1614 and all(asset_id.fullmatch(key) for key in boards)
    brief = Path("art-brief.txt").read_text(encoding="utf-8") + "\n" + Path("board-brief.txt").read_text(encoding="utf-8")
    Path("svg").mkdir(exist_ok=True)
    db = sqlite3.connect("checkpoint.sqlite")
    with db:
        db.execute("CREATE TABLE IF NOT EXISTS queue (catalog TEXT PRIMARY KEY, paused_until REAL NOT NULL DEFAULT 0)")
        db.execute("""CREATE TABLE IF NOT EXISTS boards (id TEXT PRIMARY KEY, seq INTEGER, place TEXT,
                   attempts INTEGER DEFAULT 0, next_at REAL DEFAULT 0, error TEXT, svg TEXT, name TEXT, fingerprint TEXT UNIQUE)""")
        db.execute("INSERT OR IGNORE INTO queue (catalog) VALUES (?)", (signature,))
        assert db.execute("SELECT catalog FROM queue").fetchall() == [(signature,)], "Catalog changed"
        db.executemany("INSERT OR IGNORE INTO boards (id,seq,place) VALUES (?,?,?)",
                       ((key, index, board["place"]) for index, (key, board) in enumerate(boards.items())))
    for key, svg in db.execute("SELECT id, svg FROM boards WHERE svg IS NOT NULL"):
        path = Path("svg") / (key + ".svg")
        if not path.exists():
            write_atomic(path, svg + "\n")

    log(f"{MODEL}, {len(boards)} boards, up to {WORKERS} requests of {BATCH_SIZE} drawings")
    active = {}
    blocked_reason = None
    last_status = None
    with ThreadPoolExecutor(max_workers=WORKERS) as pool:
        while True:
            completed, failed = db.execute("SELECT count(svg), count(CASE WHEN svg IS NULL AND attempts>=7 THEN 1 END) FROM boards").fetchone()
            paused_until = db.execute("SELECT paused_until FROM queue").fetchone()[0]
            available = resources_available()
            state = (blocked_reason if blocked_reason else
                     "complete" if completed == len(boards) else
                     "review needed" if completed + failed == len(boards) else
                     "waiting for usage reset" if paused_until > time.time() else
                     "waiting for free resources" if not available else "running")
            if state == "running":
                for keys, repair in take_batches(db, boards, active, WORKERS - len(active)):
                    batch = [boards[key] for key in keys]
                    prior = {place: [row[0] for row in db.execute(
                        "SELECT name FROM boards WHERE place=? AND svg IS NOT NULL ORDER BY seq DESC LIMIT 20", (place,))]
                        for place in {b["place"] for b in batch}}
                    log("Requesting " + ", ".join(keys))
                    active[pool.submit(draw, batch, brief, prior, repair)] = keys
            status = dict(state=state, model=MODEL, completed=completed, total=len(boards), needs_review=failed,
                          in_flight=[key for keys in active.values() for key in keys],
                          resume_at=utc_at(paused_until) if paused_until > time.time() else None)
            if status != last_status:
                write_atomic(Path("status.json"), json.dumps(status, indent=2) + "\n")
                last_status = status
            if not active:
                if state in (PROVIDER_BLOCKS | {"complete", "review needed"}):
                    break
                time.sleep(30 if state == "running" else 60)
                continue
            finished, _ = wait(active, timeout=30, return_when=FIRST_COMPLETED)
            for future in finished:
                keys = active.pop(future)
                try:
                    result = future.result()
                except (OSError, ValueError, TypeError, subprocess.SubprocessError) as error:
                    log(f"Request failed: {type(error).__name__}")
                    result = {}, "worker error", 0
                save_result(db, keys, result)
                if result[1] in PROVIDER_BLOCKS:
                    blocked_reason = result[1]
    log(f"{state}: {completed}/{len(boards)} SVGs saved")

if __name__ == "__main__":
    with open("worker.lock", "a", encoding="utf-8") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        run()
