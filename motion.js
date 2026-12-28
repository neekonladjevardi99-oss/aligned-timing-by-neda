// Apply the preference before the stylesheet loads. Static HTML starts still.
(() => {
  const root = document.documentElement;
  const device = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'alignedTiming.motion';
  let control, choice, mode = 'auto';

  function savedMode() {
    try {
      if (sessionStorage.getItem(key) === 'play') return 'play';
      if (sessionStorage.getItem('pauseMotion') === 'yes') return 'reduce';
    } catch {}
    try { return localStorage.getItem(key) === 'reduce' ? 'reduce' : 'auto'; }
    catch { return 'auto'; }
  }

  function apply() {
    const still = mode === 'reduce' || (mode === 'auto' && (!device || device.matches));
    const changed = root.classList.contains('still') !== still;
    if (changed && choice) root.classList.add('motion-changed');
    root.classList.toggle('still', still);
    if (choice) choice.value = mode;
    if (control) {
      control.querySelector('.motion-label').textContent = still ? 'Play motion' : 'Pause motion';
    }
    if (changed && choice) document.dispatchEvent(new Event('motionchange'));
  }

  function setMode(next) {
    mode = next;
    // A visitor can always pause. Opting into motion only lasts for this tab.
    try {
      sessionStorage.removeItem('pauseMotion');
      if (mode === 'play') sessionStorage.setItem(key, 'play');
      else sessionStorage.removeItem(key);
    } catch {}
    try {
      if (mode === 'reduce') localStorage.setItem(key, 'reduce');
      if (mode === 'auto') localStorage.removeItem(key);
    } catch {
      try { if (mode === 'reduce') sessionStorage.setItem('pauseMotion', 'yes'); } catch {}
    }
    apply();
  }

  mode = savedMode();
  apply();
  document.addEventListener('DOMContentLoaded', () => {
    choice = document.querySelector('#motion-choice');
    choice.parentElement.hidden = false;
    document.querySelector('.motion-skip').hidden = false;
    choice.addEventListener('change', () => setMode(choice.value));
    control = document.querySelector('.motion-toggle');
    if (control) {
      control.hidden = false;
      control.addEventListener('click', () => setMode(root.classList.contains('still') ? 'play' : 'reduce'));
    }
    apply();
  });
  if (device) {
    if (device.addEventListener) device.addEventListener('change', apply);
    else if (device.addListener) device.addListener(apply);
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) mode = savedMode();
    apply();
  });
  window.addEventListener('storage', event => {
    if (event.key !== key || mode === 'play') return;
    mode = savedMode();
    apply();
  });
})();
