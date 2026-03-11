#!/usr/bin/env bash
# FrameSearch — CEP extension installer (dev mode)
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
EXT_SRC="$SCRIPT_DIR/com.framesearch.premiere"
EXT_DST="$HOME/Library/Application Support/Adobe/CEP/extensions/com.framesearch.premiere"

echo "=== FrameSearch CEP Installer ==="

# 1. Enable unsigned extensions (PlayerDebugMode) for CSXS 11
echo "Setting PlayerDebugMode for CSXS.11..."
defaults write com.adobe.CSXS.11 PlayerDebugMode 1
echo "  Done."

# 2. Create symlink into the Adobe CEP extensions directory
echo "Creating symlink..."
mkdir -p "$(dirname "$EXT_DST")"
if [ -L "$EXT_DST" ]; then
    echo "  Removing existing symlink."
    rm "$EXT_DST"
elif [ -d "$EXT_DST" ]; then
    echo "  WARNING: $EXT_DST is a real directory. Backing up to ${EXT_DST}.bak"
    mv "$EXT_DST" "${EXT_DST}.bak"
fi
ln -s "$EXT_SRC" "$EXT_DST"
echo "  Linked: $EXT_DST -> $EXT_SRC"

# 3. Done
echo ""
echo "=== Installation complete ==="
echo ""
echo "Next steps:"
echo "  1. Quit Premiere Pro completely (if running)."
echo "  2. Relaunch Premiere Pro."
echo "  3. Open Window > Extensions > FrameSearch."
echo ""
echo "To debug the panel, open Chrome and navigate to:"
echo "  http://localhost:8088"
