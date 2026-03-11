#!/usr/bin/env bash
# FrameSearch for Premiere Pro — Package for distribution
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
EXT_DIR="$SCRIPT_DIR/com.framesearch.premiere"
DIST_DIR="$SCRIPT_DIR/dist"

# Read version from manifest.xml
VERSION=$(grep 'ExtensionBundleVersion=' "$EXT_DIR/CSXS/manifest.xml" | sed 's/.*ExtensionBundleVersion="\([^"]*\)".*/\1/')

if [ -z "$VERSION" ]; then
    VERSION="1.0.0"
fi

ZIP_NAME="FrameSearch-Premiere-v${VERSION}.zip"

echo ""
echo "============================================"
echo "  Packaging FrameSearch for Premiere Pro"
echo "============================================"
echo ""
echo "  Version: $VERSION"
echo ""

# Create dist directory
mkdir -p "$DIST_DIR"

# Remove old zip if it exists
if [ -f "$DIST_DIR/$ZIP_NAME" ]; then
    rm "$DIST_DIR/$ZIP_NAME"
    echo "  Removed old package."
fi

# Create zip (exclude hidden files and .DS_Store)
echo "  Creating package..."
cd "$SCRIPT_DIR"
zip -r "$DIST_DIR/$ZIP_NAME" \
    com.framesearch.premiere/ \
    install.sh \
    README.md \
    -x "*.DS_Store" \
    -x "*/__pycache__/*" \
    -x "*.pyc"

echo ""
echo "============================================"
echo "  Package created!"
echo "============================================"
echo ""
echo "  File: $DIST_DIR/$ZIP_NAME"
echo "  Size: $(du -h "$DIST_DIR/$ZIP_NAME" | cut -f1)"
echo ""
