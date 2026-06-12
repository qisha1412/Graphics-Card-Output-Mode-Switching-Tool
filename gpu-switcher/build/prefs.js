/**
 * prefs.js — Extension preferences window.
 *
 * Exposes settings for:
 *   - View mode (Quick Settings / Top Bar)
 *   - EnvyControl flags (RTD3, ForceCompositionPipeline, Coolbits)
 */

import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import GObject from 'gi://GObject';
import Gtk from 'gi://Gtk';
import { ExtensionPreferences, gettext as _ } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

// Simple ActionRow helper for the About section
class AboutRow extends Adw.ActionRow {
    static { GObject.registerClass(this); }
    constructor(params) { super(params); }
}

export default class GpuSwitcherPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();

        // --- Page: General ----------------------------------------------------
        const page = new Adw.PreferencesPage({
            title: _('General'),
            icon_name: 'preferences-other-symbolic',
        });
        window.add(page);

        // --- Group: Appearance ------------------------------------------------
        const appearanceGroup = new Adw.PreferencesGroup({
            title: _('Appearance'),
            description: _('Choose where the GPU switcher appears'),
        });
        page.add(appearanceGroup);

        // View mode row
        const viewModeRow = new Adw.ComboRow({
            title: _('View Mode'),
            subtitle: _('Quick Settings panel or standalone top-bar button'),
            model: new Gtk.StringList({
                strings: [_('Quick Settings'), _('Top Bar')],
            }),
        });
        viewModeRow.selected = settings.get_string('view-mode') === 'topbar' ? 1 : 0;
        viewModeRow.connect('notify::selected', () => {
            settings.set_string('view-mode', viewModeRow.selected === 1 ? 'topbar' : 'quick-settings');
        });
        appearanceGroup.add(viewModeRow);

        // --- Group: EnvyControl Options ---------------------------------------
        const optionsGroup = new Adw.PreferencesGroup({
            title: _('EnvyControl Options'),
            description: _('Flags passed to envycontrol when switching modes'),
        });
        page.add(optionsGroup);

        // RTD3
        const rtd3Row = new Adw.SwitchRow({
            title: _('RTD3 Power Management'),
            subtitle: _('Enable runtime D3 power management for NVIDIA GPU (hybrid mode)'),
        });
        settings.bind('rtd3', rtd3Row, 'active', Gio.SettingsBindFlags.DEFAULT);
        optionsGroup.add(rtd3Row);

        // ForceCompositionPipeline
        const forceCompRow = new Adw.SwitchRow({
            title: _('ForceCompositionPipeline'),
            subtitle: _('Reduce screen tearing in NVIDIA mode (may reduce performance)'),
        });
        settings.bind('force-comp', forceCompRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        optionsGroup.add(forceCompRow);

        // Coolbits
        const coolbitsRow = new Adw.SwitchRow({
            title: _('Coolbits'),
            subtitle: _('Enable overclocking / fan control in NVIDIA mode'),
        });
        settings.bind('coolbits', coolbitsRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        optionsGroup.add(coolbitsRow);

        // --- Group: About -----------------------------------------------------
        const aboutGroup = new Adw.PreferencesGroup({ title: _('About') });
        page.add(aboutGroup);

        aboutGroup.add(new AboutRow({
            title: 'GPU Switcher',
            subtitle: _('Version %d').format(this.metadata.version),
        }));
    }
}
