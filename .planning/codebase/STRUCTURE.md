# Structure

```
FrameSearch-Premiere/
  com.framesearch.premiere/     CEP extension (installed to Adobe extensions dir)
    CSXS/
      manifest.xml              Extension manifest (target app, panel size, CEP version)
    client/
      index.html                Panel HTML
      main.js                   App logic (search, results, selection, server comm)
      style.css                 Premiere dark theme styles
      lib/
        CSInterface.js          Adobe CEP SDK library
    host/
      host.jsx                  ExtendScript (import to bin, add to timeline)
    .debug                      Debug config (PlayerDebugMode)
  .planning/                    GSD project management
  install.sh                    Symlink extension to Adobe CEP dir
```
