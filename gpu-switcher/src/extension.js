import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

import { QuickSettingsIndicator, QuickSettingsToggle } from './ui/QuickSettingsView.js';
import { TopBarIndicator } from './ui/TopBarView.js';

export default class GpuSwitcherExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._viewMode = this._settings.get_string('view-mode');

        this._settingsChangedId = this._settings.connect(
            'changed::view-mode',
            () => this._rebuild()
        );

        this._buildUI();
    }

    disable() {
        if (this._settingsChangedId) {
            this._settings.disconnect(this._settingsChangedId);
            this._settingsChangedId = null;
        }
        this._destroyUI();
        this._settings = null;
    }

    _buildUI() {
        if (this._viewMode === 'topbar') {
            this._indicator = new TopBarIndicator(this);
            Main.panel.addToStatusArea(this.uuid, this._indicator);
        } else {
            this._indicator = new QuickSettingsIndicator(this);
            this._indicator.quickSettingsItems.push(
                new QuickSettingsToggle(this)
            );
            Main.panel.statusArea.quickSettings.addExternalIndicator(
                this._indicator
            );
        }
    }

    _destroyUI() {
        if (this._indicator) {
            this._indicator.destroy();
            this._indicator = null;
        }
    }

    _rebuild() {
        this._destroyUI();
        this._buildUI();
    }
}
