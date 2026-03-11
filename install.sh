#!/usr/bin/env bash
# FrameSearch for Premiere Pro — CEP extension installer
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
EXT_SRC="$SCRIPT_DIR/com.framesearch.premiere"
EXT_DST="$HOME/Library/Application Support/Adobe/CEP/extensions/com.framesearch.premiere"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m' # No color

echo ""
echo -e "${BOLD}============================================${NC}"
echo -e "${BOLD}  FrameSearch for Premiere Pro — Installer${NC}"
echo -e "${BOLD}============================================${NC}"
echo ""

# ---- Check that the extension source exists ----
if [ ! -d "$EXT_SRC" ]; then
    echo -e "${RED}[ERROR]${NC} Extension folder not found: $EXT_SRC"
    echo "        Make sure you are running this script from the correct location."
    exit 1
fi
echo -e "${GREEN}[OK]${NC} Extension files found."

# ---- Check if Premiere Pro is installed ----
PREMIERE_FOUND=false
if [ -d "/Applications/Adobe Premiere Pro 2025" ] || \
   [ -d "/Applications/Adobe Premiere Pro 2024" ] || \
   [ -d "/Applications/Adobe Premiere Pro 2023" ] || \
   [ -d "/Applications/Adobe Premiere Pro CC 2019" ] || \
   ls -d /Applications/Adobe\ Premiere\ Pro* &>/dev/null 2>&1; then
    PREMIERE_FOUND=true
fi

if [ "$PREMIERE_FOUND" = true ]; then
    echo -e "${GREEN}[OK]${NC} Adobe Premiere Pro is installed."
else
    echo -e "${YELLOW}[WARNING]${NC} Adobe Premiere Pro was not found in /Applications."
    echo "          The extension will still be installed, but make sure Premiere Pro"
    echo "          is installed before trying to use it."
    echo ""
fi

# ---- Check if Premiere Pro is currently running ----
if pgrep -x "Adobe Premiere Pro" &>/dev/null; then
    echo -e "${YELLOW}[NOTE]${NC} Premiere Pro is currently running."
    echo "       You will need to restart it after installation."
    echo ""
fi

# ---- Enable unsigned extensions ----
echo -e "${BLUE}[..]${NC} Enabling unsigned extensions for Adobe CEP..."

# Set debug mode for multiple CSXS versions to cover different Premiere versions
for version in 9 10 11 12; do
    defaults write com.adobe.CSXS.${version} PlayerDebugMode 1 2>/dev/null || true
done

echo -e "${GREEN}[OK]${NC} Unsigned extensions enabled."

# ---- Create symlink ----
echo -e "${BLUE}[..]${NC} Installing extension..."

mkdir -p "$(dirname "$EXT_DST")"

if [ -L "$EXT_DST" ]; then
    rm "$EXT_DST"
    echo "     Removed previous symlink."
elif [ -d "$EXT_DST" ]; then
    echo -e "${YELLOW}[NOTE]${NC} Found existing installation. Backing up to:"
    echo "       ${EXT_DST}.bak"
    mv "$EXT_DST" "${EXT_DST}.bak"
fi

ln -s "$EXT_SRC" "$EXT_DST"
echo -e "${GREEN}[OK]${NC} Extension installed."

# ---- Done ----
echo ""
echo -e "${BOLD}============================================${NC}"
echo -e "${GREEN}${BOLD}  Installation complete!${NC}"
echo -e "${BOLD}============================================${NC}"
echo ""
echo -e "${BOLD}  What to do next:${NC}"
echo ""
echo "  1. Make sure the FrameSearch server is running."
echo "     (See the FrameSearch project README for how to start it.)"
echo ""
echo "  2. Quit Premiere Pro completely if it is open."
echo ""
echo "  3. Open Premiere Pro."
echo ""
echo "  4. Go to  Window > Extensions > FrameSearch"
echo ""
echo "  The panel will appear and connect to the server automatically."
echo ""
