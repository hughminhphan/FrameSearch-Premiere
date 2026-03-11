# FrameSearch for Premiere Pro

**Search your media library by description, right inside Premiere Pro.**

This extension adds a panel to Adobe Premiere Pro that lets you type what you are looking for -- like "close-up of hands typing" or "aerial shot of a city" -- and it finds matching photos and video clips from your indexed media. You can then import the results directly into your project or add them to your timeline.

This extension works together with the **FrameSearch server**. The server does the searching; this extension is the interface inside Premiere Pro.

---

## Before You Start

You need two things set up before installing this extension:

1. **The FrameSearch server must be installed and running.**
   If you have not set that up yet, go to the FrameSearch project folder and follow its README first. The server is what actually searches your media.

2. **Adobe Premiere Pro** (version 14.0 / 2020 or later) must be installed on your Mac.

---

## Installation

### Step 1: Open Terminal

Press **Command + Space** to open Spotlight search. Type **Terminal** and press Enter.

### Step 2: Go to this folder

Type this command and press **Enter**:

```
cd ~/Documents/FrameSearch-Premiere
```

(If you put this folder somewhere else, use that path instead.)

### Step 3: Run the installer

Type this command and press **Enter**:

```
./install.sh
```

**What will happen:**
- The script sets up Adobe's developer mode (required for custom extensions).
- It creates a link from Adobe's extensions folder to this extension.
- It takes just a few seconds.

If you see a "command not found" error, run this first, then try again:

```
chmod +x install.sh
```

### Step 4: Restart Premiere Pro

If Premiere Pro is open, **quit it completely** (Command + Q), then open it again.

---

## How to Use It

### Opening the Panel

1. Open a project in Premiere Pro.
2. Go to the menu: **Window > Extensions > FrameSearch**
3. The FrameSearch panel will appear. You can dock it anywhere in your workspace.

### Connection Status

At the top of the panel, you will see a colored dot:

- **Green dot** = Connected to the FrameSearch server. You are ready to search.
- **Red dot** = Not connected. The server is not running. See "Starting the Server" below.
- **Yellow dot** = The panel is trying to start the server automatically. Wait a moment.

Next to the dot, you will see how many files are indexed (for example, "1,234 files").

### Searching

1. Click the **search box** at the top of the panel.
2. Type a description of what you are looking for. For example:
   - "red car driving on a highway"
   - "person laughing"
   - "ocean waves at sunset"
3. Press **Enter**.
4. Results appear as thumbnail images in a grid below.

Each result shows the file name and a percentage score (how closely it matches your search).

### Selecting Results

- **Click** a result to select it. Click again to deselect.
- **Shift + Click** to select a range of results. Click the first one, then Shift + Click the last one, and everything in between gets selected.
- Selected items have a highlighted border.

### Importing Files

1. Select one or more results.
2. The **Import Selected** button at the bottom shows how many items you have selected.
3. Click **Import Selected** to bring those files into your Premiere Pro project.

### Adding Directly to the Timeline

If you want imported files to go straight onto your timeline:

1. Check the **"Add to timeline"** checkbox (next to the Import button).
2. Then click **Import Selected**.
3. The files will be imported and placed on your timeline automatically.

### Filtering by Source

If you have indexed multiple folders, you can filter which ones appear in search results:

1. Click the **Sources** header to expand the filter.
2. Uncheck any folders you want to exclude from results.
3. Your next search will only show results from the checked folders.

---

## Starting the Server

The FrameSearch server must be running for the extension to work. If you see a red "Disconnected" dot:

1. Open Terminal (Command + Space, type Terminal, Enter).
2. Run:

```
cd ~/Documents/FrameSearch
./start-server.sh
```

3. Wait for the "Server starting" message.
4. Go back to Premiere Pro. The panel should connect within a few seconds (the dot turns green).

**Leave the Terminal window open** while you work. Closing it stops the server.

---

## Troubleshooting

### The panel does not appear in Window > Extensions

- Make sure you ran `./install.sh` and it said "Installation complete."
- Make sure you restarted Premiere Pro completely after installing (Command + Q, then reopen).
- Try running the installer again. Sometimes the debug mode setting does not stick.

### The panel shows "Disconnected" (red dot)

The FrameSearch server is not running. Start it:

```
cd ~/Documents/FrameSearch
./start-server.sh
```

Wait for it to start, then the panel should reconnect automatically within 10 seconds.

### Search returns no results

- Make sure you have indexed your media first. See the FrameSearch README for indexing instructions.
- Check if the Sources filter is hiding results. Click "Sources" in the panel and make sure all folders are checked.
- Try a simpler, more general search term.

### Files fail to import

- The file might have been moved or deleted since it was indexed. Check that the file still exists at the path shown in the tooltip (hover over a result to see the full path).
- Make sure you have a project open in Premiere Pro. You cannot import files without an open project.

### The panel looks wrong or is blank

- Try closing the panel and reopening it: **Window > Extensions > FrameSearch**.
- If that does not help, restart Premiere Pro.

### "Server failed to start" message

The panel tried to start the server automatically but could not. Start it manually:

```
cd ~/Documents/FrameSearch
./start-server.sh
```

If the server itself has errors, check the FrameSearch README's troubleshooting section.

---

## Uninstalling

To remove the extension:

```
rm -rf "$HOME/Library/Application Support/Adobe/CEP/extensions/com.framesearch.premiere"
```

Then restart Premiere Pro. The extension will no longer appear.
