# Agent Instructions

## Build
No build step — CEP panels are plain HTML/JS/CSS.

## Test
Manual testing in Premiere Pro after running install.sh.
Server tests: curl http://localhost:9876/health

## Run
1. Start FrameSearch server: cd ~/Documents/FrameSearch/server && python run.py
2. Open Premiere Pro → Window → Extensions → FrameSearch

## Lint
No linter configured (vanilla JS project).

## Install Extension
```bash
./install.sh
```

## GSD Commands
- Execute plan: Read the PLAN.md and follow its tasks
- Write summary: Create SUMMARY.md after plan completion
- Update state: Modify STATE.md with progress
