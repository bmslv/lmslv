import { mockContest, QUIZ, PROBLEMS, SOLUTIONS } from './mock.js'
import { judge } from './judge.js'

const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('')

const old = (id, title, description, start, duration, participants, problemCount, extra = {}) => ({
  id, title, description, startTime: start, endTime: new Date(+new Date(start) + duration * 6e4).toISOString(),
  duration, participants, problemCount, submissionLimit: 5, languages: ['PYTHON'],
  proctoring: { noPaste: true, noTabSwitch: true, fullscreen: true }, organizer: 'Admin', category: 'Competitive Coding',
  registered: true, finished: true, problems: [], submissions: [], events: [], ...extra,
})
const seed = () => [
  old('cco-cie-3', 'CCO CIE 3 A to K Section December 2026', 'CCO CIE 3 A to K Section December 2026', '2026-12-19T05:45:00.000Z', 120, 752, 4),
  old('cie-2', 'CIE 2 A to K Section December 2026', 'CIE 2 A to K Section December 2026', '2026-12-05T03:30:00.000Z', 120, 753, 4),
  old('cie-1', 'CIE 1 5A 5E 5J 6th NOV 2026', 'CIE 1 5A 5E 5J 6th NOV 2026', '2026-11-06T09:25:00.000Z', 110, 203, 6),
  old('cie-1-dummy', 'CIE 1 Dummy', 'CIE 1 CCO', '2026-10-22T04:20:00.000Z', 120, 0, 5, { archived: true, code: true, registered: false, finished: false }),
]
const COMPLETION_KEY = 'lms-contest-completion-v1'
const readCompletion = () => {
  try { return new Map(JSON.parse(localStorage.getItem(COMPLETION_KEY) ?? '[]')) } catch { return new Map() }
}
const completion = readCompletion()
const withCompletion = c => {
  const saved = completion.get(c.id)
  return saved ? { ...c, ...saved } : c
}
const contests = [mockContest(), ...seed()].map(withCompletion)

const setCompletion = (c, finished, report) => {
  const saved = { finished, report }
  const next = readCompletion()
  next.set(c.id, saved)
  localStorage.setItem(COMPLETION_KEY, JSON.stringify([...next]))
  completion.set(c.id, saved)
  Object.assign(c, saved)
}
export const contestName = c => contests.find(contest => contest.id === c.id)?.title ?? c.title
// An expired mock test is replaced, so it can always be taken.
const renewMock = () => { const i = contests.findIndex(c => c.mock); if (Date.now() > +new Date(contests[i].endTime)) contests[i] = withCompletion(mockContest(contests[i].title)) }

const fail = (status, message) => { throw Object.assign(new Error(message), { status }) }
const str = (v, name, max, min = 1) => {
  if (typeof v !== 'string' || v.trim().length < min) fail(400, `${name} is required${min > 1 ? ` (at least ${min} characters)` : ''}`)
  if (v.length > max) fail(400, `${name} is too long`)
  return v
}
const int = (v, name, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi ? v : fail(400, `${name} must be between ${lo} and ${hi}`)
const status = c => { const n = Date.now(); return c.archived ? 'ARCHIVED' : n < +new Date(c.startTime) ? 'UPCOMING' : n < +new Date(c.endTime) ? 'LIVE' : 'ENDED' }

// What the browser may see: the UI reveals tests and problems according to contest state.
const settleQuiz = c => { const z = c.quiz; if (z?.startedAt && !z.done && Date.now() > +new Date(z.startedAt) + z.minutes * 6e4) z.done = true }
const view = c => (settleQuiz(c), {
  ...c,
  // Answers and explanations are sent only once the quiz is over.
  quiz: c.quiz && { ...c.quiz, score: c.quiz.done ? c.quiz.questions.filter(x => c.quiz.answers[x.id] === x.answer).length : null, questions: c.quiz.questions.map(x => c.quiz.done ? x : { ...x, answer: undefined, explain: undefined }) }, status: status(c), now: Date.now(),
  problems: status(c) === 'UPCOMING' ? [] : c.problems.map(({ tests, ...p }) => ({ ...p, testCount: tests.length, samples: tests.filter(t => t.sample) })),
})

function create(b) {
  const start = new Date(b.startTime)
  if (isNaN(start)) fail(400, 'Start time is invalid')
  const duration = int(b.duration, 'Duration (minutes)', 5, 1440)
  const languages = ['PYTHON'].filter(l => b.languages?.includes?.(l))
  if (!languages.length) fail(400, 'Choose at least one language')
  if (!Array.isArray(b.problems) || !b.problems.length || b.problems.length > 26) fail(400, 'Add at least one problem')
  const problems = b.problems.map((p, i) => {
    const n = `Problem ${String.fromCharCode(65 + i)}`
    if (!Array.isArray(p.tests) || !p.tests.length || p.tests.length > 50) fail(400, `${n}: add at least one test case`)
    return {
      id: newId(), title: str(p.title, `${n} title`, 200), difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(p.difficulty) ? p.difficulty : 'Beginner',
      points: int(p.points, `${n} points`, 1, 1000), statement: str(p.statement, `${n} statement`, 20000),
      inputFormat: String(p.inputFormat || '').slice(0, 5000), outputFormat: String(p.outputFormat || '').slice(0, 5000), constraints: String(p.constraints || '').slice(0, 5000),
      tests: p.tests.map((t, j) => ({ input: String(t.input ?? '').slice(0, 65536), output: str(t.output, `${n} test ${j + 1} expected output`, 65536), sample: !!t.sample })),
    }
  })
  const c = {
    id: newId(), title: str(b.title, 'Title', 200, 3).trim(), description: String(b.description || '').slice(0, 10000),
    startTime: start.toISOString(), endTime: new Date(+start + duration * 6e4).toISOString(), createdAt: new Date().toISOString(), duration,
    participants: 0, problemCount: problems.length, submissionLimit: int(b.submissionLimit, 'Max submissions', 1, 1000), languages,
    proctoring: { noPaste: !!b.proctoring?.noPaste, noTabSwitch: !!b.proctoring?.noTabSwitch, fullscreen: !!b.proctoring?.fullscreen },
    organizer: 'Admin', category: 'Competitive Coding', registered: false, finished: false, problems, submissions: [], events: [],
  }
  contests.unshift(c)
  return view(c)
}

const EVENTS = ['STARTED', 'TAB_SWITCH', 'FOCUS_LOST', 'COPY_PASTE', 'FULLSCREEN_EXIT', 'RIGHT_CLICK', 'BLOCKED_SHORTCUT']
const requireArena = c => {
  if (status(c) !== 'LIVE') fail(403, 'This contest is not live')
  if (!c.registered) fail(403, 'Register for the contest first')
  if (c.finished) fail(403, 'You finished this contest — the arena is locked.')
}
const solution = (c, b) => {
  requireArena(c); settleQuiz(c)
  if (c.quiz && !c.quiz.done) fail(403, 'Submit the quiz to unlock the coding problems')
  const p = c.problems.find(p => p.id === b.contestProblemId) || fail(404, 'Problem not found')
  if (!c.languages.includes(b.language)) fail(400, 'Language not allowed in this contest')
  str(b.code, 'Code', 65536)
  return p
}
const openQuiz = c => { requireArena(c); settleQuiz(c); if (!c.quiz) fail(404, 'This contest has no quiz'); if (c.quiz.done) fail(403, 'The quiz is over'); return c.quiz }
const COST = { TAB_SWITCH: 3, FOCUS_LOST: 1, COPY_PASTE: 3, FULLSCREEN_EXIT: 3 }
const FLOOR = 85
export const integrityScore = ({ events, manual }) => {
  const start = manual?.score ?? 100
  return Math.max(Math.min(start, FLOOR), start - events.slice(manual?.from ?? 0).reduce((n, e) => n + (COST[e.type] || 0), 0))
}

const sampleIntegrity = () => {
  const score = 80 + Math.floor(Math.random() * 19)
  const types = ['STARTED', 'FOCUS_LOST', 'TAB_SWITCH', 'COPY_PASTE', 'FULLSCREEN_EXIT']
  const now = Date.now()
  const events = types.map((type, i) => ({ type, at: new Date(now - (types.length - 1 - i) * 47000).toISOString() }))
  return { score, events, simulated: true }
}

const actions = {
  rename(c, b) {
    c.title = str(b.title, 'Contest name', 200).trim()
    return view(c)
  },
  'quiz-start'(c) { const z = openQuiz(c); z.startedAt ||= new Date().toISOString(); return view(c) },
  'quiz-answer'(c, b) {
    const z = openQuiz(c), x = z.questions.find(x => x.id === b.questionId) || fail(404, 'Question not found')
    if (!z.startedAt) fail(403, 'Start the quiz first')
    z.answers[x.id] = int(b.option, 'Option', 0, x.options.length - 1); return { ok: true }
  },
  'quiz-submit'(c) { openQuiz(c).done = true; return view(c) },
  // Demo controls: add the next unused question from the bank, or remove one.
  edit(c, b) {
    if (!c.mock) fail(403, 'Only the mock test can be edited')
    requireArena(c); settleQuiz(c)
    const quiz = b.kind === 'quiz', list = quiz ? c.quiz.questions : c.problems, bank = quiz ? QUIZ : PROBLEMS
    if (quiz && c.quiz.done) fail(403, 'The quiz is over')
    if (b.op === 'add') list.push(structuredClone(bank.find(x => !list.some(y => y.id === x.id)) || fail(400, `All ${bank.length} questions are already in the test`)))
    else if (b.op === 'remove') {
      const i = list.findIndex(x => x.id === b.id)
      if (i < 0) fail(404, 'Question not found')
      if (list.length === 1) fail(400, 'Keep at least one question')
      if (!quiz && c.submissions.some(s => s.problemId === b.id)) fail(400, 'This problem already has submissions')
      list.splice(i, 1); if (quiz) delete c.quiz.answers[b.id]
    } else fail(400, 'Unknown edit')
    c.problemCount = c.problems.length; return view(c)
  },
  // Demo controls: hand over a worked solution, or fill in the quiz.
  solution(c, b) {
    if (!c.mock) fail(403, 'Only the mock test has worked answers')
    requireArena(c); settleQuiz(c)
    if (!c.quiz.done) fail(403, 'Submit the quiz to unlock the coding problems')
    return Object.hasOwn(SOLUTIONS, b.id) ? { language: 'PYTHON', code: SOLUTIONS[b.id] } : fail(404, 'No worked answer for this problem')
  },
  'quiz-fill'(c) {
    if (!c.mock) fail(403, 'Only the mock test has worked answers')
    const z = openQuiz(c); z.answers = Object.fromEntries(z.questions.map(x => [x.id, x.answer]))
    return { answers: z.answers }
  },
  // Demo control: set the integrity score; later violations count from here.
  integrity(c, b) {
    if (!c.mock) fail(403, 'Only the mock test score can be set')
    requireArena(c)
    c.manual = { score: int(b.score, 'Score', 0, 100), from: c.events.length }
    return { manual: c.manual }
  },
  restart(c) {
    if (!c.mock) fail(403, 'Only the mock test can be restarted')
    if (c.finished) fail(403, 'Mark the contest as incomplete before restarting')
    const next = mockContest(c.title)
    contests[contests.indexOf(c)] = next
    return view(next)
  },
  register(c) {
    if (!['LIVE', 'UPCOMING'].includes(status(c))) fail(403, 'Registration is closed')
    if (!c.registered) { c.registered = true; c.participants++ }
    return view(c)
  },
  finish(c) {
    requireArena(c)
    setCompletion(c, true, {
      score: integrityScore(c),
      events: structuredClone(c.events),
      manual: !!c.manual,
      simulated: false,
    })
    return view(c)
  },
  complete(c) {
    if (!c.registered || c.finished || !['LIVE', 'ENDED'].includes(status(c))) fail(403, 'This contest cannot be marked complete')
    setCompletion(c, true, sampleIntegrity())
    return view(c)
  },
  incomplete(c) {
    if (!c.registered || !c.finished) fail(403, 'This contest is already incomplete')
    setCompletion(c, false, null)
    return view(c)
  },
  'proctor-events'(c, b) {
    requireArena(c)
    if (!EVENTS.includes(b.type)) fail(400, 'Unknown event')
    if (c.events.length < 2000) c.events.push({ type: b.type, at: new Date().toISOString() })
    return { ok: true }
  },
  async run(c, b) {
    const p = solution(c, b)
    const tests = typeof b.input === 'string' ? [{ input: b.input.slice(0, 16384) }] : p.tests.filter(t => t.sample)
    if (!tests.length) fail(400, 'This problem has no sample tests. Use Custom Input.')
    return judge(b.language, b.code, tests, { timeLimit: c.mock ? 5 : 2 })
  },
  async submit(c, b) {
    const p = solution(c, b)
    // Record first so parallel clicks cannot slip past the limit.
    if (c.submissions.filter(s => s.problemId === p.id).length >= c.submissionLimit) fail(429, `Submission limit reached (${c.submissionLimit} per problem)`)
    const s = { id: newId(), problemId: p.id, language: b.language, code: b.code, at: new Date().toISOString(), verdict: 'Judging', score: 0, ms: 0, passed: 0, total: p.tests.length }
    c.submissions.push(s)
    try {
      const r = await judge(b.language, b.code, p.tests, { timeLimit: c.mock ? 5 : 2 })
      s.verdict = r.verdict; s.compileError = r.compileError
      // Non-sample tests report only a verdict and time; samples also show what was expected and printed.
      s.tests = r.results.map((x, i) => ({ verdict: x.verdict, ms: x.ms, sample: p.tests[i].sample, error: x.verdict === 'Runtime Error' ? x.stderr.trim().split('\n').at(-1).slice(0, 300) : undefined, ...(p.tests[i].sample ? { input: p.tests[i].input, expected: p.tests[i].output, printed: x.stdout } : {}) }))
      s.passed = r.results.filter(x => x.verdict === 'Accepted').length
      s.ms = Math.max(0, ...r.results.map(x => x.ms)); s.score = r.verdict === 'Accepted' ? p.points : 0
    } catch (e) { c.submissions.splice(c.submissions.indexOf(s), 1); throw e }
    return s
  },
}


export async function api(url, data) {
  renewMock()
  const [id, action] = url.slice(1).split('/').map(decodeURIComponent)
  if (id === 'practice' && action === 'run') {
    if (!Array.isArray(data.tests) || !data.tests.length || data.tests.length > 5) fail(400, 'Between 1 and 5 tests are needed')
    return judge(data.language, str(data.code, 'Code', 65536), data.tests.map(test => ({
      input: String(test?.input ?? '').slice(0, 16384), output: String(test?.output ?? ''),
    })))
  }
  let result
  if (!id) {
    result = data ? create(data) : contests.map(c => ({ ...view(c), problems: undefined, submissions: undefined, events: undefined, quiz: undefined }))
  } else {
    const contest = contests.find(c => c.id === id) || fail(404, 'Contest not found')
    if (action && !Object.hasOwn(actions, action)) fail(404, 'Action not found')
    result = action ? await actions[action](contest, data ?? {}) : view(contest)
  }
  return structuredClone(result)
}
