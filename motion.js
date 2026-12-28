// Apply the preference before the stylesheet loads. Static HTML starts still.
(() => {
  const root = document.documentElement;
  const device = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'alignedTiming.motion';
  let control, choice, mode;

  function savedMode() {
    // Honor previous pauses and explicit preferences before using the playback default.
    let saved;
    try {
      if (sessionStorage.getItem('pauseMotion') === 'yes') return 'reduce';
      saved = sessionStorage.getItem(key);
    } catch {}
    if (!saved) {
      try { saved = localStorage.getItem(key); } catch {}
    }
    return saved === 'reduce' || saved === 'auto' ? saved : 'play';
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
    try {
      sessionStorage.removeItem('pauseMotion');
      sessionStorage.removeItem(key);
    } catch {}
    try {
      if (mode === 'play') localStorage.removeItem(key);
      else localStorage.setItem(key, mode);
    } catch {
      try { sessionStorage.setItem(key, mode); } catch {}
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
    if (event.key !== key) return;
    mode = savedMode();
    apply();
  });
})();
