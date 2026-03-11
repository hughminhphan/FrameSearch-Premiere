# Architecture

## Overview
```
Premiere Pro Process
  └── CEP Panel (embedded Chromium)
        ├── index.html + main.js + style.css
        │     └── fetch() → localhost:9876 (FrameSearch server)
        │           ├── GET /health
        │           ├── POST /search
        │           ├── GET /sources (new)
        │           └── GET /thumbnails/*
        └── CSInterface.evalScript() → host.jsx
              ├── importFiles(paths) → Project Bin
              └── importToTimeline(paths) → Active Sequence
```

## Data Flow
1. User types query → main.js sends POST /search to FrameSearch server
2. Server returns ranked results with thumbnail paths
3. main.js renders thumbnail grid, loads images from /thumbnails/*
4. User selects results → clicks Import
5. main.js calls CSInterface.evalScript("importFiles('" + paths + "')")
6. host.jsx uses Premiere ExtendScript DOM to import files into project

## Key Patterns
- **No state management library** — vanilla JS, panel state is ephemeral
- **Server-driven** — all search logic lives in FrameSearch server
- **ExtendScript bridge** — CSInterface.evalScript is the only way to talk to Premiere DOM
- **Thumbnail proxy** — thumbnails served as static files from FrameSearch server
