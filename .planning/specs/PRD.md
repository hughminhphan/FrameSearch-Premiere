# PRD: FrameSearch for Premiere Pro

## 1. Overview

FrameSearch for Premiere Pro is a CEP extension panel that brings natural language media search directly into Adobe Premiere Pro. It connects to the existing FrameSearch Python server (localhost:9876) to search previously indexed media using CLIP embeddings. Users type a description like "drone shot of coastline" and get a thumbnail grid of matching files, which they can select and import directly into their Premiere Pro project bin — optionally adding to the current timeline.

This is a lightweight companion to the standalone FrameSearch macOS app. It does not handle indexing — users index their drives with FrameSearch first, then search and import from within Premiere.

## 2. Target Users

| User Type | Description | Primary Need |
|-----------|-------------|--------------|
| Video Editor | Professional or prosumer editor working in Premiere Pro with large media libraries | Find and import specific clips without leaving Premiere or browsing Finder |
| Content Creator | YouTuber/social media creator with footage across multiple drives | Quickly pull in b-roll or specific shots by describing them |

## 3. User Stories

### Epic: Server Connection
- **US-001**: As a user, I want the extension to auto-launch the FrameSearch server if it's not running
  - Acceptance Criteria:
    - [ ] On panel open, checks localhost:9876/health
    - [ ] If server not running, launches it automatically
    - [ ] Shows connection status indicator (green/red dot)
    - [ ] Retries connection with backoff until server is ready

- **US-002**: As a user, I want to see server status (connected, indexed count)
  - Acceptance Criteria:
    - [ ] Shows total indexed files count
    - [ ] Shows connection status
    - [ ] Shows error state if server crashes

### Epic: Natural Language Search
- **US-003**: As a user, I want to search my indexed media by typing a natural language description
  - Acceptance Criteria:
    - [ ] Search bar at top of panel
    - [ ] Results appear as thumbnail grid below
    - [ ] Results ranked by relevance
    - [ ] One entry per file (deduplicated from keyframes)
    - [ ] Shows relevance score on each result

- **US-004**: As a user, I want to filter search results by indexed source folders
  - Acceptance Criteria:
    - [ ] Collapsible tree view of indexed source folders
    - [ ] Checkboxes to include/exclude folders from search context
    - [ ] All folders checked by default
    - [ ] Filter persists during session

### Epic: Import to Premiere
- **US-005**: As a user, I want to select results and import them into my Premiere project
  - Acceptance Criteria:
    - [ ] Click to select single result (highlighted border)
    - [ ] Shift+click for multi-select
    - [ ] "Import" button imports selected files into project bin
    - [ ] Files appear in a "FrameSearch Imports" bin
    - [ ] Checkbox option: "Add to timeline at playhead"
    - [ ] When timeline option checked, imported clips are added at current playhead position

- **US-006**: As a user, I want visual feedback during import
  - Acceptance Criteria:
    - [ ] Import button shows progress/spinner
    - [ ] Success confirmation after import
    - [ ] Error message if file not found (drive disconnected)

### Epic: Results Display
- **US-007**: As a user, I want to see search results as a thumbnail grid
  - Acceptance Criteria:
    - [ ] Responsive grid that adapts to panel width
    - [ ] Thumbnails loaded from FrameSearch server
    - [ ] Filename shown below each thumbnail
    - [ ] Hover shows: full path, file size, duration (video), dimensions
    - [ ] Relevance score indicator on each thumbnail

## 4. Technical Requirements

### Stack
| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Extension Framework | CEP (Common Extensibility Platform) | Mature, widely supported in current Premiere versions |
| Panel UI | HTML + CSS + JavaScript | CEP standard — runs in embedded Chromium |
| Premiere Integration | ExtendScript (JSX) | CEP's bridge to Premiere Pro DOM (import, bins, timeline) |
| Backend | Existing FrameSearch Python server | Reuse — CLIP search, LanceDB, thumbnails already working |
| IPC | HTTP (fetch to localhost:9876) | Same as FrameSearch macOS app |

### Architecture
```
Adobe Premiere Pro
  |
  |-- CEP Panel (HTML/CSS/JS)
  |     |-- index.html (panel UI)
  |     |-- main.js (search, results, server communication)
  |     |-- style.css (Premiere-themed dark UI)
  |     |-- CSInterface.js (Adobe CEP library)
  |     |
  |     |-- [fetch] --> localhost:9876 (FrameSearch Python server)
  |     |                  |-- /health (status check)
  |     |                  |-- /search (CLIP search)
  |     |                  |-- /sources (indexed folder list) [NEW]
  |     |                  |-- /thumbnails/* (static files)
  |     |
  |     |-- [CSInterface.evalScript] --> host.jsx (ExtendScript)
  |                                        |-- importFiles(paths)
  |                                        |-- importToTimeline(paths)
  |                                        |-- getProjectBins()
  |
  |-- FrameSearch Python Server (localhost:9876)
        |-- Already running or auto-launched by extension
```

### New Server Endpoint Needed
The extension requires one new endpoint on the FrameSearch server:

| Method | Path | Purpose |
|--------|------|---------|
| GET | /sources | Returns list of unique root folders that have been indexed |

### CEP Extension Structure
```
com.framesearch.premiere/
  CSXS/
    manifest.xml          (extension manifest, Premiere target, panel size)
  client/
    index.html            (panel UI)
    main.js               (app logic)
    style.css             (Premiere dark theme)
    lib/
      CSInterface.js      (Adobe CEP SDK)
  host/
    host.jsx              (ExtendScript — Premiere import/timeline ops)
  .debug                  (dev mode config)
```

## 5. Screens & Navigation

### Panel Layout (single panel, no navigation)
```
┌─────────────────────────────┐
│ ● Connected  │  1,234 files │  ← Status bar
├─────────────────────────────┤
│ 🔍 Search your media...     │  ← Search input
├─────────────────────────────┤
│ ▶ Sources Filter            │  ← Collapsible folder tree
│   ☑ /Volumes/Media          │
│   ☑ /Users/hugh/Videos      │
├─────────────────────────────┤
│ ┌─────┐ ┌─────┐ ┌─────┐   │  ← Results grid
│ │thumb│ │thumb│ │thumb│   │
│ │ 92% │ │ 87% │ │ 85% │   │
│ │name │ │name │ │name │   │
│ └─────┘ └─────┘ └─────┘   │
│ ┌─────┐ ┌─────┐ ┌─────┐   │
│ │     │ │     │ │     │   │
│ ...                         │
├─────────────────────────────┤
│ ☐ Add to timeline           │  ← Options
│ [Import Selected (3)]       │  ← Import button
└─────────────────────────────┘
```

## 6. Non-Functional Requirements

- **Performance**: Search results render within 1 second of pressing Enter
- **Premiere theme**: Dark UI matching Premiere Pro's native panel style
- **Non-blocking**: Panel never freezes Premiere Pro
- **Fault-tolerant**: Handles server disconnect, missing files, drive unmount gracefully
- **Lightweight**: Minimal resource usage — all heavy lifting done by FrameSearch server

## 7. MVP Scope

### In Scope (MVP)
- CEP panel with search bar and thumbnail grid
- Connect to existing FrameSearch server (auto-launch if needed)
- Natural language search with deduplicated results (one per file)
- Source folder filter (tree with checkboxes)
- Single and multi-select (shift+click)
- Import selected files to project bin ("FrameSearch Imports" bin)
- Optional: add to timeline at playhead
- Premiere Pro dark theme styling
- Server status indicator
- New `/sources` endpoint on FrameSearch server

### Out of Scope (Post-MVP)
- Indexing from within Premiere
- Drag-and-drop from results to timeline
- Preview playback within the panel
- Saved searches / search history
- Integration with other Adobe apps (After Effects, etc.)
- Proxy/transcoding support
- Sequence-aware search (search within current sequence)

## 8. Success Metrics

| Metric | Target | How Measured |
|--------|--------|--------------|
| Search to import | < 10 seconds from typing query to file in project bin | Manual testing |
| Panel load time | < 3 seconds | Manual testing |
| Server auto-launch | Successfully starts server within 10 seconds | Manual testing |
| Import reliability | 100% of selected files import correctly | Manual testing |

## 9. Open Questions
- What Premiere Pro versions to target? (CC 2020+ recommended for CEP 11)
- Should the "FrameSearch Imports" bin be configurable?
- Maximum number of results to display (currently 50 from server)?
