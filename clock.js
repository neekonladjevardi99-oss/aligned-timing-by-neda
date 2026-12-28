// Local civil time. The zodiac ring is fixed and the jewel orbit is decorative.
(() => {
  const dial = document.querySelector('.dial');
  if (!dial) return;

  const face = dial.querySelector('.timepiece');
  const hour = dial.querySelector('.hour-hand');
  const minute = dial.querySelector('.minute-hand');
  const second = dial.querySelector('.second-hand');
  const readout = dial.querySelector('.readout');
  const sheen = dial.querySelector('.sheen');
  const signs = [...dial.querySelectorAll('.sign')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = document.querySelector('.motion-toggle');
  const root = document.documentElement;
  const paused = () => reduced.matches || root.classList.contains('still');
  let timer, sweep, active, localTime;

  dial.setAttribute('role','button');
  dial.setAttribute('aria-describedby','clock-help');
  dial.tabIndex = 0;
  function describe() {
    dial.setAttribute('aria-label', 'Celestial clock, local time ' + localTime +
      (active ? '. ' + active.dataset.sign : '. Explore zodiac signs'));
  }
  motion.addEventListener('click', () => {
    const stop = root.classList.toggle('still');
    try { sessionStorage.setItem('pauseMotion', stop ? 'yes' : 'no'); } catch {}
    sync();
  });

  function tick() {
    const now = new Date();
    const seconds = paused() ? 0 : now.getSeconds() + now.getMilliseconds() / 1000;
    const minutes = now.getMinutes() + seconds / 60;
    const hours = now.getHours() % 12 + minutes / 60;
    hour.setAttribute('transform', 'rotate(' + hours * 30 + ')');
    minute.setAttribute('transform', 'rotate(' + minutes * 6 + ')');
    if (sweep) {
      // Correct the sweep against wall time after clock changes or browser throttling.
      const drift = Math.abs(sweep.currentTime % 60000 - seconds * 1000);
      if (drift > 80 && drift < 59920) sweep.currentTime = seconds * 1000;
    } else {
      second.setAttribute('transform', 'rotate(' + now.getSeconds() * 6 + ')');
    }
    const label = (now.getHours() % 12 || 12) + ':' + String(now.getMinutes()).padStart(2, '0') +
      (now.getHours() < 12 ? ' AM' : ' PM');
    if (label !== localTime) {
      localTime = label;
      if (!active) readout.textContent = localTime;
      describe();
    }
    timer = setTimeout(tick, (paused() ? 60000 - now.getSeconds()*1000 : 1000) - now.getMilliseconds());
  }

  function sync() {
    clearTimeout(timer);
    sweep?.cancel();
    sweep = null;
    reset();
    if (document.hidden) return;
    motion.hidden = reduced.matches;
    motion.querySelector('.motion-label').textContent = paused() ? 'Play motion' : 'Pause motion';
    if (!paused() && second.animate) {
      sweep = second.animate([{transform:'rotate(0deg)'}, {transform:'rotate(360deg)'}],
        {duration:60000, iterations:Infinity});
      sweep.currentTime = Date.now() % 60000;
    }
    tick();
    face.setAttribute('visibility', 'visible');
  }

  function highlight(sign) {
    if (active === sign) return;
    active?.classList.remove('lit');
    active = sign;
    active?.classList.add('lit');
    readout.textContent = active ? active.dataset.sign : localTime;
    describe();
  }

  function illuminate(event) {
    const box = dial.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - .5) * 620;
    const y = ((event.clientY - box.top) / box.height - .5) * 620;
    const radius = Math.hypot(x, y);
    const index = (Math.floor(Math.atan2(x, -y) * 6 / Math.PI + 12.5)) % 12;
    highlight(radius > 65 && radius < 285 ? signs[index] : null);
    if (!paused()) {
      sheen.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      sheen.classList.toggle('lit', radius < 285);
    }
  }

  function reset() {
    highlight(null);
    sheen.classList.remove('lit');
  }

  function step(direction) {
    const i = active ? signs.indexOf(active) + direction : direction > 0 ? 0 : signs.length-1;
    highlight(signs[(i + signs.length) % signs.length]);
  }
  dial.addEventListener('keydown', event => {
    switch (event.key) {
      case 'ArrowRight': case 'ArrowDown': case 'Enter': case ' ': step(1); break;
      case 'ArrowLeft': case 'ArrowUp': step(-1); break;
      case 'Home': highlight(signs[0]); break;
      case 'End': highlight(signs[signs.length-1]); break;
      case 'Escape': reset(); break;
      default: return;
    }
    event.preventDefault();
  });
  dial.addEventListener('click', event => {
    if (event.detail === 0) step(1); // Assistive technology activation
  });
  dial.addEventListener('blur', reset);
  dial.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') illuminate(e); });
  dial.addEventListener('pointerdown', e => {
    const touched = active;
    illuminate(e);
    if (e.pointerType !== 'mouse' && touched === active) reset();
  });
  dial.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') reset(); });
  dial.addEventListener('pointercancel', reset);
  document.addEventListener('pointerdown', e => { if (!dial.contains(e.target)) reset(); });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  reduced.addEventListener('change', sync);
  sync();
})();
