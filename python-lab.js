(() => {
  const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';

  const PRESETS = {
    astrophysics: `# Orbital & Escape Velocity Calculator
import math

G = 6.67430e-11
bodies = {
    "Earth": (5.972e24, 6.371e6),
    "Mars": (6.39e23, 3.3895e6),
    "Moon": (7.342e22, 1.7374e6),
}

print("PLANETARY ESCAPE VELOCITIES")
print("-" * 34)
for name, (mass, radius) in bodies.items():
    v_escape = math.sqrt((2 * G * mass) / radius) / 1000
    print(f"{name:<8}: {v_escape:.2f} km/s")`,

    'ai-data': `# AI Training Sample Filter & Normalization
samples = [
    {"id": "S-01", "confidence": 0.94, "label": "orbital_debris"},
    {"id": "S-02", "confidence": 0.41, "label": "noise"},
    {"id": "S-03", "confidence": 0.88, "label": "exoplanet_transit"},
    {"id": "S-04", "confidence": 0.97, "label": "pulsar_signal"},
]

verified = [s for s in samples if s["confidence"] >= 0.80]
avg_conf = sum(s["confidence"] for s in verified) / len(verified)

print(f"Verified high-confidence samples: {len(verified)}/{len(samples)}")
for item in verified:
    print(f"  [{item['id']}] {item['label']} -> {item['confidence']*100:.1f}%")
print(f"Mean confidence: {avg_conf:.3f}")`,

    'bug-demo': `# Click "Run Python" to trigger an error and see J.A.R.V.I.S. fix it!
def calculate_accuracy(correct_predictions, total_samples):
    accuracy = (correct_predictions / total_samples) * 100
    return f"Model Accuracy: {accuracy:.2f}%"

# Intentional bug: dividing by zero samples
print(calculate_accuracy(42, 0))`
  };

  const editor = document.getElementById('py-code-input');
  const runBtn = document.getElementById('py-run-btn');
  const clearBtn = document.getElementById('py-clear-btn');
  const outputConsole = document.getElementById('py-output-console');
  const engineStatus = document.getElementById('py-engine-status');
  const execStatus = document.getElementById('py-exec-status');
  const presetBtns = document.querySelectorAll('[data-py-preset]');

  const jarvisPanel = document.getElementById('py-jarvis-panel');
  const jarvisMode = document.getElementById('py-jarvis-mode');
  const jarvisExplanation = document.getElementById('py-jarvis-explanation');
  const jarvisFixPreview = document.getElementById('py-jarvis-fix-preview');
  const applyFixBtn = document.getElementById('py-apply-fix-btn');

  if (!editor || !runBtn || !outputConsole) return;

  let pyodideInstance = null;
  let pyodideLoadingPromise = null;
  let suggestedFixCode = '';

  editor.value = PRESETS.astrophysics;

  // Preset switching
  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      presetBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const key = btn.getAttribute('data-py-preset');
      if (PRESETS[key]) {
        editor.value = PRESETS[key];
        hideJarvisPanel();
        outputConsole.classList.remove('is-error');
        outputConsole.textContent = 'Preset loaded. Click "Run Python" to execute.';
        execStatus.textContent = 'READY';
      }
    });
  });

  // Tab indentation & Ctrl+Enter shortcut
  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.value = editor.value.substring(0, start) + '    ' + editor.value.substring(end);
      editor.selectionStart = editor.selectionEnd = start + 4;
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      executePython();
    }
  });

  clearBtn.addEventListener('click', () => {
    outputConsole.classList.remove('is-error');
    outputConsole.textContent = '$ Console cleared.';
    execStatus.textContent = 'IDLE';
    hideJarvisPanel();
  });

  applyFixBtn.addEventListener('click', () => {
    if (!suggestedFixCode) return;
    editor.value = suggestedFixCode;
    hideJarvisPanel();
    outputConsole.classList.remove('is-error');
    outputConsole.textContent = 'J.A.R.V.I.S. patch applied. Click "Run Python" to verify.';
    execStatus.textContent = 'PATCHED';
  });

  runBtn.addEventListener('click', executePython);

  function hideJarvisPanel() {
    jarvisPanel.hidden = true;
    jarvisFixPreview.hidden = true;
    applyFixBtn.hidden = true;
    suggestedFixCode = '';
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Failed to load Python WebAssembly runtime.'));
      document.head.appendChild(script);
    });
  }

  async function ensurePyodide() {
    if (pyodideInstance) return pyodideInstance;
    if (pyodideLoadingPromise) return pyodideLoadingPromise;

    engineStatus.textContent = 'ENGINE: LOADING WASM...';
    outputConsole.classList.remove('is-error');
    outputConsole.textContent = 'Initializing Python 3.12 WebAssembly runtime (first load takes ~2-4s)...';

    pyodideLoadingPromise = (async () => {
      await loadScriptOnce(PYODIDE_CDN);
      const py = await window.loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
      });

      // Enable browser prompt() support when user code calls input()
      await py.runPythonAsync(`
import builtins
from js import prompt as _js_prompt
def _browser_input(msg=""):
    val = _js_prompt(str(msg))
    if val is None:
        raise EOFError("Input cancelled by user")
    return val
builtins.input = _browser_input
      `);

      pyodideInstance = py;
      engineStatus.textContent = 'ENGINE: PYTHON 3.12 ONLINE';
      return py;
    })();

    try {
      return await pyodideLoadingPromise;
    } catch (err) {
      pyodideLoadingPromise = null;
      engineStatus.textContent = 'ENGINE: LOAD FAILED';
      throw err;
    }
  }

  function cleanTraceback(rawMessage) {
    const lines = String(rawMessage || '').split('\n');
    const filtered = lines.filter(
      (line) => !line.includes('/lib/python') && !line.includes('_pyodide')
    );
    return filtered.join('\n').replace(/File "<exec>"/g, 'File "sandbox.py"').trim();
  }

  function getOfflineDiagnostic(errorText) {
    if (/ZeroDivisionError/i.test(errorText)) {
      return 'You attempted to divide a number by zero, which is mathematically undefined in Python. Guard the denominator with an if check (for example, if total_samples == 0: return 0) before dividing.';
    }
    if (/SyntaxError/i.test(errorText)) {
      return 'Python could not parse the structure of your code—check for missing colons (:), unclosed parentheses/quotes, or invalid operators on the highlighted line.';
    }
    if (/IndentationError/i.test(errorText)) {
      return 'Python relies on consistent indentation (4 spaces per block). Align the indented lines inside your function, loop, or if-statement.';
    }
    if (/NameError/i.test(errorText)) {
      return 'A variable or function name was used before being defined. Check for typos in spelling or capitalization, or define the variable before referencing it.';
    }
    if (/TypeError/i.test(errorText)) {
      return 'An operation was applied to incompatible data types (such as adding a string and an integer). Convert values explicitly using str(), int(), or float().';
    }
    if (/IndexError|KeyError/i.test(errorText)) {
      return 'Your code tried to access a list index or dictionary key that does not exist. Verify the collection length or use dict.get(key, default).';
    }
    return 'Python encountered a runtime exception on the line shown above. Inspect the variable values and syntax near that line.';
  }

  async function requestJarvisDiagnosis(code, cleanError) {
    jarvisPanel.hidden = false;
    jarvisMode.textContent = 'GEMINI NEURAL LINK...';
    jarvisExplanation.textContent = 'Scanning traceback and synthesizing repair...';
    jarvisFixPreview.hidden = true;
    applyFixBtn.hidden = true;
    suggestedFixCode = '';

    try {
      const response = await fetch('/api/jarvis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'python_debug',
          code: code.slice(0, 2500),
          error: cleanError.slice(0, 1200)
        })
      });

      if (!response.ok) throw new Error('Bridge unavailable');
      const data = await response.json();

      if (data.explanation) {
        jarvisMode.textContent = 'ONLINE // GEMINI FIX READY';
        jarvisExplanation.textContent = data.explanation;
        if (data.fixedCode && data.fixedCode.trim() && data.fixedCode.trim() !== code.trim()) {
          suggestedFixCode = data.fixedCode.trim();
          jarvisFixPreview.textContent = suggestedFixCode;
          jarvisFixPreview.hidden = false;
          applyFixBtn.hidden = false;
        }
        return;
      }
      throw new Error('Empty diagnostic');
    } catch (_) {
      jarvisMode.textContent = 'LOCAL FALLBACK // DIAGNOSTIC';
      jarvisExplanation.textContent = getOfflineDiagnostic(cleanError);
    }
  }

  async function executePython() {
    const code = editor.value;
    if (!code.trim()) {
      outputConsole.classList.remove('is-error');
      outputConsole.textContent = 'Editor is empty. Write some Python code or load a preset above.';
      return;
    }

    runBtn.disabled = true;
    execStatus.textContent = 'RUNNING...';
    hideJarvisPanel();

    try {
      const py = await ensurePyodide();
      const stdoutLines = [];
      const stderrLines = [];

      py.setStdout({ batched: (msg) => stdoutLines.push(msg) });
      py.setStderr({ batched: (msg) => stderrLines.push(msg) });

      const t0 = performance.now();
      await py.runPythonAsync(code);
      const elapsed = (performance.now() - t0).toFixed(1);

      outputConsole.classList.remove('is-error');
      const printed = stdoutLines.join('\n');
      outputConsole.textContent = printed
        ? `${printed}\n\n[Process exited with code 0 in ${elapsed} ms]`
        : `(Program finished with no print output in ${elapsed} ms)`;
      execStatus.textContent = `EXIT 0 (${elapsed}ms)`;
    } catch (err) {
      const cleanErr = cleanTraceback(err.message || String(err));
      outputConsole.classList.add('is-error');
      outputConsole.textContent = `${cleanErr}\n\n[Process exited with code 1]`;
      execStatus.textContent = 'EXIT 1 // ERROR';
      await requestJarvisDiagnosis(code, cleanErr);
    } finally {
      runBtn.disabled = false;
    }
  }
})();