# Contributing to GPU Switcher

Thank you for considering contributing to GPU Switcher! 🎉

## Development Setup

### Prerequisites

- GNOME Shell 46+ (Wayland or X11)
- Node.js (for linting, optional)
- `glib-compile-schemas` (usually from `glib2` package)
- [EnvyControl](https://github.com/bayasdev/envycontrol)

### Building from source

```bash
git clone https://github.com/qisha1412/gpu-switcher.git
cd gpu-switcher
make build        # compile schemas, copy files to build/
make install      # install to ~/.local/share/gnome-shell/extensions/
```

### Testing

1. Install the extension: `make install`
2. Restart GNOME Shell:
   - Wayland: log out and back in
   - X11: `Alt+F2` → `r` → Enter
3. Enable the extension:
   ```bash
   gnome-extensions enable gpu-switcher@qisha1412.github.io
   ```
4. Check for errors:
   ```bash
   journalctl -f -o cat /usr/bin/gnome-shell
   ```

### Project structure

```
gpu-switcher/
├── src/
│   ├── metadata.json          # Extension metadata
│   ├── extension.js           # Main entry point (ESM)
│   ├── prefs.js               # Preferences window (Adw)
│   ├── stylesheet.css         # Custom styles
│   ├── lib/
│   │   ├── envycontrol.js     # EnvyControl CLI wrapper
│   │   └── nvidia.js          # nvidia-smi monitoring
│   ├── ui/
│   │   ├── QuickSettingsView.js  # Quick Settings panel
│   │   └── TopBarView.js         # Top bar indicator
│   └── schemas/
│       └── *.gschema.xml      # GSettings schema
├── Makefile                   # Build / install / clean
├── README.md
├── LICENSE
├── CHANGELOG.md
└── CONTRIBUTING.md
```

## Code style

- Use ES modules (`import` / `export`)
- Follow GNOME Shell coding conventions
- Use `_` prefix for private methods
- Use `GObject.registerClass` for GObject subclasses
- Keep functions small and well-documented

## Submitting changes

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Test on your GNOME Shell installation
5. Commit with a clear message: `git commit -m 'Add feature: ...'`
6. Push and open a Pull Request

## Reporting bugs

Please open an issue with:
- GNOME Shell version (`gnome-shell --version`)
- Linux distribution and version
- NVIDIA driver version (`nvidia-smi`)
- EnvyControl version (`envycontrol --version`)
- Steps to reproduce
- Expected vs actual behavior
- Relevant logs from `journalctl`

## Code of Conduct

Be kind and respectful. We are all here to make Linux desktop better for eGPU users.
