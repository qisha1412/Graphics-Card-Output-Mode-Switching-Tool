/**
 * TopBarView.js — Standalone top-bar indicator (alternative to Quick Settings).
 *
 * Shows a GPU icon in the top panel with a dropdown menu for mode switching.
 */

import GObject from 'gi://GObject';
import St from 'gi://St';
import Clutter from 'gi://Clutter';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import * as EnvyControl from '../lib/envycontrol.js';
import * as Nvidia from '../lib/nvidia.js';
import GLib from 'gi://GLib';

export const TopBarIndicator = GObject.registerClass(
class TopBarIndicator extends PanelMenu.Button {
    _init(extension) {
        super._init(0.0, _('GPU Switcher'));
        this._extension = extension;
        this._settings = extension.getSettings();
        this._busy = false;

        // --- Panel icon + label -----------------------------------------------
        this._box = new St.BoxLayout({ style_class: 'panel-status-menu-box' });
        this._icon = new St.Icon({
            icon_name: 'power-profile-performance-symbolic',
            style_class: 'system-status-icon',
        });
        this._label = new St.Label({
            text: _('GPU'),
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._box.add_child(this._icon);
        this._box.add_child(this._label);
        this.add_child(this._box);

        // --- Menu items -------------------------------------------------------
        this._buildMenu();

        // --- GPU info ---------------------------------------------------------
        if (Nvidia.isAvailable()) {
            this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
            this._gpuInfoItem = new PopupMenu.PopupMenuItem('', { reactive: false });
            this.menu.addMenuItem(this._gpuInfoItem);
            this._refreshGpuInfo();
            this._gpuTimer = GLib.timeout_add_seconds(
                GLib.PRIORITY_DEFAULT, 3, () => { this._refreshGpuInfo(); return true; }
            );
        }

        // Periodically refresh the label
        this._refreshLabel();
        this._labelTimer = GLib.timeout_add_seconds(
            GLib.PRIORITY_DEFAULT, 10, () => { this._refreshLabel(); return true; }
        );
    }

    // -- helpers --------------------------------------------------------------

    _buildMenu() {
        const active = EnvyControl.query();

        this._section = new PopupMenu.PopupMenuSection();
        this._addModeItem(EnvyControl.MODE_INTEGRATED, _('Integrated'), active);
        this._addModeItem(EnvyControl.MODE_HYBRID,     _('Hybrid'),     active);
        this._addModeItem(EnvyControl.MODE_NVIDIA,     _('NVIDIA'),     active);
        this.menu.addMenuItem(this._section);
    }

    _addModeItem(mode, label, active) {
        const suffix = active === mode ? '  ●' : '';
        const item = this._section.addAction(label + suffix, () => {
            if (this._busy) return;
            this._busy = true;

            const rtd3      = this._settings.get_boolean('rtd3');
            const forceComp = this._settings.get_boolean('force-comp');
            const coolbits  = this._settings.get_boolean('coolbits');

            const cb = () => {
                this._busy = false;
                this._refreshLabel();
                this._rebuildMenu();

                const newMode = EnvyControl.query();
                if (newMode === mode) {
                    EnvyControl.requestReboot();
                }
            };

            switch (mode) {
                case EnvyControl.MODE_INTEGRATED:
                    EnvyControl.switchIntegrated(cb); break;
                case EnvyControl.MODE_HYBRID:
                    EnvyControl.switchHybrid(rtd3, cb); break;
                case EnvyControl.MODE_NVIDIA:
                    EnvyControl.switchNvidia(forceComp, coolbits, cb); break;
            }
        });
    }

    _refreshLabel() {
        const mode = EnvyControl.query();
        this._label.set_text(EnvyControl.capitalize(mode));
        this._icon.icon_name = this._iconForMode(mode);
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

    _rebuildMenu() {
        this._section?.destroy();
        this._buildMenu();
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
        if (this._gpuTimer)   { GLib.source_remove(this._gpuTimer);   this._gpuTimer = null; }
        if (this._labelTimer) { GLib.source_remove(this._labelTimer); this._labelTimer = null; }
        super.destroy();
    }
});
