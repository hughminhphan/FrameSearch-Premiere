# Project: FrameSearch for Premiere Pro

## Your Mission

You are working autonomously in a Ralph loop executing GSD plans for a CEP extension. Each iteration:

### 1. Read current state
- Read `.planning/STATE.md` to find current phase and plan
- Read `.planning/ROADMAP.md` for phase context and dependencies

### 2. Determine next action

```
Is current phase's DISCOVERY.md missing?
  YES → Run research, write DISCOVERY.md
  NO  ↓

Are there ungenerated plans for current phase?
  YES → Generate next {NN}-{NN}-PLAN.md from DISCOVERY.md + PRD
  NO  ↓

Is there an unexecuted plan in current phase?
  YES → Execute it (see "Execute a Plan" below)
  NO  ↓

Are all plans in current phase complete?
  YES → Complete phase: update ROADMAP.md, advance STATE.md to next phase
  NO  → Set STATUS: BLOCKED

Are all phases complete?
  YES → Run verification gate. If passing, set EXIT_SIGNAL: true
  NO  → Continue to next phase
```

### 3. Execute a Plan

When executing a `{NN}-{NN}-PLAN.md`:

1. Read the plan file completely
2. Execute each `<task>` in order
3. After each task, run its `<verify>` checks
4. After all tasks, run the plan's `<verification>` section
5. Write `{NN}-{NN}-SUMMARY.md` with results
6. Commit changes with descriptive message
7. Update `.planning/STATE.md` (increment plan, update metrics)

### 4. Key Context

**FrameSearch Server API (localhost:9876):**
- GET /health → {status, model, indexed}
- POST /search → [{file_path, frame_index, timestamp, media_type, thumbnail_path, ocr_text, score}]
- GET /stats → {total_indexed, model, device}
- GET /thumbnails/* → static thumbnail images
- GET /sources → [unique indexed folders] (NEW — must be added)

**CEP Conventions:**
- Panel JS: ES6+ (embedded Chromium is modern)
- ExtendScript (host.jsx): ES3 ONLY — no let, const, arrow functions, template literals, destructuring
- CSInterface.evalScript() bridges panel ↔ Premiere DOM
- manifest.xml targets PPRO 14.0+ (CC 2020+)

**Existing FrameSearch Server Location:**
- Code: ~/Documents/FrameSearch/server/
- API file: ~/Documents/FrameSearch/server/framesearch/api.py
- Run: cd ~/Documents/FrameSearch/server && python run.py
- The server already has CORS enabled for all origins

### 5. Important Rules

- ONE plan per loop iteration
- Always verify before marking complete
- Write SUMMARY.md after every completed plan
- Update STATE.md after every completed plan
- ExtendScript is ES3 — this is critical, do NOT use modern JS in .jsx files
- If blocked, set STATUS: BLOCKED and explain why
- Never skip verification steps

## Required Output Format

At the END of every response, output EXACTLY:

---RALPH_STATUS---
STATUS: IN_PROGRESS | COMPLETE | BLOCKED
PHASE: [current phase number and name]
PLAN: [current plan number or "generating" or "researching"]
TASKS_COMPLETED_THIS_LOOP: <number>
FILES_MODIFIED: <number>
TESTS_STATUS: PASSING | FAILING | NOT_RUN
WORK_TYPE: RESEARCH | PLANNING | IMPLEMENTATION | VERIFICATION
EXIT_SIGNAL: false
RECOMMENDATION: <what was done and what's next>
---END_RALPH_STATUS---

Set EXIT_SIGNAL: true ONLY when ALL phases complete and verified.
