/**
 * nvidia.js — NVIDIA GPU monitoring utilities via nvidia-smi.
 */

import GLib from 'gi://GLib';

/**
 * Query basic GPU info via nvidia-smi.
 * @returns {{ name: string, temp: number, util: number, memUsed: number, memTotal: number, power: number } | null}
 */
export function queryGpu() {
    try {
        const cmd =
            'nvidia-smi --query-gpu=name,temperature.gpu,utilization.gpu,' +
            'memory.used,memory.total,power.draw ' +
            '--format=csv,noheader,nounits';

        const [ok, stdout, _stderr, exitCode] =
            GLib.spawn_command_line_sync(cmd);

        if (!ok || exitCode !== 0) return null;

        const line = new TextDecoder().decode(stdout).trim();
        if (!line || line.includes('[N/A]')) return null;

        const parts = line.split(',').map(s => s.trim());
        if (parts.length < 6) return null;

        return {
            name:     parts[0],
            temp:     parseFloat(parts[1]) || 0,
            util:     parseFloat(parts[2]) || 0,
            memUsed:  parseFloat(parts[3]) || 0,
            memTotal: parseFloat(parts[4]) || 0,
            power:    parseFloat(parts[5]) || 0,
        };
    } catch (_) {
        return null;
    }
}

/**
 * Check if nvidia-smi is available on the system.
 * @returns {boolean}
 */
export function isAvailable() {
    try {
        const [ok, , , exitCode] =
            GLib.spawn_command_line_sync('nvidia-smi --version');
        return ok && exitCode === 0;
    } catch (_) {
        return false;
    }
}
