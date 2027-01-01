const normalize = text => text.replace(/\r/g, '').split('\n').map(line => line.trimEnd()).join('\n').trimEnd()

function receive(worker, timeout, request) {
  return new Promise((resolve, reject) => {
    const finish = (callback, value) => {
      clearTimeout(timer)
      worker.onmessage = null
      worker.onerror = null
      callback(value)
    }
    const timer = setTimeout(() => finish(resolve, null), timeout)
    worker.onmessage = event => finish(resolve, event.data)
    worker.onerror = () => finish(reject, new Error('The browser Python worker failed'))
    if (request) worker.postMessage(request)
  })
}

export async function judge(language, code, tests, { timeLimit = 2 } = {}) {
  if (language !== 'PYTHON') throw new Error('This static demo runs Python only')
  let worker
  const results = []
  try {
    for (const test of tests) {
      if (!worker) {
        worker = new Worker(new URL('./python-worker.js', import.meta.url))
        if (!(await receive(worker, 30000))?.ready) throw new Error('Could not load the browser Python runtime')
      }
      const result = await receive(worker, timeLimit * 1000, { code, input: test.input })
      if (!result) {
        worker.terminate()
        worker = null
        results.push({ verdict: 'Time Limit Exceeded', stdout: '', stderr: '', ms: timeLimit * 1000 })
        continue
      }
      if (result.verdict === 'Compilation Error') {
        return { verdict: result.verdict, compileError: result.stderr, results: [] }
      }
      if (result.verdict === 'Executed' && test.output != null) {
        result.verdict = normalize(result.stdout) === normalize(test.output) ? 'Accepted' : 'Wrong Answer'
      }
      results.push({ ...result, stdout: result.stdout.slice(0, 10000), stderr: result.stderr.slice(0, 10000) })
    }
    return { verdict: results.find(result => !['Accepted', 'Executed'].includes(result.verdict))?.verdict ?? results[0]?.verdict, results }
  } finally {
    worker?.terminate()
  }
}
