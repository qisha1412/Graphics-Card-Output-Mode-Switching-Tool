/**
 * QuickSettingsView.js — GNOME Quick Settings integration (GNOME 46+).
 *
 * Adds a GPU mode toggle to the system quick-settings menu.
 */

import GObject from 'gi://GObject';
import St from 'gi://St';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import * as QuickSettings from 'resource:///org/gnome/shell/ui/quickSettings.js';

import * as EnvyControl from '../lib/envycontrol.js';
import * as Nvidia from '../lib/nvidia.js';

// ---------------------------------------------------------------------------
// QuickSettingsToggle — the expandable toggle in the quick-settings grid
// ---------------------------------------------------------------------------

export const QuickSettingsToggle = GObject.registerClass(
class QuickSettingsToggle extends QuickSettings.QuickMenuToggle {
    _init(extension) {
        this._extension = extension;
        this._settings = extension.getSettings();
        this._busy = false;

        const activeMode = EnvyControl.query();

        super._init({
            title: _('GPU Switcher'),
            subtitle: EnvyControl.capitalize(activeMode),
            iconName: this._iconForMode(activeMode),
            toggleMode: false,           // header click does not toggle
            checked: activeMode !== EnvyControl.MODE_INTEGRATED,
        });

        // Header
        this.menu.setHeader(
            'power-profile-performance-symbolic',
            _('GPU Switcher'),
            _('Choose a GPU mode')
        );

        // --- Menu items -------------------------------------------------------
        this._section = new PopupMenu.PopupMenuSection();
        this._addModeAction(EnvyControl.MODE_INTEGRATED, _('Integrated'), _('Intel / AMD iGPU only — best battery'));
        this._addModeAction(EnvyControl.MODE_HYBRID,     _('Hybrid'),     _('iGPU display + NVIDIA render offload'));
        this._addModeAction(EnvyControl.MODE_NVIDIA,     _('NVIDIA'),     _('NVIDIA dGPU only — best performance'));
        this.menu.addMenuItem(this._section);

        // --- GPU info section -------------------------------------------------
        if (Nvidia.isAvailable()) {
            this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
            this._gpuInfoItem = new PopupMenu.PopupMenuItem('', { reactive: false });
            this.menu.addMenuItem(this._gpuInfoItem);
            this._refreshGpuInfo();
            this._gpuTimer = GLib.timeout_add_seconds(
                GLib.PRIORITY_DEFAULT, 3, () => { this._refreshGpuInfo(); return true; }
            );
        }

        // --- Separator & settings link ----------------------------------------
        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        const settingsItem = this.menu.addAction(
            _('Settings'),
            () => extension.openPreferences()
        );
        settingsItem.visible = Main.sessionMode.allowSettings;
        this.menu._settingsActions[extension.uuid] = settingsItem;
    }

    // -- helpers --------------------------------------------------------------

    _addModeAction(mode, label, tooltip) {
        const active = EnvyControl.query();
        const suffix = active === mode ? '  ●' : '';
        this._section.addAction(label + suffix, () => {
            if (this._busy) return;
            this._busy = true;

            this.subtitle = _('Switching to %s…').format(label);
            this.menu.setHeader(
                'power-profile-performance-symbolic',
                _('GPU Switcher'),
                _('Switching to %s mode…').format(label)
            );

            const rtd3      = this._settings.get_boolean('rtd3');
            const forceComp = this._settings.get_boolean('force-comp');
            const coolbits  = this._settings.get_boolean('coolbits');

            const cb = (newMode) => this._onSwitchDone(mode, newMode);

            switch (mode) {
                case EnvyControl.MODE_INTEGRATED:
                    EnvyControl.switchIntegrated(cb);
                    break;
                case EnvyControl.MODE_HYBRID:
                    EnvyControl.switchHybrid(rtd3, cb);
                    break;
                case EnvyControl.MODE_NVIDIA:
                    EnvyControl.switchNvidia(forceComp, coolbits, cb);
                    break;
            }
        });
    }

    _onSwitchDone(requested, actual) {
        this._busy = false;
        const active = actual || EnvyControl.query();

        this.subtitle = EnvyControl.capitalize(active);
        this.iconName = this._iconForMode(active);
        this.checked  = active !== EnvyControl.MODE_INTEGRATED;

        if (active === requested && active !== EnvyControl.query()) {
            // Mode changed but reboot needed
            this.subtitle = EnvyControl.capitalize(active) + ' *';
            this.menu.setHeader(
                'power-profile-performance-symbolic',
                _('GPU Switcher'),
                _('Reboot to apply %s mode').format(EnvyControl.capitalize(active))
            );
            EnvyControl.requestReboot();
        } else {
            this.menu.setHeader(
                'power-profile-performance-symbolic',
                _('GPU Switcher'),
                _('Choose a GPU mode')
            );
        }
    }

    _refreshGpuInfo() {
        if (!this._gpuInfoItem) return;
        const gpu = Nvidia.queryGpu();
        if (gpu) {
            this._gpuInfoItem.label.set_text(
                `${gpu.name}  •  ${gpu.temp}°C  •  ${gpu.util}%  •  ${Math.round(gpu.memUsed)}MiB`
            );
        } else {
            this._gpuInfoItem.label.set_text(_('GPU not active'));
        }
    }

    _iconForMode(mode) {
        switch (mode) {
            case EnvyControl.MODE_NVIDIA:     return 'power-profile-performance-symbolic';
            case EnvyControl.MODE_HYBRID:     return 'power-profile-balanced-symbolic';
            case EnvyControl.MODE_INTEGRATED: return 'power-profile-power-saver-symbolic';
            default:                          return 'dialog-question-symbolic';
        }
    }

    destroy() {
        if (this._gpuTimer) {
            GLib.source_remove(this._gpuTimer);
            this._gpuTimer = null;
        }
        super.destroy();
    }
});

// ---------------------------------------------------------------------------
// QuickSettingsIndicator — shell indicator that owns the toggle
// ---------------------------------------------------------------------------

export const QuickSettingsIndicator = GObject.registerClass(
class QuickSettingsIndicator extends QuickSettings.SystemIndicator {
    _init(extension) {
        super._init();
        this._extension = extension;
    }

    enable() {
        this._indicator = this._addIndicator();
        this._indicator.icon_name = 'power-profile-performance-symbolic';
        this._indicator.visible = true;
    }

    disable() {
        if (this.quickSettingsItems) {
            this.quickSettingsItems.forEach(item => item.destroy());
        }
        if (this._indicator) {
            this._indicator.destroy();
            this._indicator = null;
        }
    }

    destroy() {
        this.disable();
        super.destroy();
    }
});

// Need GLib for the timer
import GLib from 'gi://GLib';
