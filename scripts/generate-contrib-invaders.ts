/**
 * Builds activity-aware profile SVGs from the public GitHub contributions calendar.
 * Writes a quiet contribution calendar and an activity summary in light and dark appearances.
 * Usage: npm run generate -- [username]
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { strokeIcon } from './profile-icons.js'

type ContributionLevel = 0 | 1 | 2 | 3 | 4

type ContributionCell = {
  date: string
  dow: number
  week: number
  level: ContributionLevel
}

type PaceId = 'quiet' | 'steady' | 'focused' | 'busy' | 'peak'

type Theme = {
  id: 'light' | 'dark'
  canvas: string
  surface: string
  text: string
  secondary: string
  tertiary: string
  hairline: string
  accent: string
  empty: string
  levels: [string, string, string, string, string]
}

const username = process.argv[2] || 'peterdinis611'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const contribGraphOut = join(root, 'assets', 'contrib-graph.svg')
const contribGraphDarkOut = join(root, 'assets', 'contrib-graph-dark.svg')
const tuningPanelOut = join(root, 'assets', 'tuning-panel.svg')
const tuningPanelDarkOut = join(root, 'assets', 'tuning-panel-dark.svg')

const FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Helvetica,Arial,sans-serif"
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const LIGHT: Theme = {
  id: 'light',
  canvas: '#f5f5f7',
  surface: '#ffffff',
  text: '#1d1d1f',
  secondary: '#6e6e73',
  tertiary: '#86868b',
  hairline: '#d2d2d7',
  accent: '#0071e3',
  empty: '#e8e8ed',
  levels: ['#e8e8ed', '#b7e4c7', '#74c69d', '#2d6a4f', '#1b4332'],
}

const DARK: Theme = {
  id: 'dark',
  canvas: '#000000',
  surface: '#1c1c1e',
  text: '#f5f5f7',
  secondary: '#98989d',
  tertiary: '#8e8e93',
  hairline: '#38383a',
  accent: '#0a84ff',
  empty: '#2c2c2e',
  levels: ['#2c2c2e', '#0d3b24', '#1b6b3a', '#30d158', '#9ef0b8'],
}

const res = await fetch(`https://github.com/users/${username}/contributions`, {
  headers: { 'User-Agent': 'profile-activity-generator' },
})
if (!res.ok) throw new Error(`Failed to fetch contributions: ${res.status}`)
const html = await res.text()

const totalMatch = html.match(
  /js-contribution-activity-description[\s\S]*?(\d[\d,]*)\s*contributions/i,
)
const totalContributions = totalMatch?.[1] ? Number(totalMatch[1].replace(/,/g, '')) : null

const cells: ContributionCell[] = []
const re =
  /data-date="([^"]+)"[^>]*id="contribution-day-component-(\d+)-(\d+)"[^>]*data-level="(\d+)"/g
for (const match of html.matchAll(re)) {
  const [, date, dow, week, level] = match
  if (!date || !dow || !week || !level) continue
  cells.push({
    date,
    dow: Number(dow),
    week: Number(week),
    level: Number(level) as ContributionLevel,
  })
}
if (cells.length < 50) {
  const re2 =
    /id="contribution-day-component-(\d+)-(\d+)"[^>]*data-date="([^"]+)"[^>]*data-level="(\d+)"/g
  cells.length = 0
  for (const match of html.matchAll(re2)) {
    const [, dow, week, date, level] = match
    if (!date || !dow || !week || !level) continue
    cells.push({
      dow: Number(dow),
      week: Number(week),
      date,
      level: Number(level) as ContributionLevel,
    })
  }
}

const filled = cells.filter((c) => c.level > 0)
if (!filled.length) throw new Error('No filled contribution days found')

const today = new Date()
today.setHours(0, 0, 0, 0)
const daysAgo = (n: number): Date => {
  const d = new Date(today)
  d.setDate(d.getDate() - n)
  return d
}

const recentWindowDays = 28
const recentCutoff = daysAgo(recentWindowDays)
const recentFilled = filled.filter((c) => new Date(`${c.date}T00:00:00`) >= recentCutoff)
const recentIntensity = recentFilled.reduce((sum, c) => sum + c.level, 0)
const intensityScore = filled.reduce((sum, c) => sum + c.level, 0)

const sortedDates = [...new Set(filled.map((c) => c.date))].sort()
let streak = 0
for (let offset = 0; offset < 400; offset += 1) {
  const expected = daysAgo(offset).toISOString().slice(0, 10)
  if (sortedDates.includes(expected)) streak += 1
  else if (offset === 0) continue
  else break
}

const CURRENT_FOCUS: [string, string, string, string] = [
  'Four React/Next.js apps at IBA Group',
  'Certificates, BIM, maps, company portal',
  'Pulse API Client, Boom Scope, SPST Knižnica',
  'Notes on React performance and mentoring',
]

const WEEKDAYS = [
  { label: 'Mon', dow: 1 },
  { label: 'Tue', dow: 2 },
  { label: 'Wed', dow: 3 },
  { label: 'Thu', dow: 4 },
  { label: 'Fri', dow: 5 },
  { label: 'Sat', dow: 6 },
  { label: 'Sun', dow: 0 },
] as const

function getPace(recentDays: number, recentLevelSum: number): { id: PaceId; label: string } {
  if (recentDays === 0) return { id: 'quiet', label: 'Quiet period' }
  if (recentDays <= 6 || recentLevelSum <= 8) return { id: 'steady', label: 'Steady' }
  if (recentDays <= 14 || recentLevelSum <= 24) return { id: 'focused', label: 'Focused' }
  if (recentDays <= 22 || recentLevelSum <= 40) return { id: 'busy', label: 'High activity' }
  return { id: 'peak', label: 'Peak' }
}

function formatDay(date: string): string {
  const value = new Date(`${date}T00:00:00`)
  return `${value.getDate()} ${MONTHS[value.getMonth()]}`
}

function formatMonth(key: string): string {
  const [year, month] = key.split('-')
  return `${MONTHS[Number(month) - 1]} ${year}`
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatCount(value: number): string {
  return value.toLocaleString('en-US')
}

const pace = getPace(recentFilled.length, recentIntensity)
const commitValue = totalContributions ?? intensityScore

const monthScores = new Map<string, number>()
for (const cell of filled) {
  const key = cell.date.slice(0, 7)
  monthScores.set(key, (monthScores.get(key) ?? 0) + cell.level)
}
const strongestMonth = [...monthScores.entries()].sort(
  (a, b) => b[1] - a[1] || b[0].localeCompare(a[0]),
)[0]
if (!strongestMonth) throw new Error('No monthly contribution totals found')
const strongestMonthKey = strongestMonth[0]

const bestDay = [...filled].sort((a, b) => b.level - a.level || b.date.localeCompare(a.date))[0]
if (!bestDay) throw new Error('No best contribution day found')
const bestDayDate = bestDay.date

const weekdayScores = [0, 0, 0, 0, 0, 0, 0]
for (const cell of filled) {
  weekdayScores[cell.dow] = (weekdayScores[cell.dow] ?? 0) + cell.level
}
const weekdayMax = Math.max(...weekdayScores, 1)
const minWeek = Math.min(...cells.map((c) => c.week))
const maxWeek = Math.max(...cells.map((c) => c.week))
const weekCount = maxWeek - minWeek + 1

function monthLabels(): Array<{ week: number; label: string }> {
  const labels: Array<{ week: number; label: string }> = []
  let lastMonth = -1
  for (let week = minWeek; week <= maxWeek; week += 1) {
    const sample =
      cells.find((c) => c.week === week && c.dow === 0) ?? cells.find((c) => c.week === week)
    if (!sample) continue
    const month = new Date(`${sample.date}T00:00:00`).getMonth()
    if (month !== lastMonth) {
      labels.push({ week, label: MONTHS[month] ?? '' })
      lastMonth = month
    }
  }
  return labels.filter((label, index) => {
    const next = labels[index + 1]
    return !next || next.week - label.week >= 3
  })
}

function calendarSvg(theme: Theme): string {
  const W = 920
  const H = 248
  const originX = 56
  const originY = 100
  const cell = 12
  const gap = 3
  const step = cell + gap
  const labels = monthLabels()

  const monthMarks = labels
    .map(({ week, label }) => {
      const x = originX + (week - minWeek) * step
      return `<text x="${x}" y="86" class="month">${label}</text>`
    })
    .join('\n    ')

  const dayMarks = [
    { dow: 1, label: 'Mon' },
    { dow: 3, label: 'Wed' },
    { dow: 5, label: 'Fri' },
  ]
    .map(({ dow, label }) => {
      const y = originY + dow * step + 9
      return `<text x="28" y="${y}" class="dow">${label}</text>`
    })
    .join('\n    ')

  const squares = cells
    .map((c) => {
      const x = originX + (c.week - minWeek) * step
      const y = originY + c.dow * step
      const fill = theme.levels[c.level]
      return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${fill}"/>`
    })
    .join('\n    ')

  const legendX = W - 168
  const legend = theme.levels
    .map((fill, i) => {
      const x = legendX + 36 + i * 16
      return `<rect x="${x}" y="${H - 28}" width="11" height="11" rx="2.5" fill="${fill}"/>`
    })
    .join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${formatCount(commitValue)} GitHub contributions in the last year">
  <defs>
    <style><![CDATA[
      .kicker{font-family:${FONT};font-size:13px;font-weight:600;letter-spacing:-0.01em;fill:${theme.accent}}
      .title{font-family:${FONT};font-size:22px;font-weight:600;letter-spacing:-0.025em;fill:${theme.text}}
      .meta{font-family:${FONT};font-size:13px;fill:${theme.secondary}}
      .month{font-family:${FONT};font-size:11px;fill:${theme.tertiary}}
      .dow{font-family:${FONT};font-size:10px;fill:${theme.tertiary}}
      .legend{font-family:${FONT};font-size:11px;fill:${theme.tertiary}}
    ]]></style>
  </defs>
  <rect width="${W}" height="${H}" rx="18" fill="${theme.canvas}"/>
  <rect x="12" y="12" width="${W - 24}" height="${H - 24}" rx="14" fill="${theme.surface}"/>
  ${strokeIcon('calendar', 28, 26, 16, theme.accent)}
  <text x="50" y="40" class="kicker">Contributions</text>
  <text x="28" y="64" class="title">${formatCount(commitValue)} in the last year</text>
  <text x="${W - 28}" y="40" class="meta" text-anchor="end">${filled.length} active days</text>
  <text x="${W - 28}" y="58" class="meta" text-anchor="end">${recentFilled.length} in the last ${recentWindowDays} days</text>
  ${monthMarks}
  ${dayMarks}
  ${squares}
  <text x="${legendX}" y="${H - 19}" class="legend">Less</text>
  ${legend}
  <text x="${legendX + 120}" y="${H - 19}" class="legend">More</text>
</svg>`
}

function activitySvg(theme: Theme): string {
  const focusItems = CURRENT_FOCUS.map((line, index) => {
    const y = 92 + index * 44
    return `<g>
    <text x="392" y="${y}" class="index">${String(index + 1).padStart(2, '0')}</text>
    <text x="432" y="${y}" class="focus">${escapeXml(line)}</text>
    <line x1="432" y1="${y + 16}" x2="884" y2="${y + 16}" stroke="${theme.hairline}" stroke-width="1"/>
  </g>`
  }).join('\n  ')

  const weekdayBars = WEEKDAYS.map(({ label, dow }, index) => {
    const x = 36 + index * 42
    const score = weekdayScores[dow] ?? 0
    const height = Math.max(6, Math.round((score / weekdayMax) * 52))
    const y = 292 - height
    const radius = height < 16 ? 3 : 5
    return `<rect x="${x}" y="${y}" width="22" height="${height}" rx="${radius}" fill="${score === weekdayMax ? theme.accent : theme.levels[2]}"/>
  <text x="${x + 11}" y="310" class="dow" text-anchor="middle">${label}</text>`
  }).join('\n  ')

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 336" role="img" aria-label="Activity summary: ${pace.label}">
  <defs>
    <style>
      <![CDATA[
        .kicker{font-family:${FONT};font-size:13px;font-weight:600;letter-spacing:-0.01em;fill:${theme.accent}}
        .pace{font-family:${FONT};font-size:28px;font-weight:600;letter-spacing:-0.03em;fill:${theme.text}}
        .label{font-family:${FONT};font-size:12px;fill:${theme.secondary}}
        .mega{font-family:${FONT};font-size:40px;font-weight:600;letter-spacing:-0.04em;fill:${theme.text}}
        .metric{font-family:${FONT};font-size:18px;font-weight:600;letter-spacing:-0.03em;fill:${theme.text}}
        .unit{font-family:${FONT};font-size:12px;fill:${theme.secondary}}
        .dow{font-family:${FONT};font-size:10px;fill:${theme.tertiary}}
        .index{font-family:${FONT};font-size:13px;font-weight:600;fill:${theme.accent}}
        .focus{font-family:${FONT};font-size:15px;letter-spacing:-0.01em;fill:${theme.text}}
      ]]>
    </style>
  </defs>
  <rect width="920" height="336" rx="18" fill="${theme.canvas}"/>
  <rect x="12" y="12" width="896" height="312" rx="14" fill="${theme.surface}"/>

  ${strokeIcon('flame', 36, 34, 16, theme.accent)}
  <text x="58" y="48" class="kicker">Activity</text>
  <text x="36" y="82" class="pace">${escapeXml(pace.label)}</text>

  <text x="36" y="132" class="mega">${formatCount(commitValue)}</text>
  <text x="36" y="152" class="label">Contributions in the last year</text>

  <text x="36" y="182" class="label">Strongest month</text>
  <text x="36" y="202" class="metric">${formatMonth(strongestMonthKey)}</text>
  <text x="188" y="182" class="label">Best day</text>
  <text x="188" y="202" class="metric">${formatDay(bestDayDate)}</text>

  ${strokeIcon('calendar', 36, 218, 14, theme.secondary)}
  <text x="54" y="230" class="label">Weekday rhythm</text>
  ${weekdayBars}

  <line x1="352" y1="36" x2="352" y2="312" stroke="${theme.hairline}" stroke-width="1"/>

  ${strokeIcon('layers', 392, 34, 16, theme.accent)}
  <text x="414" y="48" class="kicker">Current focus</text>
  ${focusItems}

  <text x="392" y="292" class="metric">${recentFilled.length}</text>
  <text x="424" y="292" class="unit">active days, last 28</text>
  ${strokeIcon('check', 548, 278, 16, theme.accent)}
  <text x="570" y="292" class="metric">${streak}</text>
  <text x="598" y="292" class="unit">day streak</text>
</svg>`
}

const graphLight = calendarSvg(LIGHT)
const graphDark = calendarSvg(DARK)
const activityLight = activitySvg(LIGHT)
const activityDark = activitySvg(DARK)

mkdirSync(dirname(contribGraphOut), { recursive: true })
writeFileSync(contribGraphOut, graphLight)
writeFileSync(contribGraphDarkOut, graphDark)
writeFileSync(tuningPanelOut, activityLight)
writeFileSync(tuningPanelDarkOut, activityDark)

console.log(
  `Wrote ${contribGraphOut} (${weekCount} weeks, ${filled.length} active days, ${pace.label})`,
)
console.log(`Also wrote ${contribGraphDarkOut}`)
console.log(
  `Wrote ${tuningPanelOut} (${commitValue} contributions, ${recentFilled.length} recent days, best month ${formatMonth(strongestMonthKey)}, best day ${formatDay(bestDayDate)})`,
)
