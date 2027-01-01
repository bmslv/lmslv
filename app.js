import { api, contestName, integrityScore } from './contests.js'
import ICONS from './icons.js'
import { PAGES } from './pages.js'

const basePath = new URL('./', import.meta.url).pathname
const hashRouting = basePath !== '/'
const currentPath = () => hashRouting ? (location.hash.match(/^#(\/[^?#]*)/)?.[1] ?? '/') : location.pathname
const routeHref = path => hashRouting ? basePath + '#' + path : path

// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`)
const contestTitle = c => `<span data-contest-title="${esc(c.id)}" title="Right-click to rename contest">${esc(contestName(c))}</span>`
const ic = (n, c = 'h-4 w-4') => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide ${c}" aria-hidden="true">${ICONS[n]}</svg>`
const toast = (msg, err) => { const d = document.createElement('div'); if (err) d.className = 'err'; d.textContent = msg; $('#toast').append(d); setTimeout(() => d.remove(), 4000) }
const attempt = f => async (...a) => { try { return await f(...a) } catch (e) { toast(e.message, true) } }
const fmt = (d, o) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', ...o }).format(new Date(d))
const date = d => fmt(d, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }).replace('Sept', 'Sep')
const clock = d => fmt(d, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
const dur = m => [m >= 60 && `${Math.floor(m / 60)}h`, m % 60 && `${m % 60}m`].filter(Boolean).join(' ')
const durLong = m => m % 60 ? dur(m) : `${m / 60} hour${m === 60 ? '' : 's'}`
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`
const left = ms => { const s = Math.max(0, Math.floor(ms / 1000)), p = n => String(n).padStart(2, '0'); return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}` }
const leftShort = ms => { const m = Math.max(0, Math.ceil(ms / 60000)); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m` }
const letter = i => String.fromCharCode(65 + i)

const BTN = 'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98] '
const PRIMARY = BTN + 'bg-primary text-primary-foreground hover:bg-primary/90 ', OUTLINE = BTN + 'border border-input bg-transparent text-foreground hover:bg-accent ', GHOST = BTN + 'text-foreground hover:bg-accent '
const BADGE = 'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors [&_svg]:size-3.5 [&_svg]:shrink-0 '
const CARD = 'rounded-[14px] border border-border bg-card text-card-foreground transition-colors '
const INPUT = 'flex w-full rounded-lg border border-input bg-card px-3 py-2 text-base md:text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 '
const H3 = 'font-display font-semibold tracking-[-0.015em] text-base'
const TAB = 'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 font-medium ring-offset-background transition-all data-[state=active]:bg-card data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-sm '
const LEVEL = { Beginner: 'border-border bg-success/10 text-success ', Intermediate: 'border-border bg-warning/10 text-warning ', Advanced: 'border-border bg-destructive/10 text-destructive ' }
const LANGS = { PYTHON: 'Python' }
const STATUS = { LIVE: ['Live Now', 'border-transparent bg-success/10 text-success '], UPCOMING: ['Upcoming', 'border-transparent bg-primary/10 text-primary '], ENDED: ['Ended', 'border-transparent bg-secondary text-foreground-2 '], ARCHIVED: ['Archived', 'border-border bg-transparent text-foreground '] }
const statusBadge = c => `<div class="${BADGE + STATUS[c.status][1]}">${STATUS[c.status][0]}</div>`
const select = (id, opts, cls, val) => `<span class="selwrap"><select id="${id}" aria-label="${esc(opts[0][1])}" class="sel rounded-lg border border-input bg-card px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${cls}">${opts.map(([v, t]) => `<option value="${v}" ${v === val ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>${ic('chevron-down', 'h-4 w-4 opacity-50')}</span>`

// ---------- demo user ----------
// The name typed on the login page, kept for this browser tab only. The password box is never read.
const clean = t => String(t || '').replace(/[<>&"'`]/g, '').trim().slice(0, 60)
let loginName = ''
const signIn = typed => { loginName = clean(typed) }
const user = () => {
  const raw = loginName || 'Student', isMail = raw.includes('@')
  // "rahul.k@college.edu" becomes "Rahul K"; anything else is used as typed.
  const name = (isMail ? raw.split('@')[0].split(/[._-]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ') : raw) || 'Student'
  return { name, email: isMail ? raw : 'student@example.edu', initials: initials(name) }
}
// Up to three letters typed as one word are taken to be initials already.
const initials = n => { const w = n.split(/\s+/).filter(Boolean); if (w.length === 1 && [...w[0]].length <= 3) return w[0].toUpperCase(); return ([...w[0]][0] + (w.length > 1 ? [...w.at(-1)][0] : '')).toUpperCase() }

// ---------- shell ----------
const NAV = [[null, ['Dashboard', 'home', '/dashboard']],
  ['Academic', ['My courses', 'book-open', '/courses'], ['Join course', 'user-plus', '/join'], ['Assignments', 'file-code', '/assignments'], ['Quizzes', 'clipboard-list', '/quizzes'], ['Join session', 'video', '/sessions/join']],
  ['Competitive', ['Assigned problems', 'puzzle', '/problems'], ['Contests', 'swords', '/contests'], ['My submissions', 'history', '/my-submissions'], ['Leaderboard', 'trophy', '/leaderboard'], ['Skill analytics', 'line-chart', '/analytics'], ['Coding analytics', 'bar-chart3', '/analytics/coding'], ['AI interviews', 'mic', '/interviews']],
  ['Career & placement', ['My PRS', 'bar-chart3', '/my-prs'], ['Competency graph', 'network', '/placement/me/competency'], ['Career Studio', 'compass', '/career-studio'], ['Psychometric profile', 'brain', '/placement/me/psychometric'], ['Aptitude profile', 'gauge', '/placement/me/aptitude'], ['My projects', 'folder-git2', '/my-prs/projects'], ['Company prep', 'building2', '/placement/company-prep'], ['Project Collaboratory', 'puzzle', '/placement/collaboratory']],
  ['Readiness arena', ['Industry readiness', 'bar-chart3', '/placement/me/irs'], ['Verification Lab', 'shield-check', '/placement/me/irs/verification'], ['Coding Arena', 'cpu', '/placement/me/irs/arena'], ['App Arena', 'boxes', '/placement/me/irs/app-arena'], ['Spec Studio', 'file-text', '/placement/me/irs/spec'], ['Design Round', 'network', '/placement/me/irs/design'], ['Security & AI', 'shield-alert', '/placement/me/irs/security']]]
// Clear what earlier versions kept in the browser; nothing is stored there now.
let wide = false
// Longest matching path wins, so /my-prs/projects does not also light up My PRS.
const activePath = () => NAV.flatMap(g => g.slice(1)).map(n => n[2]).concat('/profile').filter(p => (currentPath() + '/').startsWith(p + '/')).sort((a, b) => b.length - a.length)[0]
const navItem = ([label, icon, href]) => {
  const on = href === activePath()
  return `<a href="${href}" ${on ? 'aria-current="page"' : ''} aria-label="${esc(label)}" title="${esc(label)}" class="relative flex min-h-[40px] items-center gap-3 rounded-lg py-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? 'bg-accent text-primary font-semibold' : 'font-medium text-foreground-2 hover:bg-accent hover:text-foreground'} ${wide ? 'px-3' : 'justify-center px-2'}" style="${on && wide ? 'color:hsl(var(--foreground));box-shadow:inset 2px 0 0 hsl(var(--primary))' : ''}">${ic(icon, `h-[18px] w-[18px] flex-shrink-0 ${on ? 'text-primary' : ''}`)}${wide ? `<span class="flex-1 truncate">${esc(label)}</span>` : ''}</a>`
}
const sidebar = () => `<aside class="relative hidden md:flex flex-col border-r bg-card transition-all duration-300 ${wide ? 'w-64' : 'w-16'}" aria-label="Sidebar navigation">
<div class="flex h-16 items-center justify-center border-b px-4"><a class="flex items-center gap-2" href="/dashboard" aria-label="BMSCE LMS home"><span class="flex flex-shrink-0 items-center justify-center rounded-[9px] bg-primary text-primary-foreground shadow-sm h-[34px] w-[34px]">${ic('code2', 'h-[18px] w-[18px]')}</span>${wide ? '<span class="text-lg font-bold tracking-tight">BMSCE LMS</span>' : ''}</a></div>
<nav class="scrollbar-thin flex-1 overflow-y-auto p-2" aria-label="Main navigation"><div class="flex flex-col gap-1">${wide
  ? NAV.map(([g, ...items]) => (g ? `<div class="flex min-h-[36px] w-full items-center justify-between gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground"><span>${esc(g)}</span>${ic('chevron-up', 'h-3.5 w-3.5 opacity-60')}</div>` : '') + items.map(navItem).join('')).join('')
  : [...NAV[0].slice(1), ...NAV[1].slice(1), ...NAV[2].slice(1, 3)].map(navItem).join('') + `<div class="my-1 mx-2 border-t border-border/50"></div><button data-side aria-label="Show more navigation items" class="relative flex min-h-[40px] items-center justify-center rounded-lg px-2 py-2 text-foreground-2 hover:bg-accent">${ic('more-horizontal', 'h-5 w-5')}</button>`}</div></nav>
<div class="border-t p-2">${navItem(['My profile', 'circle-user', '/profile'])}</div>
<button data-side style="right:-16px" aria-label="${wide ? 'Collapse' : 'Expand'} sidebar" class="absolute top-20 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-input bg-card">${ic(wide ? 'chevron-left' : 'chevron-right', 'h-4 w-4')}</button></aside>`
const PILL = 'hidden items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[13px] font-semibold md:flex'
const header = () => `<header class="flex h-[52px] items-center justify-between gap-2 border-b border-border bg-card/95 px-3 backdrop-blur-md md:h-[60px] md:px-6">
<button type="button" data-off class="relative flex h-10 w-48 items-center rounded-[10px] border border-input bg-card px-3 text-sm text-muted-foreground hover:bg-accent md:w-72 lg:w-[340px]">${ic('search', 'mr-2.5 h-4 w-4 shrink-0')}<span class="truncate">Search courses, problems, pages</span><kbd class="absolute right-2 hidden rounded border bg-muted px-1.5 py-0.5 text-xs font-medium lg:block">Ctrl K</kbd></button>
<div class="flex items-center gap-2"><div class="${PILL}">${ic('flame', 'h-3.5 w-3.5 text-warning')}0-day streak</div><div class="${PILL}">${ic('star', 'h-3.5 w-3.5 text-warning')}8,895 XP</div>
<button data-theme class="${GHOST}h-10 w-10 p-0" aria-label="Toggle theme">${ic(document.documentElement.classList.contains('dark') ? 'moon' : 'sun')}</button>
<button data-off class="${GHOST}relative h-10 w-10 p-0" aria-label="2 unread notifications">${ic('bell')}<span class="absolute flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-primary-foreground" style="right:2px;top:2px;font-size:11px">2</span></button>
<details id="me" class="relative"><summary aria-label="Account menu" class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-secondary text-[13px] font-semibold" style="list-style:none">${user().initials}</summary><div class="absolute right-0 z-50 rounded-lg border bg-popover p-1 text-sm shadow-md" style="top:44px;width:220px;overflow-wrap:anywhere"><div class="border-b p-3"><b>${user().name}</b><p class="text-xs text-muted-foreground">${user().email}</p></div><a href="/profile" class="flex items-center gap-2 rounded-md px-3 py-2 hover:bg-accent">${ic('user')}Profile &amp; settings</a><button data-off class="flex w-full items-center gap-2 rounded-md px-3 py-2 hover:bg-accent">${ic('keyboard')}Keyboard shortcuts</button><a href="/login" class="flex items-center gap-2 rounded-md px-3 py-2 text-destructive hover:bg-accent">${ic('log-out')}Log out</a></div></details></div></header>`
const shell = main => {
  $('#app').innerHTML = `<div class="flex h-screen bg-background">${sidebar()}<div class="flex min-w-0 flex-1 flex-col overflow-hidden">${header()}<main class="relative scrollbar-thin flex-1 overflow-y-auto overflow-x-clip min-w-0 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">${main}</main></div></div>`
  $('aside [aria-current]')?.scrollIntoView({ block: 'nearest' })
}

// ---------- contests list ----------
async function listPage() {
  document.title = 'Contests | BMSCE LMS'
  const all = await api(''), f = { tab: 'ALL', q: '', status: '', type: '', access: '', mine: '', sort: '' }
  const FS = 'h-8 min-w-[120px] text-xs', TABS = [['ALL', 'All'], ['LIVE', 'Live now'], ['UPCOMING', 'Upcoming'], ['PAST', 'Past']]
  shell(`<div class="space-y-5 sm:space-y-6"><div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h1 class="font-display text-xl font-semibold tracking-tight sm:text-2xl lg:text-3xl">Contests</h1><p class="mt-0.5 text-xs text-muted-foreground sm:text-sm">Compete in timed coding contests with live leaderboards</p></div></div>
<div id="tabs" class="scrollbar-hide inline-flex max-w-full overflow-x-auto rounded-lg border border-border/80 bg-muted/40 p-1"></div>
<div class="space-y-3"><div class="flex flex-col gap-3 sm:flex-row sm:items-center"><div class="relative w-full flex-1 sm:max-w-md">${ic('search', 'absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground')}<input id="q" aria-label="Search contests" class="${INPUT}pl-9 pr-9 h-9" placeholder="Search contests..."></div>
<div class="flex w-full flex-wrap items-center gap-2 sm:ml-auto sm:w-auto sm:flex-nowrap"><span id="count" class="text-sm text-muted-foreground whitespace-nowrap"></span>${select('sort', [['', 'Sort by'], ['new', 'Newest first'], ['old', 'Oldest first'], ['name', 'Name']], 'h-9 text-sm sm:w-[160px]')}</div></div>
<div class="flex flex-wrap items-center gap-2">${ic('sliders-horizontal', 'h-4 w-4 text-muted-foreground shrink-0')}${select('status', [['', 'Status'], ...Object.entries(STATUS).map(([k, v]) => [k, v[0]])], FS)}${select('type', [['', 'Type'], ['c', 'Competitive']], FS)}${select('access', [['', 'Access'], ['course', 'Course'], ['code', 'Code']], FS)}${select('mine', [['', 'My Contests'], ['y', 'Registered'], ['n', 'Not registered']], FS)}</div></div>
<div id="grid" class="grid gap-4 md:grid-cols-2 lg:grid-cols-3"></div></div>`)
  const draw = () => {
    $('#tabs').innerHTML = TABS.map(([k, t]) => `<button data-tab="${k}" class="${(k === f.tab ? PRIMARY : GHOST)}px-3 h-8 shrink-0 text-xs sm:text-sm">${t}</button>`).join('')
    const rows = all.filter(c => (f.tab === 'ALL' || c.status === f.tab || (f.tab === 'PAST' && ['ENDED', 'ARCHIVED'].includes(c.status))) && contestName(c).toLowerCase().includes(f.q.toLowerCase())
      && (!f.status || c.status === f.status) && (f.access !== 'code' || c.code) && (!f.mine || c.registered === (f.mine === 'y')))
    const t = c => +new Date(c.startTime)
    rows.sort(f.sort === 'name' ? (a, b) => contestName(a).localeCompare(contestName(b)) : f.sort === 'old' ? (a, b) => t(a) - t(b) : (a, b) => t(b) - t(a))
    $('#count').textContent = plural(rows.length, 'result')
    $('#grid').innerHTML = rows.map(c => `<div class="${CARD}flex flex-col hover:border-primary/35 hover:shadow-md"><div class="flex flex-col space-y-1.5 p-6 pb-3"><div class="flex items-start justify-between gap-2"><div class="min-w-0 flex-1"><h3 class="font-display tracking-[-0.015em] text-base font-semibold leading-snug line-clamp-2">${contestTitle(c)}</h3><p class="text-muted-foreground mt-0.5 truncate text-xs">Competitive · ICPC · ${esc(c.category)}</p></div>${statusBadge(c)}</div></div>
<div class="p-6 pt-0 flex-1 flex flex-col"><p class="text-xs leading-relaxed text-muted-foreground mb-3 line-clamp-2">${esc(c.description)}</p><div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mb-3 tabular-nums"><div class="flex items-center gap-1">${ic('users', 'h-3.5 w-3.5')}${c.participants}</div><div class="flex items-center gap-1">${ic('trophy', 'h-3.5 w-3.5')}${plural(c.problemCount, 'problem')}</div><div class="flex items-center gap-1">${ic('clock', 'h-3.5 w-3.5')}${dur(c.duration)}</div></div>
<div class="flex flex-wrap items-center gap-1.5 mb-3"><div class="${BADGE}border-border bg-transparent text-foreground">${ic('lock', 'h-3 w-3 mr-1')}Course</div>${c.code ? `<div class="${BADGE}border-border bg-transparent text-foreground">${ic('lock', 'h-3 w-3 mr-1')}Code</div>` : ''}${proctored(c) ? `<div class="${BADGE}border-transparent bg-warning/10 text-warning">${ic('shield', 'h-3 w-3 mr-1')}Proctored</div>` : ''}</div>
<div class="text-xs text-muted-foreground mb-2 flex items-center gap-1.5 tabular-nums">${ic('calendar', 'h-3.5 w-3.5 shrink-0')}${date(c.startTime)}</div><div class="mt-auto pt-2"><a href="/contests/${esc(c.id)}" class="${OUTLINE}px-3 h-9 w-full">View Details</a></div></div></div>`).join('') || '<p class="text-sm text-muted-foreground">No contests found.</p>'
  }
  $('#tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { f.tab = b.dataset.tab; draw() } }
  $('#q').oninput = e => { f.q = e.target.value; draw() }
  for (const k of ['sort', 'status', 'type', 'access', 'mine']) $('#' + k).onchange = e => { f[k] = e.target.value; draw() }
  draw()
}
const proctored = c => Object.values(c.proctoring).some(Boolean)

// ---------- contest detail ----------
const EV = { STARTED: ['Proctoring started', '—'], TAB_SWITCH: ['Tab switch', 'Switched to another tab or window'], FOCUS_LOST: ['Window blur', 'Contest window lost focus'], COPY_PASTE: ['Paste blocked', 'Tried to paste from outside the editor'], FULLSCREEN_EXIT: ['Exited fullscreen', 'Left fullscreen mode'], RIGHT_CLICK: ['Right click', '—'], BLOCKED_SHORTCUT: ['Blocked shortcut', '—'] }
const scoreColor = v => `hsl(var(--${v >= 80 ? 'success' : v >= 50 ? 'warning' : 'destructive'}))`
function integrity(c) {
  const { events, score, simulated, manual } = c.report ?? { ...c, score: integrityScore(c) }
  const n = t => events.filter(e => e.type === t).length
  const tiles = [['Tab switches', n('TAB_SWITCH'), 'Repeated tab switches'], ['Window blurs', n('FOCUS_LOST'), 'Repeated window blurs'], ['Paste attempts', n('COPY_PASTE'), 'Repeated paste attempts'], ['Fullscreen exits', n('FULLSCREEN_EXIT'), 'Repeated fullscreen exits']]
  const color = score >= 80 ? 'text-success' : score >= 50 ? 'text-warning' : 'text-destructive'
  return `<div class="${CARD}"><div class="flex flex-col space-y-1.5 p-6 pb-3"><div class="flex items-start justify-between gap-3"><div class="min-w-0 flex-1"><h3 class="${H3} flex items-center gap-2">${ic(score >= 80 ? 'shield-check' : 'shield', `h-5 w-5 ${color}`)} My proctoring integrity</h3><p class="text-sm text-muted-foreground mt-1">${simulated ? 'Sample activity generated when this contest was marked complete.' : 'Activity recorded during your contest session.'}${manual ? ' Score set by hand for this demo.' : ''}</p></div><div class="shrink-0 text-2xl font-bold font-mono tabular-nums whitespace-nowrap ${color}">${score}%</div></div></div>
<div class="p-6 pt-0 space-y-4">${tiles.some(t => t[1] >= 3) ? `<div class="flex flex-wrap gap-2">${tiles.filter(t => t[1] >= 3).map(t => `<span class="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning/10 text-warning">${t[2]}</span>`).join('')}</div>` : '<p class="text-xs text-muted-foreground">No integrity flags recorded.</p>'}<div class="grid grid-cols-2 gap-2 text-sm">${tiles.map(t => `<div class="rounded-lg border p-2 text-center"><div class="text-lg font-bold font-mono ${t[1] ? 'text-warning' : ''}">${t[1]}</div><div class="text-xs text-muted-foreground">${t[0]}</div></div>`).join('')}</div>
<details><summary class="${GHOST}h-9 gap-1.5 px-2 cursor-pointer">${ic('chevron-down')}Detailed activity<span class="${BADGE}border-border ml-1">${events.length}</span></summary><div class="mt-2 space-y-2 max-h-[420px] overflow-y-auto">${[...events].reverse().map(e => `<div class="rounded-lg border p-2.5"><div class="flex items-center gap-2 flex-wrap"><span class="inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${['STARTED', 'RIGHT_CLICK', 'BLOCKED_SHORTCUT'].includes(e.type) ? 'bg-muted text-foreground-2' : 'bg-warning/10 text-warning'}">${EV[e.type][0]}</span><span class="text-xs font-mono text-muted-foreground">${clock(e.at)}</span></div><p class="text-xs text-muted-foreground mt-1 break-words">${EV[e.type][1]}</p></div>`).join('')}</div></details></div></div>`
}
async function detailPage(id) {
  let c = await api('/' + encodeURIComponent(id)), tab = 'overview', changing = false
  const skew = c.now - Date.now()
  document.title = contestName(c) + ' | BMSCE LMS'
  const row = (icon, k, v) => `<div class="flex items-center justify-between gap-3"><span class="text-muted-foreground flex items-center gap-2">${icon ? ic(icon) : ''}${k}</span><span class="font-medium">${v}</span></div>`
  const card = (title, body, sub = '') => `<div class="${CARD}"><div class="flex flex-col space-y-1.5 p-6"><h3 class="${H3}">${title}</h3>${sub}</div><div class="p-6 pt-0 ${title === 'Description' ? '' : 'space-y-3 text-sm'}">${body}</div></div>`
  const draw = () => {
    const live = c.status === 'LIVE', soon = c.status === 'UPCOMING', p = c.proctoring
    const canComplete = c.registered && !c.finished && (live || c.status === 'ENDED')
    const canMarkIncomplete = c.registered && c.finished
    const statusMenu = canComplete || canMarkIncomplete
      ? `<div id="status-menu" popover class="fixed m-0 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"><button type="button" class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent">${ic(canComplete ? 'flag' : 'rotate-ccw')}${canComplete ? 'Mark as complete' : 'Mark as incomplete'}</button></div>`
      : ''
    const enter = cls => live && c.registered && !c.finished ? `<button data-enter class="${PRIMARY}h-10 px-4 py-2 ${cls}">${ic('play')}Enter Arena</button>` : ''
    const score = c.problems.reduce((s, q) => s + Math.max(0, ...c.submissions.filter(x => x.problemId === q.id).map(x => x.score)), 0)
    const rules = [p.noPaste && 'No Copy/Paste', p.noTabSwitch && 'No Tab Switch', p.fullscreen && 'Fullscreen Required'].filter(Boolean)
    const panels = {
      overview: card('Description', `<p class="whitespace-pre-wrap">${esc(c.description || c.title)}</p>`) + card('Rules &amp; Settings', `<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">${[['clock', 'Duration: ' + durLong(c.duration)], ['trophy', 'Scoring: ICPC'], ['code2', `Max Submissions: ${c.submissionLimit}/problem`], ...(c.quiz ? [['clipboard-list', `Stage 1: ${c.quiz.questions.length} quiz questions, ${c.quiz.minutes} min`], ['code2', `Stage 2: ${c.problemCount} coding problems`]] : []), ['users', `Capacity: ${c.participants} (unlimited)`]].map(([i, t]) => `<div class="flex items-center gap-2">${ic(i, 'h-4 w-4 text-muted-foreground')}<span>${t}</span></div>`).join('')}</div>${rules.length ? `<div class="mt-3 p-3 rounded-md bg-warning/10 border border-warning/30"><div class="flex items-center gap-2 font-medium text-warning">${ic('shield')}Proctored Contest (BASIC)</div><div class="flex flex-wrap gap-2 mt-2">${rules.map(r => `<div class="${BADGE}border-border bg-transparent text-foreground">${r}</div>`).join('')}</div></div>` : ''}<div><span class="text-muted-foreground">Allowed languages: </span>${c.languages.join(', ')}</div>`),
      problems: `<div class="${CARD}overflow-hidden"><div class="p-0 divide-y divide-border/60">${c.problems.map((q, i) => `<div class="flex items-center gap-3 px-4 py-3.5"><div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border/80 bg-muted/40 text-xs font-semibold">${letter(i)}</div><div class="min-w-0 flex-1"><p class="truncate text-sm font-medium">${esc(q.title)}</p><p class="mt-0.5 truncate text-xs text-muted-foreground">ALGORITHMIC · ${q.points} pts</p></div><div class="${BADGE + LEVEL[q.difficulty]}">${q.difficulty}</div></div>`).join('') || `<p class="p-6 text-sm text-muted-foreground">${soon ? 'Problems appear when the contest starts.' : 'Problems for this contest are not included in this demo.'}</p>`}</div></div>`,
      quiz: c.quiz && `<div class="${CARD}p-6 space-y-5">${!c.quiz.done ? `<p class="text-sm text-muted-foreground">Answers and explanations appear here after you submit the quiz.</p>` : `<p class="font-semibold">Quiz score: ${c.quiz.score}/${c.quiz.questions.length}</p>` + c.quiz.questions.map((x, i) => { const a = c.quiz.answers[x.id], ok = a === x.answer; return `<div class="border-t pt-4 text-sm space-y-1"><p class="font-medium flex gap-2">${ic(ok ? 'check-circle' : 'x-circle', `h-4 w-4 shrink-0 ${ok ? 'text-success' : 'text-destructive'}`)}${i + 1}. ${esc(x.text)}</p>${x.code ? `<pre class="rounded-lg border bg-muted/60 p-2.5 font-mono text-xs">${esc(x.code)}</pre>` : ''}${x.ask ? `<p class="font-medium">${esc(x.ask)}</p>` : ''}<p class="text-muted-foreground">Your answer: ${a == null ? 'not answered' : esc(x.options[a])}${ok ? '' : ` · Correct: <span class="text-success">${esc(x.options[x.answer])}</span>`}</p><p class="text-xs text-muted-foreground">${esc(x.explain)}</p></div>` }).join('')}</div>`,
      announcements: `<div class="${CARD}p-6 text-sm text-muted-foreground">No announcements yet.</div>`,
    }
    const statusBox = c.registered
      ? `<div id="mystatus" class="p-4 rounded-lg border text-center" style="background:hsl(164 65% 22% / .55);border-color:hsl(var(--success) / .6)"><p class="font-semibold text-success text-lg">Registered</p>${c.mock ? (c.finished ? '<p class="text-sm text-foreground mt-1">Rank #168 · Score: 200</p>' : '') : c.submissions.length ? `<p class="text-sm text-foreground mt-1">Score: ${score}</p>` : ''}${c.finished ? `<p class="text-sm text-foreground mt-2 flex items-center justify-center gap-1.5">${ic('check-circle', 'h-4 w-4 text-success')}You finished this contest — the arena is locked.</p>` : ''}</div>${enter('w-full')}`
      : live || soon ? `<button data-register class="${PRIMARY}h-10 px-4 py-2 w-full">${ic('user-plus')}Register</button>` : '<p class="text-muted-foreground">You did not take part in this contest.</p>'
    shell(`<div class="space-y-5 sm:space-y-6"><div class="space-y-2.5"><div><a href="/contests" class="${BTN}hover:bg-accent -ml-2.5 h-8 px-2.5 text-muted-foreground hover:text-foreground">${ic('arrow-left', 'h-4 w-4 mr-1.5')}Back to contests</a></div><div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div class="min-w-0 flex-1 space-y-1"><div class="flex flex-wrap items-center gap-2"><h1 class="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl lg:text-3xl">${contestTitle(c)}</h1>${statusBadge(c)}</div><p class="text-xs text-muted-foreground sm:text-sm">COMPETITIVE · ICPC scoring · ${esc(c.category)}</p></div><div class="flex shrink-0 items-center gap-2">${enter('')}<a href="/contests/${c.id}/leaderboard" class="${OUTLINE}h-10 px-3">${ic('bar-chart3')}Leaderboard</a></div></div></div>
${live || soon ? `<div class="${CARD}${live ? 'border-success/30 bg-success/10' : ''}"><div class="flex items-center justify-between px-6 py-4"><div class="flex items-center gap-3">${live ? '<div class="h-3 w-3 rounded-full bg-success animate-pulse"></div>' : ic('clock')}<span class="font-semibold ${live ? 'text-success' : ''}">${live ? 'Contest is LIVE' : 'Contest has not started'}</span></div><div class="flex items-center gap-2 text-sm font-medium">${ic('timer')}<span id="remaining" class="whitespace-nowrap"></span></div></div></div>` : ''}
<div class="grid gap-6 lg:grid-cols-3"><div class="min-w-0 lg:col-span-2 space-y-6"><div><div role="tablist" class="max-w-full items-center rounded-lg bg-muted text-foreground-2 flex h-auto w-full justify-start overflow-x-auto p-1 sm:inline-flex sm:w-auto">${[['overview', 'Overview'], ['problems', `Problems (${c.problemCount})`], ...(c.quiz ? [['quiz', `Quiz (${c.quiz.questions.length})`]] : []), ['announcements', 'Announcements (0)']].map(([k, t]) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}" data-state="${k === tab ? 'active' : 'inactive'}" class="${TAB}shrink-0 text-xs sm:text-sm">${t}</button>`).join('')}</div><div role="tabpanel" class="space-y-4 mt-4">${panels[tab]}</div></div></div>
<div class="space-y-4"><div id="status-card">${card('Your Status', statusBox)}${statusMenu}</div>${c.report || c.events.length ? integrity(c) : ''}${card('Details', row('calendar', 'Starts', date(c.startTime)) + row('calendar', 'Ends', date(c.endTime)) + '<div class="border-t pt-3 mt-1"></div>' + row('clock', 'Duration', durLong(c.duration)) + row('trophy', 'Problems', c.problemCount) + row('users', 'Participants', c.participants) + row('', 'Access', `<span class="${BADGE}border-border">${ic('lock', 'h-3 w-3 mr-1')}COURSE ONLY</span>`) + row('', 'Proctoring', `<span class="${BADGE}border-border">${ic('shield', 'h-3 w-3 mr-1')}${rules.length ? 'BASIC' : 'NONE'}</span>`) + row('', 'Organizer', esc(c.organizer)), '<p class="text-xs text-muted-foreground">All times in IST</p>')}${card('Quick Links', [['Editorials', 'book-open'], ['Certificates', 'award'], ['Virtual Participation', 'refresh-cw'], ['Spaced Repetition', 'brain'], ['All Submissions', 'file-text', `/contests/${c.id}/submissions`]].map(([t, i, u]) => `<a href="${u || '#'}" ${u ? '' : 'data-demo'} class="${OUTLINE}h-10 px-4 w-full" style="justify-content:flex-start">${ic(i)}${t}</a>`).join(''))}</div></div></div>`)
    $$('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; draw() })
    $$('[data-enter]').forEach(b => b.onclick = async () => {
      let screenRequest = null
      if (proctored(c)) {
        if (!navigator.mediaDevices?.getDisplayMedia) { toast('Screen sharing is not supported by this browser. Use a supported version of Chrome.', true); return }
        screenRequest = navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'monitor' }, monitorTypeSurfaces: 'include', audio: false })
      }
      if (screenRequest) {
        try {
          const stream = await screenRequest, track = stream.getVideoTracks()[0]
          if (track?.getSettings().displaySurface === 'monitor') screenStream = stream
          else stream.getTracks().forEach(t => t.stop())
        } catch {}
      }
      go(`/contests/${c.id}/arena`)
    })
    const menu = $('#status-menu')
    if (menu) {
      const status = $('#status-card'), action = $('button', menu)
      status.title = 'Right-click for contest actions'
      status.oncontextmenu = e => {
        e.preventDefault()
        menu.showPopover()
        const box = status.getBoundingClientRect()
        menu.style.left = Math.max(0, Math.min(e.clientX || box.left, innerWidth - menu.offsetWidth)) + 'px'
        menu.style.top = Math.max(0, Math.min(e.clientY || box.top, innerHeight - menu.offsetHeight)) + 'px'
        action.focus()
      }
      action.onclick = attempt(async () => {
        menu.hidePopover()
        c = await api(`/${c.id}/${canComplete ? 'complete' : 'incomplete'}`, {})
        draw()
      })
    }
    const reg = $('[data-register]'); if (reg) reg.onclick = attempt(async () => { c = await api(`/${c.id}/register`, {}); toast('You are registered'); draw() })
    tick()
  }
  const tick = attempt(async () => {
    const el = $('#remaining'); if (!el || changing) return
    const ms = +new Date(c.status === 'LIVE' ? c.endTime : c.startTime) - Date.now() - skew
    el.textContent = c.status === 'LIVE' ? `${leftShort(ms)} remaining` : `Starts in ${left(ms)}`
    if (ms <= 0) { changing = true; try { c = await api('/' + c.id) } finally { changing = false } draw() }
  })
  draw()
  const t = setInterval(tick, 1000); cleanup = () => clearInterval(t)
}

// ---------- create contest ----------
function createPage() {
  document.title = 'Create Contest | BMSCE LMS'
  const now = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16)
  const field = (label, html, cls = '') => `<label class="block space-y-1.5 ${cls}"><span class="text-sm font-medium">${label}</span>${html}</label>`
  const inp = (n, a = '') => `<input name="${n}" class="${INPUT}h-10" ${a}>`, area = (n, rows, a = '') => `<textarea name="${n}" rows="${rows}" class="${INPUT}" ${a}></textarea>`
  const check = (n, v, t) => `<label class="flex items-center gap-2 text-sm"><input type="checkbox" name="${n}" value="${v}" checked class="h-4 w-4" style="accent-color:hsl(var(--primary))">${t}</label>`
  const box = (title, body) => `<div class="${CARD}"><div class="p-6"><h3 class="${H3}">${title}</h3></div><div class="p-6 pt-0 space-y-4">${body}</div></div>`
  shell(`<form id="f" class="mx-auto max-w-4xl space-y-5"><div><a href="/contests" class="${BTN}hover:bg-accent -ml-2.5 h-8 px-2.5 text-muted-foreground hover:text-foreground">${ic('arrow-left', 'h-4 w-4 mr-1.5')}Back to contests</a><h1 class="mt-2 font-display text-xl font-semibold tracking-tight sm:text-2xl lg:text-3xl">Create Contest</h1></div>
${box('Contest details', field('Title', inp('title', 'required minlength="3" maxlength="200"')) + field('Description', area('description', 2)) + `<div class="grid gap-4 sm:grid-cols-3">${field('Starts', inp('startTime', `type="datetime-local" required value="${now}"`))}${field('Duration (minutes)', inp('duration', 'type="number" min="5" max="1440" value="120" required'))}${field('Max submissions / problem', inp('submissionLimit', 'type="number" min="1" max="1000" value="5" required'))}</div>`)}
${box('Rules', `<div><p class="text-sm font-medium mb-2">Allowed languages</p><div class="flex flex-wrap gap-4">${Object.entries(LANGS).map(([k, v]) => check('languages', k, v)).join('')}</div></div><div><p class="text-sm font-medium mb-2">Proctoring</p><div class="flex flex-wrap gap-4">${check('proctoring', 'noPaste', 'No Copy/Paste')}${check('proctoring', 'noTabSwitch', 'No Tab Switch')}${check('proctoring', 'fullscreen', 'Fullscreen Required')}</div></div>`)}
<div id="problems" class="space-y-5"></div><div class="flex justify-between gap-3"><button type="button" id="addP" class="${OUTLINE}h-10 px-4">${ic('plus')}Add problem</button><button class="${PRIMARY}h-10 px-4">Create Contest</button></div></form>`)
  const relabel = () => $$('.problem').forEach((p, i) => { $('.pl', p).textContent = `Problem ${letter(i)}` })
  const addTest = (p, sample) => {
    const d = document.createElement('div'); d.className = 'test rounded-lg border p-3 space-y-2'
    d.innerHTML = `<div class="grid gap-3 sm:grid-cols-2">${field('Input', area('input', 3, 'style="font-family:var(--font-mono)"'))}${field('Expected output', area('output', 3, 'required style="font-family:var(--font-mono)"'))}</div><div class="flex items-center justify-between"><label class="flex items-center gap-2 text-sm"><input type="checkbox" name="sample" ${sample ? 'checked' : ''} class="h-4 w-4" style="accent-color:hsl(var(--primary))">Show to students as a sample</label><button type="button" class="${GHOST}h-8 px-2" aria-label="Remove test case">${ic('trash-2')}</button></div>`
    $('button', d).onclick = () => d.remove(); $('.tests', p).append(d)
  }
  const addProblem = () => {
    const p = document.createElement('div'); p.className = `problem ${CARD}`
    p.innerHTML = `<div class="flex items-center justify-between p-6"><h3 class="${H3} pl"></h3><button type="button" class="rm ${GHOST}h-8 px-2" aria-label="Remove problem">${ic('trash-2')}</button></div><div class="p-6 pt-0 space-y-4"><div class="grid gap-4 sm:grid-cols-3">${field('Title', inp('title', 'required'))}${field('Difficulty', `<select name="difficulty" class="${INPUT}h-10">${Object.keys(LEVEL).map(l => `<option>${l}</option>`).join('')}</select>`)}${field('Points', inp('points', 'type="number" min="1" max="1000" value="100" required'))}</div>${field('Problem statement', area('statement', 5, 'required'))}<div class="grid gap-4 sm:grid-cols-3">${field('Input format', area('inputFormat', 2))}${field('Output format', area('outputFormat', 2))}${field('Constraints', area('constraints', 2))}</div><div class="space-y-3"><p class="text-sm font-medium">Test cases</p><div class="tests space-y-3"></div><button type="button" class="addT ${OUTLINE}h-8 px-3 text-xs">${ic('plus')}Add test case</button></div></div>`
    $('.rm', p).onclick = () => { p.remove(); relabel() }; $('.addT', p).onclick = () => addTest(p, false)
    $('#problems').append(p); addTest(p, true); relabel()
  }
  $('#addP').onclick = addProblem; addProblem()
  const val = (r, n) => $(`[name="${n}"]`, r).value, checked = n => $$(`#f [name="${n}"]:checked`).map(x => x.value)
  $('#f').onsubmit = attempt(async e => {
    e.preventDefault()
    const f = e.target, btn = e.submitter; if (btn) btn.disabled = true
    try {
      const c = await api('', {
        title: val(f, 'title'), description: val(f, 'description'), startTime: new Date(val(f, 'startTime')).toISOString(), duration: +val(f, 'duration'), submissionLimit: +val(f, 'submissionLimit'),
        languages: checked('languages'), proctoring: Object.fromEntries(checked('proctoring').map(k => [k, true])),
        problems: $$('.problem').map(p => ({ ...Object.fromEntries(['title', 'difficulty', 'statement', 'inputFormat', 'outputFormat', 'constraints'].map(k => [k, val(p, k)])), points: +val(p, 'points'), tests: $$('.test', p).map(t => ({ input: val(t, 'input'), output: val(t, 'output'), sample: $('[name=sample]', t).checked })) })),
      })
      toast('Contest created'); go('/contests/' + c.id)
    } finally { if (btn) btn.disabled = false }
  })
}

// ---------- arena ----------
const STARTER = {
  PYTHON: 'import sys\n\n\ndef main():\n    data = sys.stdin.read().split()\n\n    # TODO: write your solution here\n\n\nmain()\n',
}
const MONACO = { PYTHON: 'python' }
let monacoP, screenStream = null, screenPromptOpen = false
const loadMonaco = () => monacoP ||= new Promise((ok, no) => { require.config({ paths: { vs: new URL('./monaco/vs', import.meta.url).pathname } }); require(['vs/editor/editor.main'], () => ok(window.monaco), no) })

async function arenaPage(id) {
  let [c, monaco] = await Promise.all([api('/' + encodeURIComponent(id)), loadMonaco()])
  if (c.mock) c = await api(`/${c.id}/restart`, {}) // every entry is a fresh attempt
  if (c.status !== 'LIVE' || !c.registered || c.finished) { toast(c.finished ? 'You finished this contest — the arena is locked.' : 'The arena is not open for you yet', true); return go('/contests/' + c.id) }
  if (c.quiz && !c.quiz.done) c = await api(`/${c.id}/quiz-start`, {})
  document.title = contestName(c) + ' | BMSCE LMS'
  const skew = c.now - Date.now(), p = c.proctoring, ctl = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: ctl.signal })
  let ed = null, over = false, lastCopy = null, stage = null, tickStage = () => {}
  $('#app').innerHTML = `<div class="fixed inset-0 z-40 flex flex-col overflow-hidden bg-background" id="stage"></div><div id="gate"></div>`
  const drawPill = (v = integrityScore(c)) => {
    const e = $('#integrity'); if (!e) return
    e.style.color = scoreColor(v)
    e.innerHTML = `${ic(v < 80 ? 'shield' : 'shield-check', 'h-4 w-4')}<b>${v}%</b>${ic('camera', 'h-4 w-4 dim')}${v < 80 ? ic('alert-triangle', 'h-4 w-4') : ''}${ic('eye', 'h-4 w-4 dim')}`
    if (c.mock) { e.dataset.qmenu = ''; e.title = 'Right-click to set the score'; e.oncontextmenu = editScore }
  }
  // Right-click the badge: type or drag a score and watch the colour change. Enter keeps it, Esc cancels.
  const editScore = e => {
    e.preventDefault(); closeMenu()
    const m = document.createElement('form'), v = integrityScore(c)
    m.id = 'qmenu'; m.className = 'rounded-lg border bg-popover p-3 text-sm shadow-md'; m.style.cssText = 'position:fixed;z-index:150;left:12px;bottom:52px;width:230px'
    m.innerHTML = `<label class="flex items-center justify-between gap-2 font-medium">Integrity score<input name="n" type="number" min="0" max="100" value="${v}" class="${INPUT}h-8" style="width:76px"></label><input name="r" type="range" min="0" max="100" value="${v}" aria-label="Integrity score slider" class="mt-3 w-full"><div class="mt-3 flex justify-end gap-2"><button type="button" class="${OUTLINE}h-8 px-3 text-xs">Cancel</button><button class="${PRIMARY}h-8 px-3 text-xs">Set</button></div>`
    const num = m.elements.n, bar = m.elements.r, val = x => Math.max(0, Math.min(100, Math.round(+x.value) || 0))
    const show = n => { drawPill(n); bar.style.accentColor = scoreColor(n) }
    num.oninput = () => { bar.value = val(num); show(val(num)) }
    bar.oninput = () => { num.value = bar.value; show(val(bar)) }
    $('button', m).onclick = closeMenu
    m.onsubmit = attempt(async ev => { ev.preventDefault(); const n = val(num); c.manual = (await api(`/${c.id}/integrity`, { score: n })).manual; closeMenu() })
    document.body.append(m); show(v); num.focus(); num.select()
  }
  const PILL = `<div id="integrity" title="Proctoring integrity"></div>`
  const send = type => { if (over) return; c.events.push({ type, at: new Date().toISOString() }); drawPill(); api(`/${c.id}/proctor-events`, { type }).catch(() => {}) }
  // Right-click menus. items: [icon, label, action, isDestructive]
  const closeMenu = () => { if ($('#qmenu')) { $('#qmenu').remove(); drawPill() } }
  const rightClick = (el, tip, items) => {
    if (!c.mock) return
    el.dataset.qmenu = ''; el.title = tip
    el.oncontextmenu = e => {
      e.preventDefault(); closeMenu()
      const list = items(e), m = document.createElement('div'), box = el.getBoundingClientRect()
      m.id = 'qmenu'; m.setAttribute('role', 'menu'); m.className = 'rounded-lg border bg-popover p-1 text-sm shadow-md'
      m.style.cssText = `position:fixed;z-index:150;min-width:180px;left:${Math.min(e.clientX || box.left, innerWidth - 200)}px;top:${Math.min(e.clientY || box.bottom, innerHeight - 100)}px`
      m.innerHTML = list.map(([icon, label, , bad], i) => `<button role="menuitem" data-m="${i}" class="flex w-full items-center gap-2 rounded-md px-3 py-2 hover:bg-accent ${bad ? 'text-destructive' : ''}">${ic(icon)}${esc(label)}</button>`).join('')
      m.onclick = ev => { const o = ev.target.closest('[data-m]'); if (o) { closeMenu(); list[o.dataset.m][2]() } }
      document.body.append(m); $('button', m).focus()
    }
  }
  const questionMenu = (el, sel, act) => rightClick(el, 'Right-click to add or remove a question', e => {
    const b = e.target.closest(sel), k = b ? $$(sel, el).indexOf(b) : null
    return [['plus', 'Add question', () => act('add', k)], ...(b ? [['trash-2', `Remove question ${b.textContent}`, () => act('remove', k), true]] : [])]
  })
  const edit = attempt(async (kind, op, qid) => { const n = await api(`/${c.id}/edit`, { kind, op, id: qid }); if (kind === 'quiz') c.quiz.questions = n.quiz.questions; else c.problems = n.problems; return true })

  // dialogs
  const modal = (icon, title, text, buttons) => {
    $('#gate').innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${title}"><div class="${CARD}w-full max-w-md p-6 text-center space-y-4">${ic(icon, `h-12 w-12 mx-auto ${icon === 'maximize2' ? 'fs-icon' : 'text-warning'}`)}<h3 class="font-display text-lg font-semibold">${title}</h3><p class="text-sm text-muted-foreground">${text}</p><div class="flex justify-center gap-2">${buttons.map((b, i) => `<button data-b="${i}" class="${i ? OUTLINE : PRIMARY}h-10 px-4">${b[0]}</button>`).join('')}</div></div></div>`
    $$('[data-b]').forEach(b => b.onclick = () => buttons[b.dataset.b][1]()); $('[data-b]').focus()
  }
  const screenGate = () => {
    if (over || !proctored(c)) return false
    if (screenStream?.getVideoTracks().some(t => t.readyState === 'live' && t.getSettings().displaySurface === 'monitor')) return false
    modal('monitor', 'Screen Sharing Required', 'Share your entire screen to continue this proctored contest. Choose “Entire screen” in the browser dialog.', [
      ['Share screen', async () => {
        if (!navigator.mediaDevices?.getDisplayMedia) {
          modal('monitor', 'Screen Sharing Unavailable', 'This browser does not support screen sharing. Please use a supported version of Chrome.', [['Leave arena', () => go('/contests/' + c.id)]])
          return
        }
        screenPromptOpen = true
        let request
        try { request = navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: 'monitor' }, monitorTypeSurfaces: 'include', audio: false }) }
        catch { screenPromptOpen = false; screenGate(); return }
        try {
          const stream = await request, track = stream.getVideoTracks()[0]
          screenPromptOpen = false
          if (over) { stream.getTracks().forEach(t => t.stop()); return }
          if (!track || track.getSettings().displaySurface !== 'monitor') {
            stream.getTracks().forEach(t => t.stop())
            screenGate()
            return
          }
          screenStream?.getTracks().forEach(t => t.stop())
          screenStream = stream
          track.addEventListener('ended', () => { if (!over) { screenStream = null; screenGate() } }, { once: true })
          gate()
        } catch {
          screenPromptOpen = false
          if (!over) screenGate()
        }
      }],
      ['Leave arena', () => go('/contests/' + c.id)]
    ])
    return true
  }
  const gate = () => {
    if (over) return
    if (screenGate()) return
    if (!p.fullscreen || document.fullscreenElement) { $('#gate').innerHTML = ''; return }
    modal('maximize2', 'Fullscreen Required', 'This contest must be taken in fullscreen. Exits are recorded.', [['Enter fullscreen', () => {
      if (!document.documentElement.requestFullscreen) { toast('Fullscreen is not supported by this browser. Please use Chrome.', true); return }
      // Keep the fullscreen request directly inside the button click so Chrome accepts the user gesture.
      try {
        const request = document.documentElement.requestFullscreen({ navigationUI: 'hide' })
        Promise.resolve(request).catch(() => toast('Chrome refused fullscreen. Click Enter fullscreen again or check your browser permissions.', true))
      } catch { toast('Chrome refused fullscreen. Click Enter fullscreen again or check your browser permissions.', true) }
    }], ['Leave arena', () => go('/contests/' + c.id)]])
  }

  // ----- stage 1: quiz -----
  function quizStage() {
    let i = 0
    const z = c.quiz, end = +new Date(z.startedAt) + z.minutes * 6e4
    const next = r => { if (over) return; c = r; gate(); enterStage() }
    const submit = attempt(async () => next(await api(`/${c.id}/quiz-submit`, {})))
    const draw = () => {
      const x = z.questions[i], n = z.questions.length, last = i === n - 1, done = z.questions.filter(q => z.answers[q.id] != null).length
      const same = x.section ? z.questions.filter(q => q.section === x.section) : [], tag = x.section ? `<span class="sec sec-${x.section === 'Technical Aptitude' ? 'red' : 'amber'}">${esc(x.section)}</span>` : ''
      $('#stage').innerHTML = `<div class="quiz-scroll"><div class="quiz"><div class="quiz-head"><p>Stage 1 of 2 · ${contestTitle(c)} Quiz 1</p><p>Answer the quiz first (${z.minutes} min). The coding problems unlock when you submit it or its time runs out. You can't come back to the quiz afterwards.</p></div>
<div class="quiz-prog"><div><span>Question ${i + 1} of ${n}</span><span><span class="mon">${ic('shield-check', 'h-4 w-4')}Monitored</span>${ic('clock', 'h-4 w-4')}<b id="clock"></b></span></div><div class="track"><i style="width:${(i + 1) / n * 100}%"></i></div><p>${ic('check-circle', 'h-3.5 w-3.5')}Answers kept until you reload</p></div>
${x.section ? `<div class="box quiz-sec"><div>${tag}<p>${x.section === 'Technical Aptitude' ? 'Programming concepts, data structures, algorithms.' : 'Pattern detection, puzzles, deductive logic.'}</p></div><span>Question ${same.indexOf(x) + 1} of ${same.length} in this section</span></div>` : ''}
<div class="box quiz-card"><div class="tags"><span class="pt">1 point</span>${tag}</div><p class="qt">${esc(x.text)}</p>${x.code ? `<pre>${esc(x.code)}</pre>` : ''}${x.ask ? `<p class="qt">${esc(x.ask)}</p>` : ''}<div class="opts" role="radiogroup" aria-label="Options">${x.options.map((o, k) => { const y = z.answers[x.id] === k; return `<button role="radio" aria-checked="${y}" data-o="${k}">${ic(y ? 'check-circle' : 'circle', 'h-5 w-5')}<span>${esc(o)}</span></button>` }).join('')}</div><div class="acts"><button id="prev" ${i ? '' : 'disabled'}>${ic('chevron-left')}Previous</button>${last ? `<button id="done" class="go">${ic('check-circle')}Submit Quiz</button>` : `<button id="next" class="nx">Next${ic('chevron-right')}</button>`}</div></div>
<div id="qnums" class="box quiz-nums">${z.questions.map((q, k) => `<button data-q="${k}" aria-label="Question ${k + 1}" class="${k === i ? 'cur' : z.answers[q.id] != null ? 'ans' : ''}">${k + 1}</button>`).join('')}</div></div></div>${PILL}`
      drawPill(); tickStage()
      $$('[data-o]').forEach(b => b.onclick = attempt(async () => { const k = +b.dataset.o; await api(`/${c.id}/quiz-answer`, { questionId: x.id, option: k }); z.answers[x.id] = k; if (!over && stage === 'quiz') draw() }))
      $$('[data-q]').forEach(b => b.onclick = () => { i = +b.dataset.q; draw() })
      $('#prev').onclick = () => { i--; draw() }
      if (!last) $('#next').onclick = () => { i++; draw() }
      else $('#done').onclick = () => modal('clipboard-list', 'Submit quiz?', `${done} of ${n} answered. You can't come back to the quiz afterwards.`, [['Submit Quiz', submit], ['Keep working', gate]])
      if (last) rightClick($('#done'), 'Right-click to fill in the answers', () => [['check-circle', 'Fill all answers', attempt(async () => { const f = await api(`/${c.id}/quiz-fill`, {}); z.answers = f.answers; if (!over && stage === 'quiz') draw() })]])
      questionMenu($('#qnums'), '[data-q]', async (op, k) => { if (await edit('quiz', op, z.questions[k]?.id)) { i = op === 'add' ? z.questions.length - 1 : Math.min(i > k ? i - 1 : i, z.questions.length - 1); draw() } })
    }
    let ending = false
    tickStage = () => { const ms = end - Date.now() - skew; if ($('#clock')) $('#clock').textContent = left(ms).slice(3); if (ms <= 0 && !ending) { ending = true; toast('Quiz time is up'); setTimeout(attempt(async () => next(await api('/' + c.id))), 1200) } }
    draw()
  }

  // ----- stage 2: problem on the left, code on the right -----
  function codeStage() {
    const codes = {}, open = {} // open: the submission shown in the result tab, per problem
    let cur = 0, lang = c.languages[0], leftTab = 'desc', conTab = 'samples', busy = false, custom = '', output = `<p class="text-sm text-muted-foreground">Run your code to see the output here.</p>`
    const key = () => c.problems[cur].id + lang
    $('#stage').innerHTML = `<div class="cbar"><div class="ttl"><h1><a href="/contests/${c.id}" title="Back to the contest page">${contestTitle(c)}</a></h1></div><div id="nav"></div>
<div class="tools"><span class="ppl">${ic('users')}${c.participants}</span><span class="time" title="Time remaining">${ic('wifi')}${ic('timer')}<b id="clock"></b>${ic('volume-2')}</span><button id="hist">${ic('history')}History</button><a href="/contests/${c.id}/leaderboard" aria-label="Leaderboard">${ic('trophy')}</a><button id="full" aria-label="Fullscreen">${ic('sun')}</button><button id="finish">${ic('send')}Finish</button></div></div>
<div class="paused">${ic('alert-triangle')}<span>Live updates are paused (reconnecting) — but your <b>timer and submissions keep working normally.</b> Verdicts appear automatically.</span></div>
<div class="crow"><div><div id="ltabs" role="tablist" class="ltabs"></div>${c.quiz ? `<span class="stg">${ic('check-circle')}Stage 2 of 2 · Coding Problems</span>` : ''}</div><div><button id="run">${ic('play')}Run sample tests</button><button id="submit">${ic('send')}Submit</button></div></div>
<div class="csplit"><div id="left"></div><div class="cright"><div class="chead"><div>${ic('code2')}${select('lang', c.languages.map(l => [l, LANGS[l]]), 'lang')}</div><div><button id="reset" aria-label="Reset code" title="Reset code">${ic('rotate-ccw')}</button><button id="wide" aria-label="Hide or show the problem" title="Hide or show the problem">${ic('chevrons-right')}</button></div></div><div class="edbox"><div id="editor"></div></div><div id="grip" role="separator" aria-orientation="horizontal" title="Drag to resize"><i></i></div><div class="cons"><div id="ctabs"></div><div id="con"></div></div></div></div>${PILL}`
    monaco.editor.defineTheme('arena', { base: 'vs-dark', inherit: true, colors: { 'editor.foreground': '#f8fafc', ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(n => [`editorBracketHighlight.foreground${n}`, '#f8fafc'])), 'editor.background': '#080d16', 'editorGutter.background': '#080d16', 'editorLineNumber.foreground': '#c3cbe6', 'editorLineNumber.activeForeground': '#f8fafc', 'editor.lineHighlightBorder': '#00000000' }, rules: [{ token: 'keyword', foreground: '4fc3f7' }, { token: 'number', foreground: 'fb923c' }, { token: 'comment', foreground: 'b4c6ef' }, { token: 'type', foreground: 'facc15' }, { token: 'string', foreground: 'a3e635' }, { token: 'identifier', foreground: 'f8fafc' }, { token: 'delimiter', foreground: 'f8fafc' }, { token: 'operator', foreground: 'f8fafc' }] })
    ed = monaco.editor.create($('#editor'), { theme: 'arena', fontFamily: 'JetBrains Mono, monospace', minimap: { enabled: false }, fontSize: 14, lineHeight: 22, bracketPairColorization: { enabled: false }, guides: { indentation: false, bracketPairs: false }, matchBrackets: 'never', renderLineHighlight: 'none', occurrencesHighlight: 'off', lineNumbers: 'on', lineNumbersMinChars: 3, lineDecorationsWidth: 20, folding: false, glyphMargin: false, overviewRulerLanes: 0, scrollBeyondLastLine: false, automaticLayout: true, tabSize: 4, wordWrap: 'on', padding: { top: 12, bottom: 12 }, contextmenu: false, dragAndDrop: false, dropIntoEditor: { enabled: false } })
    // Function names are yellow, as on the site; the built-in tokenizer does not tell them apart.
    const fns = ed.createDecorationsCollection(), paint = () => fns.set(ed.getModel().findMatches('\\b(?!(?:if|for|while|in|and|or|not|return|print_)\\b)[A-Za-z_]\\w*(?=\\()', false, true, true, null, false).map(m => ({ range: m.range, options: { inlineClassName: 'fn' } })))
    const starter = () => (lang === 'PYTHON' && c.problems[cur].starter) || STARTER[lang]
    const loadCode = () => { ed.setValue(codes[key()] ?? starter()); monaco.editor.setModelLanguage(ed.getModel(), MONACO[lang]) }
    ed.onDidChangeModelContent(() => { codes[key()] = ed.getValue(); paint() })
    const pre = t => `<pre class="rounded-lg border border-border/70 bg-muted/60 p-2.5 font-mono text-xs whitespace-pre-wrap break-words overflow-x-auto">${esc(t) || ' '}</pre>`
    const lab = (l, h) => `<div class="min-w-0"><p class="text-xs font-medium text-muted-foreground mb-1">${l}</p>${h}</div>`
    const verdict = v => `<span class="${BADGE}border-transparent ${v === 'Accepted' ? 'bg-success/10 text-success' : v === 'Executed' || v === 'Judging' ? 'bg-secondary text-foreground-2' : 'bg-destructive/10 text-destructive'}">${esc(v)}</span>`
    const mine = () => c.submissions.filter(s => s.problemId === c.problems[cur].id)
    const show = k => { if (busy || k < 0 || k >= c.problems.length) return; cur = k; conTab = 'samples'; leftTab = 'desc'; draw(); loadCode(); $('#left').scrollTop = 0 }
    // Green for passed, yellow for too slow, red for everything else.
    const TONE = { pass: ['check-circle', 'Passed'], slow: ['clock', 'Time Limit Exceeded'], fail: ['x-circle', 'Failed'] }
    const tone = v => v === 'Accepted' ? 'pass' : v === 'Time Limit Exceeded' ? 'slow' : 'fail'
    const WHY = { 'Wrong Answer': 'Your output does not match the expected output.', 'Time Limit Exceeded': 'Your program did not finish in time. Look for a loop that never ends, or a method too slow for large inputs.', 'Runtime Error': 'Your program stopped with an error.', 'Output Limit Exceeded': 'Your program printed far more than expected.' }
    const segments = (n, f) => `<div class="segs" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${f(i)}"></i>`).join('')}</div>`
    const resultPane = s => {
      if (s.judging) return `<div class="rcard"><h2>${ic('loader-circle', 'animate-spin')}Judging</h2><p>Running ${s.total} test cases…</p>${segments(s.total, () => 'wait')}</div>`
      const t = tone(s.verdict), tests = s.tests || []
      return `<div class="rcard ${t}"><h2>${ic(TONE[t][0])}${esc(s.verdict)}</h2><p>${s.passed} of ${s.total} test cases passed · Score ${s.score}</p><small>${LANGS[s.language]} · ${s.ms} ms · ${clock(s.at)}</small>${segments(s.total, i => tests[i] ? tone(tests[i].verdict) : 'wait')}</div>
${s.compileError ? `<h4>Compiler message</h4><pre>${esc(s.compileError)}</pre>` : `<div class="tcs">${tests.map((x, i) => { const k = tone(x.verdict); return `<details class="tc ${k}" ${k !== 'pass' && x.sample ? 'open' : ''}><summary>${ic(TONE[k][0])}<b>Test case ${i + 1}</b><span class="kind">${x.sample ? 'sample' : ic('eye-off') + 'hidden'}</span><span class="tv">${TONE[k][1]}</span><small>${x.ms} ms</small></summary><div>${k !== 'pass' ? `<p>${esc(WHY[x.verdict] || x.verdict)}</p>${x.error ? `<pre>${esc(x.error)}</pre>` : ''}` : ''}${x.sample ? `<small>INPUT</small><pre>${esc(x.input)}</pre><div class="ex"><div><small>EXPECTED</small><pre>${esc(x.expected)}</pre></div><div><small>YOUR OUTPUT</small><pre>${esc(x.printed) || ' '}</pre></div></div>` : '<p>This is a hidden test, so its input is not shown.</p>'}</div></details>` }).join('')}</div>`}`
    }
    const draw = () => {
      const q = c.problems[cur]
      $('#nav').innerHTML = c.problems.map((x, i) => { const s = c.submissions.filter(s => s.problemId === x.id), ok = s.some(s => s.verdict === 'Accepted'); return `<button data-p="${i}" title="${esc(x.title)}" class="${[i === cur && 'cur', ok ? 'ok' : s.length && 'bad'].filter(Boolean).join(' ')}" aria-label="Problem ${letter(i)}${ok ? ', solved' : ''}">${letter(i)}${ok ? ic('check-circle2') : ''}</button>` }).join('')
      const sec = (t, x) => x ? `<h4>${t}</h4><pre>${esc(x)}</pre>` : '', rich = x => esc(x).replace(/`([^`]+)`/g, '<code>$1</code>')
      $('#left').innerHTML = leftTab === 'desc'
        ? `<div class="ptop"><h2>${letter(cur)}. ${esc(q.title)}</h2><span><button data-go="-1" ${cur ? '' : 'disabled'} aria-label="Previous problem">${ic('chevron-left')}</button><button data-go="1" ${cur < c.problems.length - 1 ? '' : 'disabled'} aria-label="Next problem">${ic('chevron-right')}</button></span></div><div class="pmeta"><span class="lv ${q.difficulty}">${q.difficulty}</span><span class="pts">${q.points} pts</span><span class="lim">${ic('clock', 'h-3.5 w-3.5')}${c.mock ? 5 : 2}s</span></div><p>${rich(q.statement)}</p>${q.walkthrough ? `<h3>Sample Walkthrough</h3><pre>${esc(q.walkthrough)}</pre>` : ''}${q.explanation ? `<h4>Description</h4><p>${rich(q.explanation)}</p>` : ''}${q.task ? `<h3>Task</h3><p>${rich(q.task)}</p>` : ''}${sec('Input Format', q.inputFormat)}${sec('Output Format', q.outputFormat)}${sec('Constraints', q.constraints)}${q.samples.map((s, i) => `<h4>Example ${i + 1}</h4><div class="ex"><div><small>INPUT</small><pre>${esc(s.input)}</pre></div><div><small>OUTPUT</small><pre>${esc(s.output)}</pre></div></div>`).join('')}<p class="foot">Grading: ICPC<br>Max submissions: ${c.submissionLimit}</p>`
        : leftTab === 'result' ? resultPane(open[q.id])
        : `<h3 style="margin-top:0">Submissions (${mine().length}/${c.submissionLimit})</h3>` + ([...mine()].reverse().map(s => `<button class="hrow ${tone(s.verdict)}" data-sub="${s.id}"><b>${esc(s.verdict)}</b><span>${s.passed}/${s.total} test cases</span><small>${LANGS[s.language]} · ${s.ms}ms · ${clock(s.at)}</small></button>`).join('') || '<p>No submissions yet.</p>')
      const s = open[q.id]
      $('#ltabs').innerHTML = `<button role="tab" data-l="desc" aria-selected="${leftTab === 'desc'}">Description</button>${s ? `<span class="rtab ${s.judging ? '' : tone(s.verdict)}" aria-selected="${leftTab === 'result'}"><button role="tab" data-l="result" aria-selected="${leftTab === 'result'}">${ic(s.judging ? 'loader-circle' : TONE[tone(s.verdict)][0], s.judging ? 'animate-spin' : '')}${s.judging ? 'Judging' : esc(s.verdict)}</button><button data-close aria-label="Close submission result">${ic('x')}</button></span>` : ''}`
      drawConsole()
    }
    const drawConsole = () => {
      $('#ctabs').innerHTML = [['samples', 'Sample Tests'], ['custom', 'Custom Input'], ['output', 'Output']].map(([k, t]) => `<button data-c="${k}" class="${k === conTab ? 'on' : ''}">${t}</button>`).join('')
      $('#con').innerHTML = conTab === 'custom' ? `<textarea id="custom" aria-label="Custom input" rows="5" class="${INPUT}" style="font-family:var(--font-mono)" placeholder="Type your input here">${esc(custom)}</textarea>`
        : conTab === 'output' ? output : '<p>Click <b>Run sample tests</b> to check your code against the provided examples — no need to type input.</p>'
      const t = $('#custom'); if (t) t.oninput = () => { custom = t.value }
    }
    const work = (btn, f) => attempt(async () => {
      if (busy || over) return
      busy = true; $('#run').disabled = $('#submit').disabled = true
      const old = btn.innerHTML; btn.innerHTML = ic('loader-circle', 'animate-spin') + (btn.id === 'run' ? 'Running' : 'Judging')
      try { await f() } finally { busy = false; if (btn.isConnected) { btn.innerHTML = old; $('#run').disabled = $('#submit').disabled = false } }
    })
    const payload = () => ({ contestProblemId: c.problems[cur].id, language: lang, code: ed.getValue() })
    const run = work($('#run'), async () => {
      const isCustom = conTab === 'custom', samples = c.problems[cur].samples
      const r = await api(`/${c.id}/run`, { ...payload(), ...(isCustom ? { input: custom } : {}) })
      if (over) return
      output = r.compileError ? verdict(r.verdict) + pre(r.compileError) : r.results.map((x, i) => `<div class="space-y-2"><div class="flex items-center gap-2 text-xs"><span class="font-medium">${isCustom ? 'Custom Input' : `Case ${i + 1}`}</span>${verdict(x.verdict)}<span class="text-muted-foreground">${x.ms}ms</span></div><div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${lab('Your Output', pre(x.stdout))}${isCustom ? '' : lab('Expected Output', pre(samples[i].output))}</div>${x.stderr ? lab('Errors', pre(x.stderr)) : ''}</div>`).join('')
      conTab = 'output'; drawConsole()
    })
    const submit = work($('#submit'), async () => {
      const q = c.problems[cur], before = open[q.id]
      open[q.id] = { judging: true, total: q.testCount }; leftTab = 'result'; draw(); $('#left').scrollTop = 0
      let s
      try { s = await api(`/${c.id}/submit`, payload()) } catch (e) { if (before) open[q.id] = before; else { delete open[q.id]; leftTab = 'desc' } if (!over) draw(); throw e }
      c.submissions.push(s); if (over) return
      open[q.id] = s; draw()
    })
    $('#run').onclick = run; $('#submit').onclick = submit
    ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, run)
    ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, submit)
    $('#lang').onchange = e => { lang = e.target.value; loadCode() }
    $('#full').onclick = () => document.fullscreenElement && !p.fullscreen ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {})
    $('#nav').onclick = e => { const b = e.target.closest('[data-p]'); if (b) show(+b.dataset.p) }
    $('#left').onclick = e => {
      const b = e.target.closest('[data-go]'), h = e.target.closest('[data-sub]')
      if (b) show(cur + +b.dataset.go)
      if (h && !busy) { open[c.problems[cur].id] = c.submissions.find(s => s.id === h.dataset.sub); leftTab = 'result'; draw() }
    }
    $('#hist').onclick = () => { leftTab = leftTab === 'subs' ? 'desc' : 'subs'; draw() }
    $('#ltabs').onclick = e => {
      if (e.target.closest('[data-close]')) { if (busy) return; delete open[c.problems[cur].id]; leftTab = 'desc'; return draw() }
      const b = e.target.closest('[data-l]'); if (b) { leftTab = b.dataset.l; draw() }
    }
    $('#ctabs').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { conTab = b.dataset.c; drawConsole() } }
    $('#wide').onclick = () => $('.csplit').classList.toggle('solo')
    $('#grip').onpointerdown = e => { const g = e.currentTarget, box = $('.cright').getBoundingClientRect(); g.setPointerCapture(e.pointerId); g.onpointermove = m => { $('.cons').style.height = Math.max(80, Math.min(box.height - 160, box.bottom - m.clientY)) + 'px' }; g.onpointerup = () => { g.onpointermove = null } }
    rightClick($('#submit'), 'Right-click to fill in the answer', () => [['code2', 'Fill answer (Python)', attempt(async () => {
      if (busy) return
      const at = cur, f = await api(`/${c.id}/solution`, { id: c.problems[cur].id })
      if (over || at !== cur) return
      lang = $('#lang').value = f.language; loadCode(); ed.setValue(f.code)
    })]])
    questionMenu($('#nav'), '[data-p]', async (op, k) => { if (!busy && await edit('problem', op, c.problems[k]?.id)) show(op === 'add' ? c.problems.length - 1 : Math.min(cur > k ? cur - 1 : cur, c.problems.length - 1)) })
    $('#reset').onclick = () => modal('rotate-ccw', 'Reset code?', 'Your code for this problem and language will be replaced with the starter code.', [['Reset', () => { ed.setValue(starter()); gate() }], ['Cancel', gate]])
    $('#finish').onclick = () => modal('flag', 'Finish contest?', c.mock ? 'Your score and the proctoring report are shown next.' : 'You will not be able to enter the arena again.', [['Finish contest', attempt(async () => { await api(`/${c.id}/finish`, {}); toast('Contest finished'); go('/contests/' + c.id) })], ['Keep working', gate]])
    tickStage = () => { $('#clock').textContent = left(+new Date(c.endTime) - Date.now() - skew) }
    draw(); loadCode(); drawPill(); tickStage()
  }
  const enterStage = () => { stage = c.quiz && !c.quiz.done ? 'quiz' : 'code'; stage === 'quiz' ? quizStage() : codeStage() }

  // proctoring runs through both stages
  on(document, 'mousedown', e => { if (!e.target.closest('#qmenu')) closeMenu() })
  on(document, 'keydown', e => { if (e.key === 'Escape') closeMenu() })
  if (p.fullscreen) on(document, 'fullscreenchange', () => { if (!document.fullscreenElement && !screenPromptOpen) send('FULLSCREEN_EXIT'); if (!screenPromptOpen) gate() })
  if (p.noTabSwitch) {
    on(document, 'visibilitychange', () => { if (document.hidden) send('TAB_SWITCH') })
    on(window, 'blur', () => setTimeout(() => { if (!screenPromptOpen && !document.hidden && !document.hasFocus()) send('FOCUS_LOST') }, 200))
  }
  if (p.noPaste) {
    const remember = () => { if (ed && document.activeElement?.closest('#editor')) lastCopy = ed.getSelections().map(s => ed.getModel().getValueInRange(s) || ed.getModel().getLineContent(s.startLineNumber)).join('\n').replace(/\r/g, '').trim() }
    on(document, 'copy', remember, { capture: true }); on(document, 'cut', remember, { capture: true })
    on(document, 'paste', e => { if ((e.clipboardData?.getData('text/plain') || '').replace(/\r/g, '').trim() !== lastCopy) { e.preventDefault(); e.stopImmediatePropagation(); toast('Pasting from outside the editor is blocked', true); send('COPY_PASTE') } }, { capture: true })
    on(document, 'drop', e => { e.preventDefault(); e.stopImmediatePropagation(); send('COPY_PASTE') }, { capture: true })
  }
  if (proctored(c)) {
    on(document, 'contextmenu', e => { e.preventDefault(); if (!e.composedPath().some(n => n.id === 'qmenu' || n.dataset?.qmenu != null)) send('RIGHT_CLICK') })
    on(document, 'keydown', e => { const k = e.key.toLowerCase(); if (k === 'f12' || (e.ctrlKey && e.shiftKey && 'ijc'.includes(k)) || (e.ctrlKey && !e.shiftKey && 'psu'.includes(k))) { e.preventDefault(); e.stopPropagation(); send('BLOCKED_SHORTCUT') } }, { capture: true })
  }
  const t = setInterval(() => { tickStage(); if (+new Date(c.endTime) - Date.now() - skew <= 0 && !over) { toast('Time is up. The contest has ended.'); go('/contests/' + c.id) } }, 1000)
  cleanup = () => { over = true; closeMenu(); clearInterval(t); ctl.abort(); ed?.getModel()?.dispose(); ed?.dispose(); screenStream?.getTracks().forEach(track => track.stop()); screenStream = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}) }
  if (screenStream) screenStream.getVideoTracks().forEach(track => track.addEventListener('ended', () => { if (!over) { screenStream = null; screenGate() } }, { once: true }))
  enterStage(); send('STARTED'); gate()
}

// ---------- router ----------
let cleanup = () => {}, nav = 0
async function route() {
  const me = ++nav
  cleanup(); cleanup = () => {}
  const path = currentPath()
  const [, , id, sub] = path.split('/')
  try {
    const page = PAGES.find(([re]) => re.test(path))
    if (page) { const done = await page[1](...path.match(page[0]).slice(1)); if (typeof done === 'function') { if (me === nav) cleanup = done; else done() } }
    else if (!path.startsWith('/contests')) throw new Error('Page not found')
    else if (!id) await listPage(); else if (id === 'create') createPage(); else if (sub === 'arena') await arenaPage(id); else await detailPage(id)
  } catch (e) { if (me === nav) shell(`<div class="${CARD}max-w-lg mx-auto mt-12 p-6 text-center space-y-4">${ic('alert-triangle', 'h-12 w-12 mx-auto text-warning')}<h3 class="font-display text-lg font-semibold">${esc(e.message)}</h3><a href="/dashboard" class="${PRIMARY}h-10 px-4 py-2">Back to dashboard</a></div>`) }
}
const go = url => { history.pushState(null, '', routeHref(url)); return route() }
addEventListener('popstate', route)
document.addEventListener('contextmenu', e => {
  const label = e.target.closest('[data-contest-title]')
  if (!label) return
  e.preventDefault()
  e.stopImmediatePropagation()
  const oldName = label.textContent
  const newName = window.prompt('Contest name', oldName)?.trim()
  if (!newName || newName === oldName) return
  const id = label.dataset.contestTitle
  attempt(async () => {
    const updated = await api('/' + encodeURIComponent(id) + '/rename', { title: newName })
    for (const title of $$('[data-contest-title]')) {
      if (title.dataset.contestTitle === id) title.textContent = updated.title
    }
    if (document.title === oldName + ' | BMSCE LMS') document.title = updated.title + ' | BMSCE LMS'
    toast('Contest name updated')
  })()
}, true)
document.addEventListener('click', e => {
  if (e.target.closest('[data-off],[data-demo]')) { e.preventDefault(); return toast('This is only for show in the demo') }
  if (!e.target.closest('#me')) $('#me')?.removeAttribute('open')
  if (e.target.closest('[data-side]')) { wide = !wide; $('aside').outerHTML = sidebar(); return }
  const th = e.target.closest('[data-theme]')
  if (th) { const r = document.documentElement, d = r.classList.toggle('dark'); r.style.colorScheme = d ? 'dark' : 'light'; th.innerHTML = ic(d ? 'moon' : 'sun'); return }
  const a = e.target.closest('a[href^="/"]')
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  const href = a.getAttribute('href')
  if (href.startsWith('//')) return
  const path = hashRouting && href.startsWith(basePath + '#/') ? href.slice(basePath.length + 1) : href
  const [pathname, fragment] = path.split('#')
  e.preventDefault()
  if (fragment && pathname === currentPath()) return document.getElementById(fragment)?.scrollIntoView({ behavior: 'smooth' })
  go(path)
})

if (hashRouting) {
  const updateLinks = node => {
    if (!(node instanceof Element)) return
    const selector = 'a[href^="/"]:not([href^="//"])'
    const links = node.matches(selector) ? [node] : node.querySelectorAll(selector)
    for (const link of links) {
      const href = link.getAttribute('href')
      if (!href.startsWith(basePath + '#/')) link.setAttribute('href', routeHref(href))
    }
  }
  new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) updateLinks(node)
  }).observe(document.body, { childList: true, subtree: true })
}
route()

export { contestTitle, user, initials, signIn, $, $$, esc, ic, toast, attempt, shell, go, api, plural, dur, date, letter, left, loadMonaco, BTN, PRIMARY, OUTLINE, GHOST, BADGE, CARD, INPUT, H3, TAB, LEVEL, LANGS, STARTER, MONACO, select }
