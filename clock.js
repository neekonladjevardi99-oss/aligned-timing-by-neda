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
  let timer, sweep, active, localTime;

  function tick() {
    const now = new Date();
    const seconds = now.getSeconds() + now.getMilliseconds() / 1000;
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
      dial.setAttribute('aria-label', 'Celestial zodiac clock. Local time ' + localTime);
    }
    timer = setTimeout(tick, 1000 - now.getMilliseconds());
  }

  function sync() {
    clearTimeout(timer);
    sweep?.cancel();
    sweep = null;
    reset();
    if (document.hidden) return;
    if (!reduced.matches && second.animate) {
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
  }

  function illuminate(event) {
    const box = dial.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width - .5) * 620;
    const y = ((event.clientY - box.top) / box.height - .5) * 620;
    const radius = Math.hypot(x, y);
    const index = (Math.floor(Math.atan2(x, -y) * 6 / Math.PI + 12.5)) % 12;
    highlight(radius > 65 && radius < 285 ? signs[index] : null);
    if (!reduced.matches) {
      sheen.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      sheen.classList.toggle('lit', radius < 285);
    }
  }

  function reset() {
    highlight(null);
    sheen.classList.remove('lit');
  }

  dial.addEventListener('pointermove', illuminate);
  dial.addEventListener('pointerdown', illuminate);
  dial.addEventListener('pointerleave', reset);
  dial.addEventListener('pointercancel', reset);
  dial.addEventListener('pointerup', event => { if (event.pointerType !== 'mouse') reset(); });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  reduced.addEventListener('change', sync);
  sync();
})();
