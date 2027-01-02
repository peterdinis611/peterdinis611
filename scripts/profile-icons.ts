type StrokeName =
  | 'pin'
  | 'briefcase'
  | 'check'
  | 'code'
  | 'mail'
  | 'globe'
  | 'calendar'
  | 'flame'
  | 'layers'
  | 'chat'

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
  chat: '<path d="M5 6.5h14a2 2 0 0 1 2 2v6.2a2 2 0 0 1-2 2H10l-4.2 3.1V16.7H5a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2z"/>',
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

export function githubIcon(x: number, y: number, size: number, color: string): string {
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.36 1.09 2.94.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.8c.85 0 1.71.11 2.51.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>`
}
