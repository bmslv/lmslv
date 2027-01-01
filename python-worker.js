importScripts('./pyodide/pyodide.js')

const runtime = loadPyodide({ indexURL: './pyodide/' })
runtime.then(() => postMessage({ ready: true }), () => postMessage({ ready: false }))

onmessage = async ({ data: { code, input } }) => {
  const py = await runtime
  const start = performance.now()
  const scope = py.runPython('dict()')
  scope.set('code', code)
  scope.set('data', input)
  try {
    py.runPython(`
import contextlib
import io
import sys
import traceback

class BoundedOutput(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > 1000000:
            raise OverflowError("Output limit exceeded")
        return super().write(text)

stdout, stderr = BoundedOutput(), BoundedOutput()
original_stdin = sys.stdin
verdict, error = "Executed", ""
try:
    sys.stdin = io.StringIO(data)
    with contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
        exec(compile(code, "main.py", "exec"), {"__name__": "__main__"})
except BaseException as exc:
    if isinstance(exc, SyntaxError):
        verdict = "Compilation Error"
    elif isinstance(exc, OverflowError) and str(exc) == "Output limit exceeded":
        verdict = "Output Limit Exceeded"
    elif not isinstance(exc, SystemExit) or exc.code not in (0, None):
        verdict = "Runtime Error"
    if verdict != "Executed":
        error = traceback.format_exc(limit=8)
finally:
    sys.stdin = original_stdin
printed, errors = stdout.getvalue(), stderr.getvalue() + error
`, { globals: scope })
    postMessage({
      verdict: scope.get('verdict'),
      stdout: scope.get('printed'),
      stderr: scope.get('errors'),
      ms: Math.round(performance.now() - start),
    })
  } finally {
    scope.destroy()
  }
}
