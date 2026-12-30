type StrokeName =
  'pin' | 'briefcase' | 'check' | 'code' | 'mail' | 'globe' | 'calendar' | 'flame' | 'layers'

const STROKE: Record<StrokeName, string> = {
  pin: '<path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.2"/>',
  briefcase:
    '<rect x="3.5" y="8" width="17" height="12" rx="2"/><path d="M8 8V6.8A1.8 1.8 0 0 1 9.8 5h4.4A1.8 1.8 0 0 1 16 6.8V8"/><path d="M3.5 13h17"/>',
  check: '<circle cx="12" cy="12" r="8"/><path d="m8.6 12.2 2.3 2.3 4.6-4.8"/>',
  code: '<path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/>',
  mail: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="m4.2 7.2 7.8 6 7.8-6"/>',
  globe:
    '<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/><path d="M12 4a12 12 0 0 1 0 16"/><path d="M12 4a12 12 0 0 0 0 16"/>',
  calendar:
    '<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M8 3.8v3.4M16 3.8v3.4M4 10h16"/>',
  flame:
    '<path d="M12 20c3.6 0 6-2.4 6-5.7 0-3.5-2.6-5.4-3.4-8.3-.2 2.4-1.6 3.6-2.8 4.3C11 8.4 10.2 6.6 10 5c-2.4 2.2-4 4.8-4 8.2C6 16.8 8.5 20 12 20z"/>',
  layers:
    '<path d="m12 4 8 4.2-8 4.2-8-4.2L12 4z"/><path d="m4 12.2 8 4.2 8-4.2"/><path d="m4 16.2 8 4.2 8-4.2"/>',
}

export function strokeIcon(
  name: StrokeName,
  x: number,
  y: number,
  size: number,
  color: string,
): string {
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${STROKE[name]}</svg>`
}

export function linkedinIcon(x: number, y: number, size: number, color: string): string {
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z"/></svg>`
}
