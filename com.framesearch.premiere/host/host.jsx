/* FrameSearch for Premiere Pro — ExtendScript (ES3) */
/* This runs in Premiere Pro's ExtendScript context */

/**
 * Import files into a "FrameSearch Imports" bin in the project.
 * @param {string} pathsJson - JSON array of file paths
 * @returns {string} "ok" or "error"
 */
function importFiles(pathsJson) {
    try {
        var paths = JSON.parse(pathsJson);
        if (!paths || paths.length === 0) return "error";

        var project = app.project;
        var rootItem = project.rootItem;

        // Find or create "FrameSearch Imports" bin
        var bin = findBin(rootItem, "FrameSearch Imports");
        if (!bin) {
            project.rootItem.createBin("FrameSearch Imports");
            bin = findBin(rootItem, "FrameSearch Imports");
        }
        if (!bin) return "error";

        // Import files
        var importArray = [];
        for (var i = 0; i < paths.length; i++) {
            importArray.push(paths[i]);
        }

        var success = project.importFiles(importArray, false, bin, false);
        return success ? "ok" : "error";
    } catch (e) {
        return "error";
    }
}

/**
 * Import files into the project and add them to the active sequence at the playhead.
 * @param {string} pathsJson - JSON array of file paths
 * @returns {string} "ok" or "error"
 */
function importFilesToTimeline(pathsJson) {
    try {
        var result = importFiles(pathsJson);
        if (result !== "ok") return "error";

        var seq = app.project.activeSequence;
        if (!seq) return "ok"; // imported but no active sequence

        var paths = JSON.parse(pathsJson);
        var rootItem = app.project.rootItem;
        var bin = findBin(rootItem, "FrameSearch Imports");
        if (!bin) return "ok";

        // Find the imported items in the bin and insert at playhead
        var playhead = seq.getPlayerPosition();
        var videoTrack = seq.videoTracks[0];
        if (!videoTrack) return "ok";

        var currentTime = playhead;
        for (var i = 0; i < paths.length; i++) {
            var item = findItemByPath(bin, paths[i]);
            if (item) {
                videoTrack.insertClip(item, currentTime);
                // Advance playhead by clip duration
                var dur = item.getOutPoint();
                if (dur && dur.ticks) {
                    currentTime = addTicks(currentTime, dur.ticks);
                }
            }
        }

        return "ok";
    } catch (e) {
        return "error";
    }
}

/**
 * Find a bin by name within a parent item.
 */
function findBin(parent, name) {
    for (var i = 0; i < parent.children.numItems; i++) {
        var child = parent.children[i];
        if (child.type === ProjectItemType.BIN && child.name === name) {
            return child;
        }
    }
    return null;
}

/**
 * Find a project item by its file path within a bin.
 */
function findItemByPath(bin, filePath) {
    var fileName = filePath.split("/").pop();
    for (var i = 0; i < bin.children.numItems; i++) {
        var child = bin.children[i];
        if (child.name === fileName) {
            return child;
        }
    }
    return null;
}

/**
 * Add ticks to a Time object and return a new time value.
 */
function addTicks(timeObj, ticksStr) {
    var t = new Time();
    var totalTicks = parseInt(timeObj.ticks) + parseInt(ticksStr);
    t.ticks = String(totalTicks);
    return t;
}
