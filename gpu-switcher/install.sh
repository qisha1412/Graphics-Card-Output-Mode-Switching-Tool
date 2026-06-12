#!/usr/bin/env bash
#
# install.sh — Quick installer for GPU Switcher GNOME Shell extension.
#
# Usage:
#   curl -sSL https://raw.githubusercontent.com/qisha1412/gpu-switcher/main/install.sh | bash
#   or: ./install.sh
#

set -euo pipefail

UUID="gpu-switcher@qisha1412.github.io"
INSTALL_DIR="$HOME/.local/share/gnome-shell/extensions/$UUID"

echo "╔══════════════════════════════════════╗"
echo "║       GPU Switcher Installer         ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Check dependencies
check_dep() {
    if ! command -v "$1" &>/dev/null; then
        echo "❌ Missing dependency: $1"
        echo "   Install with: $2"
        return 1
    fi
    echo "✅ $1 found"
}

echo "Checking dependencies..."
check_dep "envycontrol" "sudo pacman -S envycontrol  # or: pip install envycontrol"
check_dep "glib-compile-schemas" "sudo pacman -S glib2"
echo ""

# Build
echo "Building extension..."
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"
make build
echo ""

# Install
echo "Installing to $INSTALL_DIR ..."
mkdir -p "$INSTALL_DIR"
cp -r build/* "$INSTALL_DIR/"
echo "✅ Extension installed."
echo ""

# Enable
echo "Enabling extension..."
gnome-extensions enable "$UUID" 2>/dev/null || true
echo ""

# Done
echo "╔══════════════════════════════════════╗"
echo "║  Installation complete!              ║"
echo "╠══════════════════════════════════════╣"
echo "║  Please log out and back in, or:     ║"
echo "║  X11: Alt+F2 → r → Enter            ║"
echo "╚══════════════════════════════════════╝"
