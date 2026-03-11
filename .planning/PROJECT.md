# Project: FrameSearch for Premiere Pro

## Vision
A lightweight CEP extension that brings FrameSearch's natural language media search into Adobe Premiere Pro, letting editors find and import clips without leaving the editor.

## Requirements

### Validated
- CEP panel with search bar, thumbnail grid, source filter, import button
- Connects to existing FrameSearch server on localhost:9876
- Auto-launches server if not running
- Single + multi-select (shift+click) with import to project bin
- Optional "add to timeline at playhead" checkbox
- Premiere Pro dark theme
- One result per file (deduplicated keyframes)
- New `/sources` endpoint on FrameSearch server

### Out of Scope
- Indexing from within Premiere
- Drag-and-drop to timeline
- Preview playback in panel
- Other Adobe app support

## Constraints
- CEP framework (HTML/CSS/JS + ExtendScript)
- Depends on FrameSearch Python server already being set up
- ExtendScript is ES3-level JavaScript (no modern syntax in .jsx files)
- Panel runs in embedded Chromium (modern JS/CSS OK in panel code)

## Key Decisions
| Decision | Status | Rationale |
|----------|--------|-----------|
| CEP over UXP | Approved | More mature, broader Premiere version support |
| Reuse FrameSearch server | Approved | Avoids duplicating CLIP/LanceDB infrastructure |
| Auto-launch server | Approved | Better UX than requiring manual server start |
| One entry per file | Approved | Cleaner results for import workflow |
