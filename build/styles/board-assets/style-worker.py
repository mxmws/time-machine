"""Apply a bounded Haiku styling pass with a checkpoint per finished batch."""
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from datetime import datetime, timezone
from pathlib import Path
import fcntl
import json
import time

import worker

MODEL = "claude-haiku-5-5"
worker.MODEL = MODEL
BATCH_SIZE = 64
options = worker.read_json("desk-options.json")
keys = ["palettes", "fabrics", "type", "light", "placement", "kits"]
brief = Path("style-brief.txt").read_text(encoding="utf-8")
board_list = worker.read_json("manifest.json")
demo = set(worker.read_json("demo.json"))
boards = [b for b in board_list if b["id"] not in demo]
by_id = {b["id"]: b for b in boards}
assert len(by_id) == 1604
styled_path = Path("styled.json")
status_path = Path("style-status.json")

def style_batch(batch):
    rows = [[index, board["alias"] or board["place"], board["year"], board["title"], board["name"]]
            for index, board in enumerate(batch, 1)]
    prompt = brief + "\nRows:\n" + json.dumps(rows, ensure_ascii=False, separators=(",", ":"))
    result, reason = worker.invoke(prompt, system_prompt="Choose six tabletop design options for each board.", effort="low")
    if reason:
        return {}, reason, 0
    values, reason, pause = worker.response_details(*result)
    chosen = {}
    for index, board in enumerate(batch, 1):
        choice = values.get(str(index))
        if (isinstance(choice, str) and len(choice) == len(keys)
                and all(char in options[key] for key, char in zip(keys, choice))):
            chosen[board["id"]] = choice
    return chosen, reason, pause

def run():
    styled = worker.read_json(styled_path) if styled_path.exists() else {}
    assert set(styled) <= set(by_id)
    previous = worker.read_json(status_path) if status_path.exists() else {}
    pause = previous.get("pause_epoch", 0)
    retries = {key: value for key, value in previous.get("retries", {}).items() if key not in styled}
    active = {}
    block = None
    status_before = None
    worker.log(f"{MODEL}: {len(styled)}/{len(by_id)} styles saved")
    with ThreadPoolExecutor(max_workers=2) as pool:
        while True:
            pending = [board for board in boards if board["id"] not in styled]
            active_ids = {b["id"] for batch in active.values() for b in batch}
            ready = [b for b in pending if b["id"] not in active_ids and retries.get(b["id"], 0) < 4]
            available = worker.resources_available()
            state = (block if block else "complete" if not pending else
                     "review needed" if not ready and not active else
                     "waiting for usage reset" if pause > time.time() else
                     "waiting for free resources" if not available else "running")
            if state == "running":
                slots = 2 - len(active)
                for _ in range(slots):
                    if not ready:
                        break
                    size = max(4, BATCH_SIZE // (2 ** retries.get(ready[0]["id"], 0)))
                    batch, ready = ready[:size], ready[size:]
                    worker.log(f"Styling {len(batch)} boards starting with {batch[0]['id']}")
                    active[pool.submit(style_batch, batch)] = batch
            status = dict(model=MODEL, state=state, completed=len(styled), total=len(by_id),
                          in_flight=sum(len(batch) for batch in active.values()), retries=retries.copy(),
                          pause_epoch=pause)
            if status != status_before:
                worker.write_atomic(status_path,json.dumps(status, indent=2)+"\n")
                status_before = status
            if not active:
                if state in worker.PROVIDER_BLOCKS or state in {"complete","review needed"}:
                    break
                time.sleep(20)
                continue
            finished, _ = wait(active, timeout=20, return_when=FIRST_COMPLETED)
            for future in finished:
                batch = active.pop(future)
                try:
                    choices, reason, resume = future.result()
                except (OSError, ValueError, TypeError) as error:
                    worker.log(str(error))
                    choices, reason, resume = {}, "worker error", 0
                styled.update(choices)
                worker.write_atomic(styled_path, json.dumps(styled, indent=1)+"\n")
                worker.log(f"Saved {len(choices)}/{len(batch)} choices; {len(styled)}/{len(by_id)} total")
                if resume:
                    pause = max(resume, pause)
                    worker.log("Usage reset at " + worker.utc_at(pause))
                elif reason in worker.PROVIDER_BLOCKS:
                    block = reason
                elif reason != "resources":
                    for board in batch:
                        key = board["id"]
                        if key in choices:
                            retries.pop(key, None)
                        else:
                            retries[key] = retries.get(key, 0) + 1
    worker.log(f"{state}: {len(styled)}/{len(by_id)} styles")

if __name__ == "__main__":
    with open("style.lock","a",encoding="utf-8") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        run()
