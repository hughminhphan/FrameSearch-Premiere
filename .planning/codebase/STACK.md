# Stack

## Technologies
| Layer | Technology | Version |
|-------|-----------|---------|
| Extension Framework | CEP (Common Extensibility Platform) | 11 |
| Panel UI | HTML5 + CSS3 + JavaScript (ES6+) | — |
| Premiere Bridge | ExtendScript (.jsx) | ES3 |
| Backend | FrameSearch Python server (reused) | localhost:9876 |
| CEP SDK | CSInterface.js | 11.x |

## Dependencies
- Adobe Premiere Pro CC 2020+ (CEP 11 support)
- FrameSearch server (Python, separate install)
- Node.js (development tooling only, not runtime)

## No build step required
CEP panels are plain HTML/JS/CSS — no bundler needed for MVP.
