/**
 * envycontrol.js — Wrapper for the envycontrol CLI tool.
 *
 * EnvyControl must be installed separately:
 *   sudo pacman -S envycontrol        (Arch)
 *   sudo apt install envycontrol       (Debian/Ubuntu)
 *   pip install envycontrol            (any distro)
 */

import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

export const MODE_INTEGRATED = 'integrated';
export const MODE_HYBRID     = 'hybrid';
export const MODE_NVIDIA     = 'nvidia';
export const MODE_UNKNOWN    = 'unknown';

const VALID_MODES = [MODE_INTEGRATED, MODE_HYBRID, MODE_NVIDIA];

/**
 * Query the current GPU mode via `envycontrol --query`.
 * @returns {string} One of MODE_INTEGRATED / MODE_HYBRID / MODE_NVIDIA / MODE_UNKNOWN
 */
export function query() {
    try {
        const [ok, stdout, _stderr, exitCode] =
            GLib.spawn_command_line_sync('envycontrol --query');

        if (ok && exitCode === 0) {
            const mode = new TextDecoder().decode(stdout).trim().toLowerCase();
            if (VALID_MODES.includes(mode)) return mode;
        }
    } catch (_) { /* command not found or spawn failure */ }
    return MODE_UNKNOWN;
}

/**
 * Switch GPU mode via `pkexec envycontrol -s <mode>`.
 * Uses pkexec for privilege escalation (polkit prompt).
 *
 * @param {string}   mode       One of MODE_INTEGRATED / MODE_HYBRID / MODE_NVIDIA
 * @param {string[]} extraArgs  Additional envycontrol flags
 * @param {Function} onComplete Called when the subprocess exits
 */
export function switchMode(mode, extraArgs = [], onComplete = null) {
    if (!VALID_MODES.includes(mode)) return;

    const argv = ['pkexec', 'envycontrol', '-s', mode, ...extraArgs];

    try {
        const proc = Gio.Subprocess.new(argv, Gio.SubprocessFlags.NONE);
        proc.wait_async(null, () => {
            if (typeof onComplete === 'function') onComplete(mode);
        });
    } catch (e) {
        logError(e, 'GPU Switcher: envycontrol switch failed');
    }
}

/**
 * Convenience wrappers
 */
export function switchIntegrated(onComplete) {
    switchMode(MODE_INTEGRATED, [], onComplete);
}

export function switchHybrid(rtd3 = true, onComplete) {
    const args = rtd3 ? ['--rtd3', '2'] : [];
    switchMode(MODE_HYBRID, args, onComplete);
}

export function switchNvidia(forceComp = false, coolbits = false, onComplete) {
    const args = [];
    if (forceComp) args.push('--force-comp');
    if (coolbits)  args.push('--coolbits');
    switchMode(MODE_NVIDIA, args, onComplete);
}

/**
 * Request a session reboot via gnome-session-quit.
 */
export function requestReboot() {
    try {
        Gio.Subprocess.new(
            ['gnome-session-quit', '--reboot'],
            Gio.SubprocessFlags.NONE
        );
    } catch (_) {
        // fallback: log message
        log('GPU Switcher: please reboot to apply the new GPU mode.');
    }
}

/**
 * Capitalize the first letter of a string.
 */
export function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}
