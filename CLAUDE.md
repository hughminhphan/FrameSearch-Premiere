# FrameSearch for Premiere Pro

CEP extension panel for natural language media search inside Adobe Premiere Pro.
Connects to the existing FrameSearch Python server (localhost:9876).

## Architecture
- **CEP Panel** (HTML/CSS/JS) — UI in Premiere's embedded Chromium
- **ExtendScript** (host.jsx) — bridge to Premiere Pro DOM (import, bins, timeline)
- **FrameSearch Server** (reused) — CLIP search, LanceDB, thumbnails on localhost:9876

## Project Structure
```
com.framesearch.premiere/   CEP extension
  CSXS/manifest.xml         Extension manifest
  client/                   Panel UI (HTML/CSS/JS)
  host/host.jsx             ExtendScript (Premiere DOM)
.planning/                  GSD project management
install.sh                  Symlink to Adobe CEP dir
```

## Key Commands
```bash
# Install extension (dev mode)
./install.sh

# FrameSearch server (must be running)
cd ~/Documents/FrameSearch/server && python run.py
```

## Conventions
- Panel JS: ES6+ (embedded Chromium)
- ExtendScript: ES3 only (no let/const/arrow/template literals)
- Extension ID: com.framesearch.premiere
- Server: localhost:9876

## Planning
See `.planning/` for PRD, roadmap, and plans.
Current state: `.planning/STATE.md`
