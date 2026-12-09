(() => {
  const terminal = document.getElementById('hitgub-terminal');
  const output = document.getElementById('terminal-output');
  const codeBlock = document.getElementById('sandbox-code');
  const stateLabel = document.getElementById('code-state-label');
  const hookBadge = document.getElementById('hook-status-badge');

  const btnBuggy = document.getElementById('btn-push-buggy');
  const btnClean = document.getElementById('btn-push-clean');
  const btnReset = document.getElementById('btn-reset-term');

  if (!terminal || !output) return;

  const BUGGY_SNIPPET = `function launchOrbiter(velocity) {
  if (velocity > 7.8 {
    console.log("Escape velocity reached!");
  }
}`;

  const CLEAN_SNIPPET = `function launchOrbiter(velocity) {
  if (velocity > 7.8) {
    console.log("Escape velocity reached!");
  }
}`;

  function appendLog(text, type = 'muted') {
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    line.textContent = text;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  }

  btnBuggy?.addEventListener('click', () => {
    terminal.classList.remove('passed', 'lockdown');
    void terminal.offsetWidth; // Restart shake animation

    codeBlock.textContent = BUGGY_SNIPPET;
    stateLabel.textContent = 'CONTAINS SYNTAX ERROR';
    stateLabel.className = 'state-buggy';

    output.innerHTML = '';
    appendLog('$ git push origin main', 'info');
    appendLog('[HitGub] Intercepting pre-push hook...', 'muted');

    setTimeout(() => {
      appendLog('[HitGub] SyntaxError in index.js:2 -> Unexpected token "{" (missing ")")', 'error');
      appendLog('[LOCKDOWN] Push rejected! Fix your parentheses before embarrassing the repo.', 'error');
      terminal.classList.add('lockdown');
      hookBadge.textContent = 'HOOK: BLOCKED';
    }, 320);
  });

  btnClean?.addEventListener('click', () => {
    terminal.classList.remove('passed', 'lockdown');

    codeBlock.textContent = CLEAN_SNIPPET;
    stateLabel.textContent = 'SYNTAX VERIFIED';
    stateLabel.className = 'state-clean';

    output.innerHTML = '';
    appendLog('$ git push origin main', 'info');
    appendLog('[HitGub] Intercepting pre-push hook...', 'muted');

    setTimeout(() => {
      appendLog('[HitGub] AST & syntax checks passed (0 errors).', 'success');
      appendLog('To github.com:abhiseknarrayenjs/hitgub-sandbox.git', 'muted');
      appendLog('   a41f9c2..e89b104  main -> main [PUSH SUCCEEDED]', 'success');
      terminal.classList.add('passed');
      hookBadge.textContent = 'HOOK: PASSED';
    }, 320);
  });

  btnReset?.addEventListener('click', () => {
    terminal.classList.remove('passed', 'lockdown');
    hookBadge.textContent = 'HOOK: ARMED';
    output.innerHTML = '<div class="log-line muted">$ Terminal cleared. Ready for next git push test.</div>';
  });
})();