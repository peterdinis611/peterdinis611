/**
 * Writes the static profile SVGs in light and dark appearances.
 * Usage: npx tsx scripts/build-static-profile.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { githubIcon, linkedinIcon, strokeIcon } from './profile-icons.js'

type Theme = {
  id: 'light' | 'dark'
  canvas: string
  surface: string
  inset: string
  text: string
  secondary: string
  tertiary: string
  hairline: string
  accent: string
  chip: string
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Helvetica,Arial,sans-serif"

const LIGHT: Theme = {
  id: 'light',
  canvas: '#f5f5f7',
  surface: '#ffffff',
  inset: '#f5f5f7',
  text: '#1d1d1f',
  secondary: '#6e6e73',
  tertiary: '#86868b',
  hairline: '#d2d2d7',
  accent: '#0071e3',
  chip: '#ffffff',
}

const DARK: Theme = {
  id: 'dark',
  canvas: '#000000',
  surface: '#1c1c1e',
  inset: '#2c2c2e',
  text: '#f5f5f7',
  secondary: '#98989d',
  tertiary: '#8e8e93',
  hairline: '#38383a',
  accent: '#0a84ff',
  chip: '#2c2c2e',
}

const avatar = `data:image/jpeg;base64,${readFileSync(join(root, 'assets', 'avatar.jpg')).toString('base64')}`
const symbols = readFileSync(join(root, 'scripts', 'tech-icons.svg'), 'utf8').trim()
if (!symbols.includes('<symbol')) throw new Error('Tech icon symbols not found')

function pickSymbols(ids: string[]): string {
  return ids
    .map((id) => {
      const match = symbols.match(new RegExp(`<symbol id="${id}"[\\s\\S]*?</symbol>`))
      if (!match) throw new Error(`Missing tech icon symbol: ${id}`)
      return match[0]
    })
    .join('')
}

const flowSymbols = pickSymbols(['i-figma', 'i-next', 'i-nestjs', 'i-postgres'])
const headerSymbols = pickSymbols(['i-ts', 'i-react', 'i-node'])

function suffix(theme: Theme): string {
  return theme.id === 'dark' ? '-dark' : ''
}

function writeAsset(name: string, theme: Theme, svg: string): void {
  writeFileSync(join(root, 'assets', `${name}${suffix(theme)}.svg`), svg)
}

function headerSvg(theme: Theme): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 920 220" role="img" aria-label="Peter Dinis, full-stack developer">
  <defs>
    <clipPath id="avatar">
      <circle cx="112" cy="110" r="68"/>
    </clipPath>
    <style><![CDATA[
      .name{font-family:${FONT};font-size:42px;font-weight:600;letter-spacing:-0.035em;fill:${theme.text}}
      .role{font-family:${FONT};font-size:20px;letter-spacing:-0.015em;fill:${theme.secondary}}
      .meta{font-family:${FONT};font-size:16px;fill:${theme.tertiary}}
    ]]></style>
    ${headerSymbols}
  </defs>
  <rect width="920" height="220" rx="18" fill="${theme.canvas}"/>
  <rect x="12" y="12" width="896" height="196" rx="14" fill="${theme.surface}"/>
  <circle cx="112" cy="110" r="70" fill="${theme.inset}"/>
  <image href="${avatar}" xlink:href="${avatar}" x="44" y="42" width="136" height="136" clip-path="url(#avatar)" preserveAspectRatio="xMidYMid slice"/>
  <text x="212" y="84" class="name">Peter Dinis</text>
  ${strokeIcon('briefcase', 212, 100, 22, theme.tertiary)}
  <text x="242" y="117" class="role">Medior full-stack developer</text>
  ${strokeIcon('pin', 212, 138, 22, theme.tertiary)}
  <text x="242" y="155" class="meta">Prague</text>
  <use href="#i-ts" xlink:href="#i-ts" x="322" y="138" width="22" height="22" fill="#3178C6"/>
  <text x="352" y="155" class="meta">TypeScript</text>
  <use href="#i-react" xlink:href="#i-react" x="456" y="138" width="22" height="22" fill="#149ECA"/>
  <text x="486" y="155" class="meta">React</text>
  <use href="#i-node" xlink:href="#i-node" x="554" y="138" width="22" height="22" fill="#339933"/>
  <text x="584" y="155" class="meta">Node.js</text>
</svg>`
}

function aboutCard(
  theme: Theme,
  x: number,
  icon: 'pin' | 'briefcase' | 'chat',
  label: string,
  value: string,
  width: number,
): string {
  return `<rect x="${x}" y="140" width="${width}" height="78" rx="12" fill="${theme.inset}"/>
  ${strokeIcon(icon, x + 16, 154, 16, theme.accent)}
  <text x="${x + 38}" y="167" class="label">${label}</text>
  <text x="${x + 16}" y="196" class="value">${value}</text>`
}

function flowChip(
  theme: Theme,
  x: number,
  width: number,
  iconId: string,
  label: string,
  accent = false,
): string {
  return `<rect x="${x}" y="262" width="${width}" height="36" rx="10" fill="${theme.chip}" stroke="${accent ? theme.accent : theme.hairline}"/>
  <use href="#${iconId}" xlink:href="#${iconId}" x="${x + 10}" y="${271}" width="18" height="18" fill="${iconId === 'i-next' ? theme.text : iconFill(iconId)}"/>
  <text x="${x + 34}" y="285" class="chip">${label}</text>`
}

function iconFill(id: string): string {
  if (id === 'i-figma') return '#F24E1E'
  if (id === 'i-nestjs') return '#E0234E'
  if (id === 'i-postgres') return '#4169E1'
  return '#1d1d1f'
}

function aboutSvg(theme: Theme): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 920 344" role="img" aria-label="About Peter Dinis">
  <defs>
    <style><![CDATA[
      .kicker{font-family:${FONT};font-size:13px;font-weight:600;letter-spacing:-0.01em;fill:${theme.accent}}
      .title{font-family:${FONT};font-size:28px;font-weight:600;letter-spacing:-0.03em;fill:${theme.text}}
      .body{font-family:${FONT};font-size:15px;letter-spacing:-0.01em;fill:${theme.secondary}}
      .label{font-family:${FONT};font-size:12px;fill:${theme.tertiary}}
      .value{font-family:${FONT};font-size:16px;letter-spacing:-0.015em;fill:${theme.text}}
      .chip{font-family:${FONT};font-size:13px;fill:${theme.text}}
    ]]></style>
    ${flowSymbols}
  </defs>
  <rect width="920" height="344" rx="18" fill="${theme.canvas}"/>
  <rect x="12" y="12" width="896" height="320" rx="14" fill="${theme.surface}"/>

  <text x="36" y="48" class="kicker">About</text>
  <text x="36" y="86" class="title">I turn unclear requirements into reliable products.</text>
  <text x="36" y="114" class="body">Full-stack work across design systems, React applications, and Node services.</text>

  ${aboutCard(theme, 36, 'pin', 'Location', 'Prague, Czech Republic', 268)}
  ${aboutCard(theme, 316, 'briefcase', 'Currently', 'IBA.CZ  ·  R&amp;D', 268)}
  ${aboutCard(theme, 596, 'chat', 'Languages', 'SK  ·  EN B2  ·  CZ', 288)}

  <text x="36" y="248" class="label">Typical flow</text>
  ${flowChip(theme, 36, 108, 'i-figma', 'Figma')}
  <text x="154" y="285" class="label">→</text>
  ${flowChip(theme, 176, 116, 'i-next', 'Next.js')}
  <text x="302" y="285" class="label">→</text>
  ${flowChip(theme, 324, 116, 'i-nestjs', 'NestJS')}
  <text x="450" y="285" class="label">→</text>
  ${flowChip(theme, 472, 142, 'i-postgres', 'PostgreSQL', true)}
  <text x="628" y="285" class="body">From interface to data.</text>
</svg>`
}

type TechItem = { id: string; name: string; fill: string }

function techCard(theme: Theme, x: number, y: number, item: TechItem): string {
  return `<g>
      <rect x="${x}" y="${y}" width="128" height="52" rx="10" fill="${theme.inset}"/>
      <use href="#${item.id}" xlink:href="#${item.id}" x="${x + 14}" y="${y + 15}" width="22" height="22" fill="${item.fill}"/>
      <text x="${x + 44}" y="${y + 31}" class="name">${item.name}</text>
    </g>`
}

function techSvg(theme: Theme): string {
  const frontend: TechItem[] = [
    { id: 'i-ts', name: 'TypeScript', fill: '#3178C6' },
    { id: 'i-js', name: 'JavaScript', fill: '#C6A700' },
    { id: 'i-react', name: 'React', fill: '#149ECA' },
    { id: 'i-next', name: 'Next.js', fill: theme.text },
    { id: 'i-tailwind', name: 'Tailwind', fill: '#0EA5B7' },
    { id: 'i-sass', name: 'Sass', fill: '#CC6699' },
    { id: 'i-figma', name: 'Figma', fill: '#F24E1E' },
  ]
  const backend: TechItem[] = [
    { id: 'i-node', name: 'Node.js', fill: '#339933' },
    { id: 'i-nestjs', name: 'NestJS', fill: '#E0234E' },
    { id: 'i-express', name: 'Express', fill: theme.text },
    { id: 'i-graphql', name: 'GraphQL', fill: '#E10098' },
    { id: 'i-dotnet', name: '.NET', fill: '#512BD4' },
  ]
  const platform: TechItem[] = [
    { id: 'i-postgres', name: 'PostgreSQL', fill: '#4169E1' },
    { id: 'i-mongo', name: 'MongoDB', fill: '#47A248' },
    { id: 'i-mysql', name: 'MySQL', fill: '#4479A1' },
    { id: 'i-docker', name: 'Docker', fill: '#2496ED' },
    { id: 'i-linux', name: 'Linux', fill: '#C9A227' },
    { id: 'i-jest', name: 'Jest', fill: '#C21325' },
  ]

  const columns: Array<{
    title: string
    x: number
    items: TechItem[]
    icon: 'code' | 'layers' | 'briefcase'
  }> = [
    { title: 'Frontend', x: 36, items: frontend, icon: 'code' },
    { title: 'Backend', x: 328, items: backend, icon: 'layers' },
    { title: 'Platform', x: 620, items: platform, icon: 'briefcase' },
  ]

  const body = columns
    .map((col) => {
      const cards = col.items
        .map((item, index) => {
          const colIndex = index % 2
          const rowIndex = Math.floor(index / 2)
          return techCard(theme, col.x + colIndex * 136, 112 + rowIndex * 64, item)
        })
        .join('\n    ')
      return `${strokeIcon(col.icon, col.x, 74, 16, theme.accent)}
    <text x="${col.x + 22}" y="87" class="col">${col.title}</text>
    ${cards}`
    })
    .join('\n  ')

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 920 392" role="img" aria-label="Technology stack">
  <defs>
    <style><![CDATA[
      .kicker{font-family:${FONT};font-size:13px;font-weight:600;letter-spacing:-0.01em;fill:${theme.accent}}
      .col{font-family:${FONT};font-size:15px;font-weight:600;letter-spacing:-0.015em;fill:${theme.text}}
      .name{font-family:${FONT};font-size:13px;fill:${theme.text}}
    ]]></style>
    ${symbols}
  </defs>
  <rect width="920" height="392" rx="18" fill="${theme.canvas}"/>
  <rect x="12" y="12" width="896" height="368" rx="14" fill="${theme.surface}"/>
  <text x="36" y="48" class="kicker">Stack</text>
  ${body}
</svg>`
}

function contactIntroSvg(theme: Theme): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 108" role="img" aria-label="Contact Peter Dinis">
  <defs>
    <style><![CDATA[
      .kicker{font-family:${FONT};font-size:13px;font-weight:600;letter-spacing:-0.01em;fill:${theme.accent}}
      .title{font-family:${FONT};font-size:28px;font-weight:600;letter-spacing:-0.03em;fill:${theme.text}}
      .body{font-family:${FONT};font-size:15px;fill:${theme.secondary}}
    ]]></style>
  </defs>
  <rect width="920" height="108" rx="18" fill="${theme.canvas}"/>
  <rect x="12" y="12" width="896" height="84" rx="14" fill="${theme.surface}"/>
  <text x="36" y="42" class="kicker">Contact</text>
  <text x="36" y="74" class="title">Get in touch.</text>
  <text x="884" y="74" class="body" text-anchor="end">Pick a channel below.</text>
</svg>`
}

function actionCard(theme: Theme, label: string, value: string, icon: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 96" role="img" aria-label="${label}: ${value}">
  <defs>
    <style><![CDATA[
      .label{font-family:${FONT};font-size:12px;fill:${theme.tertiary}}
      .value{font-family:${FONT};font-size:17px;font-weight:500;letter-spacing:-0.02em;fill:${theme.text}}
      .open{font-family:${FONT};font-size:13px;font-weight:600;letter-spacing:-0.01em;fill:${theme.accent}}
    ]]></style>
  </defs>
  <rect width="448" height="96" rx="16" fill="${theme.surface}"/>
  <rect x="0.5" y="0.5" width="447" height="95" rx="15.5" fill="none" stroke="${theme.hairline}"/>
  <rect x="16" y="20" width="56" height="56" rx="14" fill="${theme.inset}"/>
  ${icon}
  <text x="88" y="41" class="label">${label}</text>
  <text x="88" y="65" class="value">${value}</text>
  <text x="392" y="53" class="open" text-anchor="end">Open</text>
  <path d="M408 42.5 416 48l-8 5.5" fill="none" stroke="${theme.accent}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`
}

function contactPortfolioSvg(theme: Theme): string {
  return actionCard(
    theme,
    'Portfolio',
    'View selected work',
    strokeIcon('globe', 32, 36, 24, theme.accent),
  )
}

function contactEmailSvg(theme: Theme): string {
  return actionCard(
    theme,
    'Email',
    'peterdinis611@gmail.com',
    strokeIcon('mail', 32, 36, 24, theme.accent),
  )
}

function contactGithubSvg(theme: Theme): string {
  return actionCard(theme, 'GitHub', 'peterdinis611', githubIcon(32, 36, 24, theme.accent))
}

function contactLinkedinSvg(theme: Theme): string {
  return actionCard(theme, 'LinkedIn', 'peter-dinis', linkedinIcon(32, 36, 24, theme.accent))
}

for (const theme of [LIGHT, DARK]) {
  writeAsset('header', theme, headerSvg(theme))
  writeAsset('about', theme, aboutSvg(theme))
  writeAsset('tech', theme, techSvg(theme))
  writeAsset('contact', theme, contactIntroSvg(theme))
  writeAsset('contact-portfolio', theme, contactPortfolioSvg(theme))
  writeAsset('contact-github', theme, contactGithubSvg(theme))
  writeAsset('contact-email', theme, contactEmailSvg(theme))
  writeAsset('contact-linkedin', theme, contactLinkedinSvg(theme))
}

console.log('Wrote static profile SVGs for light and dark appearances')
