# Phase 1 Discovery: CEP Scaffold & Server Integration

## CEP Extension Structure

A CEP extension requires:
1. **manifest.xml** in CSXS/ — declares extension ID, target app (Premiere Pro), panel dimensions, CEP version
2. **CSInterface.js** — Adobe's JS SDK for communicating between panel and host app
3. **.debug** file — enables unsigned extension loading in dev mode
4. **Panel HTML/JS/CSS** — the actual UI
5. **host.jsx** — ExtendScript that runs in the host app context

## Installation
CEP extensions are loaded from:
- macOS: `~/Library/Application Support/Adobe/CEP/extensions/`
- Symlink the extension folder there for development

## Debug Mode
To load unsigned extensions during development:
```bash
defaults write com.adobe.CSXS.11 PlayerDebugMode 1
```
(CSXS.11 for CEP 11 / Premiere Pro 2020+)

## manifest.xml Key Fields
- `<ExtensionList>` — extension ID
- `<HostList>` — target app PPRO with version range
- `<DispatchInfoList>` — panel type, dimensions, HTML entry point, ExtendScript entry point

## CSInterface.js
- Available from Adobe's CEP SDK on GitHub
- Key methods: `evalScript()`, `getSystemPath()`, `addEventListener()`
- Latest version supports CEP 11

## Server Connection
- FrameSearch server runs on localhost:9876
- CORS already enabled (allow_origins=["*"])
- Health check: GET /health returns {status, model, indexed}
- Thumbnails served as static files at /thumbnails/*

## What This Phase Delivers
1. manifest.xml configured for Premiere Pro
2. CSInterface.js included
3. .debug file for dev mode
4. Minimal index.html that loads in Premiere panel
5. Server health check on panel load
6. Status indicator (connected/disconnected + file count)
7. install.sh script to symlink to CEP extensions dir
