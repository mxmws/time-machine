"""Run independent, bounded Haiku design passes with two VPS slots."""
from concurrent.futures import FIRST_COMPLETED, ThreadPoolExecutor, wait
from pathlib import Path
import fcntl
import json
import re
import sys
import time

import worker

MODEL = "claude-haiku-5-5"
worker.MODEL = MODEL
prefix = "refinement"
tasks = ("size", "style", "cities")
batch_size = {"size": 110, "style": 72, "cities": 75}
patterns = {"size": r"[A-K]", "style": r"[CPTWBIVLE][0-9][NTHWSOUR]", "cities": r"[NTHWSOUR][0-9]"}
models = dict.fromkeys(tasks, MODEL)
if "--atmosphere" in sys.argv:
    prefix = "atmosphere"
    tasks = ("city", "scene", "anchor")
    batch_size = {"city": 36, "scene": 104, "anchor": 32}
    patterns = {"city": r"[0-9a-fA-F]{12}[0-9A-H][A-F]",
                "scene": r"[A-F][LRM][1-4]",
                "anchor": r"[0-9a-fA-F]{12}[0-9A-H][A-F][LRM][1-4]"}
    models = {"city":"claude-sonnet-5-5","scene":MODEL,"anchor":"claude-sonnet-5-5"}
briefs = worker.read_json(prefix + "-brief.json")
inputs = {task: worker.read_json(prefix + "-" + task + "-input.json") for task in tasks}
totals = {task: len(items) for task, items in inputs.items()}
status_path = Path(prefix + "-status.json")

def output_path(task):
    return Path(("refined" if prefix=="refinement" else prefix) + "-" + task + ".json")

def request(task, batch):
    numbered = [[rank, *row] for rank, (_, row) in enumerate(batch, 1)]
    answer, failure = worker.invoke(briefs[task] + "\nRows:\n" +
        json.dumps(numbered, ensure_ascii=False, separators=(",", ":")),
        system_prompt="Return the requested concise JSON estimates or design choices.", effort="low",
        model=models[task])
    if failure:
        return {}, failure, 0
    values, reason, pause = worker.response_details(*answer, model=models[task])
    valid = {}
    for number, (key, _) in enumerate(batch, 1):
        choice = values.get(str(number))
        if isinstance(choice, str) and re.fullmatch(patterns[task], choice):
            valid[key] = choice
    return valid, reason, pause

def run():
    previous = worker.read_json(status_path) if status_path.exists() else {}
    done = {task: worker.read_json(output_path(task)) if output_path(task).exists() else {} for task in tasks}
    attempts = previous.get("attempts", {})
    pause = previous.get("pause_epoch", 0)
    active = {}
    cursor = 0
    block = None
    last = None
    with ThreadPoolExecutor(max_workers=2) as pool:
        while True:
            pending = {task: [(key, row) for key, row in inputs[task] if key not in done[task]] for task in tasks}
            reserved = {(task, key) for task, batch in active.values() for key, _ in batch}
            ready = {task: [pair for pair in pending[task] if (task, pair[0]) not in reserved
                            and attempts.get(task + "/" + pair[0], 0) < 4] for task in tasks}
            state = (block if block else "complete" if not any(pending.values()) else
                     "review needed" if not any(ready.values()) and not active else
                     "waiting for usage reset" if pause > time.time() else
                     "waiting for free resources" if not worker.resources_available() else "running")
            if state == "running":
                for _ in range(2 - len(active)):
                    ready_tasks = [tasks[(cursor + ix) % len(tasks)] for ix in range(len(tasks))
                                   if ready[tasks[(cursor + ix) % len(tasks)]]]
                    if not ready_tasks:
                        break
                    task = ready_tasks[0]
                    cursor = (tasks.index(task) + 1) % len(tasks)
                    retry_count = attempts.get(task + "/" + ready[task][0][0], 0)
                    size = max(6, batch_size[task] // (2 ** retry_count))
                    batch, ready[task] = ready[task][:size], ready[task][size:]
                    active[pool.submit(request, task, batch)] = (task, batch)
                    worker.log(f"Requested {len(batch)} {task} choices")
            status = dict(models=models, state=state, saved={task:len(done[task]) for task in tasks},
                          totals=totals, active=[task for task, batch in active.values()],
                          attempts=attempts.copy(), pause_epoch=pause)
            if status != last:
                worker.write_atomic(status_path,json.dumps(status,indent=2)+"\n")
                last = status
            if not active:
                if state in worker.PROVIDER_BLOCKS or state in {"complete","review needed"}:
                    break
                time.sleep(20)
                continue
            finished, _ = wait(active, timeout=20, return_when=FIRST_COMPLETED)
            for future in finished:
                task, batch = active.pop(future)
                try:
                    valid, failure, resume = future.result()
                except (OSError, ValueError, TypeError) as error:
                    worker.log(type(error).__name__)
                    valid, failure, resume = {}, "worker error", 0
                done[task].update(valid)
                worker.write_atomic(output_path(task),json.dumps(done[task],ensure_ascii=False,indent=1)+"\n")
                worker.log(f"Saved {task} {len(done[task])}/{totals[task]}")
                if resume:
                    pause = max(resume,pause)
                    worker.log("Usage reset at " + worker.utc_at(pause))
                elif failure in worker.PROVIDER_BLOCKS:
                    block = failure
                elif failure != "resources":
                    for key, _ in batch:
                        attempt_key = task + "/" + key
                        if key in valid:
                            attempts.pop(attempt_key,None)
                        else:
                            attempts[attempt_key] = 1 + attempts.get(attempt_key,0)
    worker.log(state)

if __name__ == "__main__":
    with open("refinement.lock", "a", encoding="utf-8") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        run()
