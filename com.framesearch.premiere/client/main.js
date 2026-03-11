/* FrameSearch for Premiere Pro — Main Panel Script */
(function () {
    'use strict';

    var SERVER_URL = 'http://localhost:9876';
    var HEALTH_POLL_INTERVAL = 10000;
    var csInterface = new CSInterface();

    // State
    var serverConnected = false;
    var selectedItems = new Set();
    var searchResults = [];
    var enabledSources = new Set(); // empty = all
    var allSources = [];
    var lastSearchQuery = '';

    // DOM refs
    var statusDot, statusText, indexedCount;
    var searchInput;
    var sourceFilterHeader, sourceFilterBody, sourceTree;
    var resultsGrid, resultsEmpty, resultsLoading;
    var importBtn, addToTimelineCheckbox;

    function init() {
        // Cache DOM refs
        statusDot = document.getElementById('status-dot');
        statusText = document.getElementById('status-text');
        indexedCount = document.getElementById('indexed-count');
        searchInput = document.getElementById('search-input');
        sourceFilterHeader = document.getElementById('source-filter-header');
        sourceFilterBody = document.getElementById('source-filter-body');
        sourceTree = document.getElementById('source-tree');
        resultsGrid = document.getElementById('results-grid');
        resultsEmpty = document.getElementById('results-empty');
        resultsLoading = document.getElementById('results-loading');
        importBtn = document.getElementById('import-btn');
        addToTimelineCheckbox = document.getElementById('add-to-timeline');

        // Theme sync
        updateTheme(csInterface.hostEnvironment.appSkinInfo);
        csInterface.addEventListener(CSInterface.THEME_COLOR_CHANGED_EVENT, function () {
            updateTheme(csInterface.hostEnvironment.appSkinInfo);
        });

        // Event listeners
        searchInput.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') doSearch();
        });

        sourceFilterHeader.addEventListener('click', toggleSourceFilter);
        importBtn.addEventListener('click', doImport);

        // Initial connection
        checkHealth();
        setInterval(checkHealth, HEALTH_POLL_INTERVAL);

        resultsEmpty.classList.remove('hidden');
    }

    // --- Server Communication ---

    async function checkHealth() {
        try {
            var res = await fetch(SERVER_URL + '/health');
            var data = await res.json();
            setConnected(true, data.indexed);
            if (!allSources.length) loadSources();
        } catch (e) {
            if (!serverConnected) {
                autoLaunchServer();
            }
            setConnected(false);
        }
    }

    function setConnected(connected, count) {
        serverConnected = connected;
        statusDot.className = 'dot ' + (connected ? 'connected' : 'disconnected');
        statusText.textContent = connected ? 'Connected' : 'Disconnected';
        indexedCount.textContent = connected && count != null ? count.toLocaleString() + ' files' : '';
        searchInput.disabled = !connected;
    }

    var launchAttempted = false;

    async function autoLaunchServer() {
        if (launchAttempted) return;
        launchAttempted = true;
        statusDot.className = 'dot connecting';
        statusText.textContent = 'Starting server...';

        // Use ExtendScript to launch the Python server via shell
        var script = 'app.enableQE(); var cmd = "cd ' +
            escapeForExtendScript('/Users/hughp/Documents/FrameSearch/server') +
            ' && python run.py &"; app.enableQE(); $.evalFile = undefined;';

        // Try using Node.js child_process through CEP
        try {
            var path = csInterface.getSystemPath(SystemPath.EXTENSION);
            var serverDir = '/Users/hughp/Documents/FrameSearch/server';
            var proc = require('child_process');
            proc.exec('cd "' + serverDir + '" && python run.py', function (err) {
                if (err) console.log('Server launch error:', err);
            });

            // Poll for server to come up
            var attempts = 0;
            var pollId = setInterval(async function () {
                attempts++;
                try {
                    var res = await fetch(SERVER_URL + '/health');
                    if (res.ok) {
                        clearInterval(pollId);
                        checkHealth();
                    }
                } catch (e) {
                    if (attempts > 30) {
                        clearInterval(pollId);
                        setConnected(false);
                        statusText.textContent = 'Server failed to start';
                    }
                }
            }, 1000);
        } catch (e) {
            console.error('Auto-launch failed:', e);
            setConnected(false);
            statusText.textContent = 'Cannot auto-launch server';
        }
    }

    async function loadSources() {
        try {
            var res = await fetch(SERVER_URL + '/sources');
            var data = await res.json();
            allSources = data.sources || data || [];
            renderSources();
        } catch (e) {
            // /sources endpoint may not exist yet - that's OK
            console.log('Could not load sources:', e.message);
        }
    }

    async function doSearch() {
        var query = searchInput.value.trim();
        if (!query || !serverConnected) return;

        lastSearchQuery = query;
        resultsGrid.innerHTML = '';
        resultsEmpty.classList.add('hidden');
        resultsLoading.classList.remove('hidden');
        selectedItems.clear();
        updateImportButton();

        try {
            var res = await fetch(SERVER_URL + '/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: query, limit: 50 })
            });
            var results = await res.json();

            // Deduplicate: one entry per file (keep highest scoring keyframe)
            var fileMap = new Map();
            results.forEach(function (r) {
                var existing = fileMap.get(r.file_path);
                if (!existing || r.score > existing.score) {
                    fileMap.set(r.file_path, r);
                }
            });

            searchResults = Array.from(fileMap.values());

            // Apply source filter
            if (enabledSources.size > 0) {
                searchResults = searchResults.filter(function (r) {
                    return Array.from(enabledSources).some(function (src) {
                        return r.file_path.startsWith(src);
                    });
                });
            }

            resultsLoading.classList.add('hidden');
            if (searchResults.length === 0) {
                resultsEmpty.textContent = 'No results found';
                resultsEmpty.classList.remove('hidden');
            } else {
                renderResults();
            }
        } catch (e) {
            resultsLoading.classList.add('hidden');
            resultsEmpty.textContent = 'Search failed: ' + e.message;
            resultsEmpty.classList.remove('hidden');
        }
    }

    // --- Rendering ---

    function renderResults() {
        resultsGrid.innerHTML = '';
        searchResults.forEach(function (r, index) {
            var item = document.createElement('div');
            item.className = 'result-item';
            item.dataset.index = index;

            var thumbUrl = SERVER_URL + '/' + r.thumbnail_path;
            var fileName = r.file_path.split('/').pop();
            var scorePercent = Math.round(r.score * 100);

            item.innerHTML =
                '<img class="result-thumb" src="' + escapeHtml(thumbUrl) + '" alt="" loading="lazy" onerror="this.style.background=\'#333\'">' +
                '<span class="result-score">' + scorePercent + '%</span>' +
                '<div class="result-name" title="' + escapeHtml(fileName) + '">' + escapeHtml(fileName) + '</div>' +
                '<div class="result-tooltip">' +
                    escapeHtml(r.file_path) + '<br>' +
                    r.media_type +
                '</div>';

            item.addEventListener('click', function (e) {
                handleResultClick(index, e);
            });

            resultsGrid.appendChild(item);
        });
    }

    function handleResultClick(index, event) {
        if (event.shiftKey && selectedItems.size > 0) {
            // Shift+click: range select
            var lastSelected = Array.from(selectedItems).pop();
            var start = Math.min(lastSelected, index);
            var end = Math.max(lastSelected, index);
            for (var i = start; i <= end; i++) {
                selectedItems.add(i);
            }
        } else {
            // Regular click: toggle single item
            if (selectedItems.has(index)) {
                selectedItems.delete(index);
            } else {
                selectedItems.add(index);
            }
        }
        updateSelectionUI();
        updateImportButton();
    }

    function updateSelectionUI() {
        var items = resultsGrid.querySelectorAll('.result-item');
        items.forEach(function (el) {
            var idx = parseInt(el.dataset.index);
            el.classList.toggle('selected', selectedItems.has(idx));
        });
    }

    function updateImportButton() {
        var count = selectedItems.size;
        importBtn.disabled = count === 0;
        importBtn.textContent = count > 0 ? 'Import Selected (' + count + ')' : 'Import Selected';
    }

    // --- Source Filter ---

    function toggleSourceFilter() {
        var isOpen = sourceFilterHeader.classList.toggle('open');
        sourceFilterBody.classList.toggle('hidden', !isOpen);
    }

    function renderSources() {
        if (!allSources.length) {
            sourceTree.innerHTML = '<p class="muted">No indexed sources</p>';
            return;
        }
        sourceTree.innerHTML = '';
        allSources.forEach(function (src, i) {
            var div = document.createElement('div');
            div.className = 'source-item';
            var id = 'source-' + i;
            div.innerHTML =
                '<input type="checkbox" id="' + id + '" checked>' +
                '<label for="' + id + '">' + escapeHtml(src) + '</label>';
            div.querySelector('input').addEventListener('change', function (e) {
                if (e.target.checked) {
                    enabledSources.delete(src);
                } else {
                    enabledSources.add(src);
                }
                // If all are unchecked or all are checked, clear filter (search everything)
                if (enabledSources.size === allSources.length) {
                    enabledSources.clear();
                }
                // Re-run search with new filter
                if (lastSearchQuery) doSearch();
            });
            sourceTree.appendChild(div);
        });
    }

    // --- Import ---

    async function doImport() {
        if (selectedItems.size === 0) return;

        var paths = [];
        selectedItems.forEach(function (idx) {
            if (searchResults[idx]) {
                paths.push(searchResults[idx].file_path);
            }
        });

        if (paths.length === 0) return;

        importBtn.disabled = true;
        importBtn.textContent = 'Importing...';

        var addToTimeline = addToTimelineCheckbox.checked;
        var pathsJson = JSON.stringify(paths);
        var escaped = pathsJson.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

        var scriptCall = addToTimeline
            ? "importFilesToTimeline('" + escaped + "')"
            : "importFiles('" + escaped + "')";

        csInterface.evalScript(scriptCall, function (result) {
            if (result === 'error') {
                importBtn.textContent = 'Import Failed';
                setTimeout(function () { updateImportButton(); }, 2000);
            } else {
                importBtn.textContent = 'Imported!';
                selectedItems.clear();
                updateSelectionUI();
                setTimeout(function () { updateImportButton(); }, 2000);
            }
        });
    }

    // --- Utilities ---

    function updateTheme(appSkinInfo) {
        if (!appSkinInfo) return;
        var bg = appSkinInfo.panelBackgroundColor.color;
        var r = Math.round(bg.red);
        var g = Math.round(bg.green);
        var b = Math.round(bg.blue);
        document.body.style.backgroundColor = 'rgb(' + r + ',' + g + ',' + b + ')';
    }

    function escapeHtml(str) {
        var div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function escapeForExtendScript(str) {
        return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    }

    // Init
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
