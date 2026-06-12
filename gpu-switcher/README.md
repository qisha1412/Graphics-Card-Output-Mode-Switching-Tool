<p align="center">
  <img src="screenshots/icon.png" width="96" alt="GPU Switcher icon">
</p>

<h1 align="center">GPU Switcher</h1>

<p align="center">
  <strong>GNOME Shell extension for quick GPU mode switching on NVIDIA Optimus / eGPU systems.</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#installation">Installation</a> •
  <a href="#usage">Usage</a> •
  <a href="#egpu-setup">eGPU Setup</a> •
  <a href="#compatibility">Compatibility</a> •
  <a href="#contributing">Contributing</a> •
  <a href="#license">License</a>
</p>

<p align="center">
  <img src="screenshots/quick-settings.png" width="320" alt="Quick Settings screenshot">
  <img src="screenshots/topbar.png" width="320" alt="Top Bar screenshot">
</p>

---

## Features

- **Quick Settings integration** — GPU mode toggle directly in the GNOME system menu
- **Top bar indicator** — optional standalone button with live GPU stats
- **Three GPU modes** — Integrated / Hybrid / NVIDIA, powered by [EnvyControl](https://github.com/bayasdev/envycontrol)
- **eGPU friendly** — designed for Thunderbolt / TGX eGPU setups (RTX 30/40/50 series)
- **Live GPU monitoring** — temperature, utilization, and VRAM usage (requires `nvidia-smi`)
- **Configurable flags** — RTD3, ForceCompositionPipeline, Coolbits via preferences UI
- **GNOME 46 – 50** — supports the latest GNOME Shell releases

## Requirements

| Dependency | Purpose | Install (Arch) |
|---|---|---|
| **EnvyControl** | GPU mode switching | `sudo pacman -S envycontrol` |
| **NVIDIA driver** | Proprietary or open kernel module | `sudo pacman -S nvidia` |
| **nvidia-smi** | GPU monitoring (optional) | included with `nvidia-utils` |
| **polkit** | Privilege escalation for mode switch | included with GNOME |

> EnvyControl can also be installed via `pip install envycontrol` on any distro.

## Installation

### From extensions.gnome.org

<a href="https://extensions.gnome.org/extension/GPU_SWITCHER_UUID/">
  <img src="https://raw.githubusercontent.com/andyholmes/gnome-shell-extensions-badge/master/get-it-on-ego.svg" alt="Get it on GNOME Extensions" height="80">
</a>

### Manual install (latest from source)

```bash
git clone https://github.com/qisha1412/gpu-switcher.git
cd gpu-switcher
make install
```

Then restart GNOME Shell:
- **X11**: press `Alt+F2`, type `r`, press Enter
- **Wayland**: log out and log back in

Or enable via CLI:

```bash
gnome-extensions enable gpu-switcher@qisha1412.github.io
```

### Uninstall

```bash
make uninstall
```

## Usage

### Quick Settings mode (default)

1. Open the system menu (top-right corner)
2. Find the **GPU Switcher** toggle
3. Click to expand and select a mode:
   - **Integrated** — iGPU only, best battery life
   - **Hybrid** — iGPU display + NVIDIA render offload
   - **NVIDIA** — dGPU only, best performance
4. A reboot prompt will appear after switching

### Top Bar mode

1. Open **Extensions** → **GPU Switcher** → ⚙️ Preferences
2. Set **View Mode** to "Top Bar"
3. A GPU button appears in the top panel showing the current mode
4. Click it to switch modes

### GPU monitoring

When `nvidia-smi` is available, the extension shows live stats:
- GPU temperature
- Utilization %
- VRAM usage

Stats refresh every 3 seconds.

## eGPU Setup

This extension is designed to work with external GPU enclosures connected via Thunderbolt or TGX. Here's a typical setup:

### Hardware

- Laptop with Intel/AMD iGPU
- eGPU enclosure (e.g., TH3P4, ADT-Link, 天钡 AG02)
- NVIDIA GPU (e.g., RTX 5060 Ti, RTX 4070)

### Software stack

```
┌─────────────────────────────────────────────┐
│              GNOME Shell 50                 │
│         (Wayland session, Mutter)           │
├──────────┬──────────────────────────────────┤
│  Intel   │        NVIDIA RTX 5060 Ti       │
│  Arc GPU │  (via TGX / Thunderbolt)         │
│  (i915)  │  (nvidia driver 610+)            │
├──────────┴──────────────────────────────────┤
│              Linux Kernel 7.x               │
│         (nvidia-drm modeset=1)              │
└─────────────────────────────────────────────┘
```

### Recommended kernel parameters

```
nvidia-drm.modeset=1
```

Add to `/etc/default/grub`:

```bash
GRUB_CMDLINE_LINUX_DEFAULT="... nvidia-drm.modeset=1"
sudo grub-mkconfig -o /boot/grub/grub.cfg
```

### Running apps on the eGPU (hybrid mode)

Use the `nvidia-run` wrapper:

```bash
#!/bin/bash
export __NV_PRIME_RENDER_OFFLOAD=1
export __GLX_VENDOR_LIBRARY_NAME=nvidia
export __EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/10_nvidia.json
export __VK_LAYER_NV_optimus=NVIDIA_only
export DRI_PRIME=1
exec "$@"
```

Steam launch options:

```
__NV_PRIME_RENDER_OFFLOAD=1 __GLX_VENDOR_LIBRARY_NAME=nvidia __EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/10_nvidia.json __VK_LAYER_NV_optimus=NVIDIA_only %command%
```

## Compatibility

| Distribution | Status |
|---|---|
| Arch Linux | ✅ Tested |
| Fedora | ✅ Should work (untested) |
| Ubuntu 24.04+ | ✅ Should work (untested) |
| Debian 13+ | ✅ Should work (untested) |
| openSUSE Tumbleweed | ✅ Should work (untested) |

| GNOME Shell | Status |
|---|---|
| 46 | ✅ |
| 47 | ✅ |
| 48 | ✅ |
| 49 | ✅ |
| 50 | ✅ Tested |

## FAQ

**Q: Do I need EnvyControl?**
A: Yes. This extension is a GUI wrapper for [EnvyControl](https://github.com/bayasdev/envycontrol). Install it first.

**Q: Does it work with AMD + NVIDIA?**
A: Yes. EnvyControl supports AMD + NVIDIA configurations. Replace `i915` with `amdgpu` in kernel setup.

**Q: Can I switch without rebooting?**
A: Unfortunately, GPU mode switching requires a session restart. The extension will prompt you to reboot.

**Q: The extension doesn't appear after install.**
A: Make sure to log out and back in (Wayland) or press `Alt+F2` → `r` (X11). Then enable it in the Extensions app.

**Q: nvidia-smi shows 0% utilization.**
A: In hybrid mode, apps default to the iGPU. Use `nvidia-run <app>` or set PRIME offload environment variables. See [eGPU Setup](#egpu-setup).

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. Fork this repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the **GNU General Public License v3.0 or later** — see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [EnvyControl](https://github.com/bayasdev/envycontrol) — the core tool that makes GPU switching possible
- [GPU Profile Selector](https://github.com/LorenzoMorelli/GPU_profile_selector) — inspiration for the extension architecture
- The GNOME Shell extension community for excellent documentation and examples

---

<p align="center">
  Made with ❤️ for the eGPU community
</p>
