/* Optional sound layer. AudioContext is created only by the sound button. */
(() => {
  const root = document.getElementById('gg2');
  const config = globalThis.GG_SOUND;
  const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!root || !config || !AudioContext) return;
  const tracks = Object.fromEntries(['hape', 'adidas'].map(id => [id, {
    title: id === 'hape' ? 'HAPE' : 'Adidas',
    data: config[id + 'Source'], level: config[id + 'Level'],
    bus: null, buffer: null, loading: null,
  }]));
  const variationIds = ['urban', ...Object.keys(tracks)];
  const control = document.createElement('div');
  control.className = 'gg-sound-control';
  control.dataset.i18nSkip = '';
  control.innerHTML = '<div class="gg-sound-variants" role="group">' + variationIds.map(id => `<button type="button" class="gg-sound-variant" data-sound-variant="${id}" aria-pressed="false">${tracks[id]?.title || 'Urban'}</button>`).join('') + '</div>';
  const variants = control.querySelector('.gg-sound-variants');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'gg-sound';
  button.dataset.i18nSkip = '';
  button.innerHTML = '<span class="gg-sound__wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="gg-sound__label"></span>';
  control.append(button);
  document.body.append(control);
  const label = button.querySelector('.gg-sound__label');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const waveBars = [...button.querySelectorAll('.gg-sound__wave i')];
  const words = {
    en: ['Sound off', 'Sound on', 'Enable sound', 'Mute sound', 'Sound paused', 'Sound unavailable', 'Loading', 'Sound variation', 'Urban'],
    pt: ['Som off', 'Som on', 'Ativar som', 'Desativar som', 'Som pausado', 'Som indisponível', 'Carregando', 'Variação de som', 'Urbano'],
    es: ['Sonido off', 'Sonido on', 'Activar sonido', 'Silenciar sonido', 'Sonido pausado', 'Sonido no disponible', 'Cargando', 'Variación de sonido', 'Urbano'],
  };
  let context, master, tone, analyser, meterData, meterTimeData, ambient, noise, urbanBus;
  let enabled = false, unavailable = false;
  let variation = variationIds.includes(config.defaultVariation) ? config.defaultVariation : 'hape';
  let timer = 0, suspension = 0, nextBeat = 0, beat = 0, lastCue = 0;
  let page = '', section = '', overlay = false, mediaPlaying = false, mediaCheck = 0;
  let bottom = innerHeight, visibleTop = 0, hiddenByParent = false, disposed = false;
  let meterFrame = 0, meterLast = 0;
  const nodes = new Set();
  const quietPages = new Set(['login', 'register', 'forgot', 'sent', 'projects', 'project', 'newproject', 'account', 'notifications', 'support', 'admin', 'adminquotes', 'production', 'clients', 'client', 'adminprojects', 'adminproject', 'finance', 'checkout']);
  const paused = () => document.hidden || hiddenByParent || quietPages.has(page) || mediaPlaying;
  function layoutForVariant() {
    const continuum = root.dataset.backgroundVariant === 'blueprint-continuum';
    control.classList.toggle('is-blueprint-continuum', continuum);
    if (continuum) {
      variation = 'adidas';
      const picker = root.querySelector('.header-actions .language-picker');
      if (picker && control.nextElementSibling !== picker) picker.before(control);
      if (enabled) prepareTrack('adidas');
    } else if (control.parentElement !== document.body) {
      document.body.append(control);
    }
  }
  function position() {
    // The local preview uses a tall srcdoc iframe and forwards its visible bounds.
    const height = control.offsetHeight;
    let top = Math.max(8, bottom - scrollY - height - 20);
    const band = document.querySelector('.gg-stats-continuum');
    if (band && band.offsetHeight) {
      const rect = band.getBoundingClientRect();
      if (top + height > rect.top - 16 && top < rect.bottom + 16) {
        const above = rect.top - height - 16;
        const viewTop = parent === window ? 0 : visibleTop - scrollY;
        // Mobile: the stacked band fills the bottom of the screen, so park the pill under the header.
        if (innerWidth <= 700) top = viewTop + 88;
        else top = above >= viewTop + 8 ? above : rect.bottom + 16;
      }
    }
    control.style.setProperty('--gg-sound-top', top + 'px');
    root.style.setProperty('--gg-sound-width', control.offsetWidth + 'px');
    root.style.setProperty('--gg-sound-height', height + 'px');
  }
  function updateButton() {
    const text = words[globalThis.GG_I18N?.language] || words.en;
    const loading = enabled && !!tracks[variation] && !tracks[variation].buffer;
    label.textContent = unavailable ? text[5] : loading ? text[6] : enabled && paused() ? text[4] : text[enabled ? 1 : 0];
    button.setAttribute('aria-label', unavailable ? text[5] : text[enabled ? 3 : 2]);
    button.setAttribute('aria-pressed', String(enabled));
    button.dataset.playing = String(enabled && !paused() && !loading && !unavailable && context?.state === 'running');
    button.setAttribute('aria-busy', String(loading && !unavailable));
    control.dataset.variation = variation;
    variants.setAttribute('aria-label', text[7]);
    variants.querySelector('[data-sound-variant="urban"]').textContent = text[8];
    variants.querySelectorAll('button').forEach(option => option.setAttribute('aria-pressed', String(option.dataset.soundVariant === variation)));
    position();
    syncMeter();
  }
  // One continuous meter owns the transition and audio response. Never restart
  // from a canned pose: rapid toggles reverse from the currently displayed bars.
  const meterScales = waveBars.map(() => .25);
  let meterWasActive = false, meterActivatedAt = 0, wavePhase = 0, waveEnergy = 0;
  function drawMeter(time) {
    meterFrame = 0;
    const active = control.classList.contains('is-blueprint-continuum') && button.dataset.playing === 'true' && analyser && context?.state === 'running';
    const dt = Math.min(48, Math.max(0, time - (meterLast || time)));
    meterLast = time;
    if (active && !meterWasActive) { meterActivatedAt = time; waveEnergy = 0; }
    meterWasActive = active;
    if (active && !reducedMotion.matches) {
      analyser.getByteTimeDomainData(meterTimeData);
      let sum = 0;
      for (const sample of meterTimeData) sum += ((sample - 128) / 128) ** 2;
      // Audio controls both excursion and phase speed. Offset phases keep
      // crests and valleys distinct even during a sustained loud passage.
      const rms = Math.sqrt(sum / meterTimeData.length);
      const envelope = 1 - Math.exp(-Math.max(0, rms - .004) * 8);
      waveEnergy += (envelope - waveEnergy) * (1 - Math.exp(-dt / (envelope > waveEnergy ? 35 : 110)));
      if (waveEnergy > .01) wavePhase += dt / 1000 * (1.4 + waveEnergy * 6);
    }
    const restingOn = [.5, .75, 1, .75, .5];
    let unsettled = false;
    waveBars.forEach((bar, index) => {
      let target = .25;
      if (active) {
        const crest = .5 + .5 * Math.sin(wavePhase - index * 1.25);
        const energy = waveEnergy * (.12 + .88 * crest);
        target = reducedMotion.matches ? restingOn[index] : .25 + energy * .75;
        // Open from the centre outward, then settle into the real audio signal.
        if (!reducedMotion.matches && time - meterActivatedAt < Math.abs(index - 2) * 24) target = .25;
      }
      const opening = active && time - meterActivatedAt < 480;
      const tau = active ? (opening ? 110 : target > meterScales[index] ? 32 : 95) : 90;
      const next = reducedMotion.matches ? target : meterScales[index] + (target - meterScales[index]) * (1 - Math.exp(-dt / tau));
      meterScales[index] = Math.abs(next - target) < .002 ? target : next;
      unsettled ||= Math.abs(meterScales[index] - target) > .002;
      bar.style.transform = `scaleY(${meterScales[index].toFixed(3)})`;
    });
    if ((active && !reducedMotion.matches) || unsettled) meterFrame = requestAnimationFrame(drawMeter);
    else meterLast = 0;
  }
  function syncMeter() {
    if (!meterFrame) meterFrame = requestAnimationFrame(drawMeter);
  }
  function ramp(param, value, seconds = config.fadeSeconds) {
    const now = context.currentTime;
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
    else { param.cancelScheduledValues(now); param.setValueAtTime(param.value, now); }
    param.linearRampToValueAtTime(value, now + seconds);
  }
  function source(node, end) {
    nodes.add(node);
    node.onended = () => { nodes.delete(node); node.disconnect(); };
    node.start();
    if (end) node.stop(end);
    return node;
  }
  function makeGraph() {
    context = new AudioContext();
    context.addEventListener('statechange', updateButton);
    master = context.createGain(); master.gain.value = 0;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -18; limiter.ratio.value = 6;
    tone = context.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 6800;
    analyser = context.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = .2;
    meterData = new Uint8Array(analyser.frequencyBinCount);
    meterTimeData = new Uint8Array(analyser.fftSize);
    const highpass = context.createBiquadFilter(); highpass.type = 'highpass'; highpass.frequency.value = 30;
    tone.connect(analyser); analyser.connect(master); master.connect(highpass); highpass.connect(limiter); limiter.connect(context.destination);
    urbanBus = context.createGain(); urbanBus.gain.value = variation === 'urban' ? 1 : 0; urbanBus.connect(tone);
    Object.values(tracks).forEach(track => {
      track.bus = context.createGain(); track.bus.gain.value = 0; track.bus.connect(tone);
      track.buffer = null; track.loading = null;
    });
    ambient = context.createGain(); ambient.gain.value = config.ambient; ambient.connect(urbanBus);
    [55, 82.4069, 110.14].forEach((frequency, index) => {
      const oscillator = context.createOscillator(), level = context.createGain();
      oscillator.type = 'sine'; oscillator.frequency.value = frequency;
      level.gain.value = index === 0 ? .5 : .17;
      oscillator.connect(level); level.connect(ambient); source(oscillator);
    });
    const lfo = context.createOscillator(), depth = context.createGain();
    lfo.frequency.value = .08; depth.gain.value = config.ambient * .16;
    lfo.connect(depth); depth.connect(ambient.gain); source(lfo);
    noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  function note(frequency, time, duration, volume, metallic = false) {
    const oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, time);
    if (metallic) oscillator.frequency.exponentialRampToValueAtTime(frequency * .998, time + duration);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    oscillator.connect(gain); gain.connect(urbanBus);
    nodes.add(oscillator);
    oscillator.onended = () => { nodes.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(time); oscillator.stop(time + duration + .02);
  }
  function air(time, duration = .32, volume = config.interaction, frequency = 1800) {
    const src = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    src.buffer = noise; filter.type = 'bandpass'; filter.Q.value = .7;
    filter.frequency.setValueAtTime(frequency, time);
    filter.frequency.exponentialRampToValueAtTime(frequency * .4, time + duration);
    gain.gain.setValueAtTime(0, time); gain.gain.linearRampToValueAtTime(volume, time + .03);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    src.connect(filter); filter.connect(gain); gain.connect(urbanBus);
    nodes.add(src);
    src.onended = () => { nodes.delete(src); src.disconnect(); filter.disconnect(); gain.disconnect(); };
    src.start(time); src.stop(time + duration);
  }
  function scanMedia(scope = document) {
    for (const element of scope.querySelectorAll('*')) {
      if (element.matches('video,audio') && !element.paused && !element.ended && !element.muted && element.volume > 0 && element.getClientRects().length) return true;
      if (element.shadowRoot && scanMedia(element.shadowRoot)) return true;
    }
    return false;
  }
  function drum(kind, time, accent = 1) {
    if (kind === 'kick') {
      const oscillator = context.createOscillator(), gain = context.createGain();
      oscillator.frequency.setValueAtTime(130, time);
      oscillator.frequency.exponentialRampToValueAtTime(43, time + .12);
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(config.pulse * accent, time + .004);
      gain.gain.exponentialRampToValueAtTime(.0001, time + .32);
      oscillator.connect(gain); gain.connect(urbanBus); nodes.add(oscillator);
      oscillator.onended = () => { nodes.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(time); oscillator.stop(time + .34);
      return;
    }
    const src = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    src.buffer = noise;
    const snare = kind === 'snare', duration = snare ? .15 : .045;
    filter.type = snare ? 'bandpass' : 'highpass';
    filter.frequency.value = snare ? 2100 : 6500; filter.Q.value = .7;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(config.percussion * accent * (snare ? 1 : .36), time + .003);
    gain.gain.exponentialRampToValueAtTime(.0001, time + duration);
    src.connect(filter); filter.connect(gain); gain.connect(urbanBus); nodes.add(src);
    src.onended = () => { nodes.delete(src); src.disconnect(); filter.disconnect(); gain.disconnect(); };
    // Different positions in the same original noise buffer avoid identical transients.
    src.start(time, (beat * .173) % 1.5); src.stop(time + duration + .01);
    if (snare) note(185, time, .085, config.percussion * .55);
  }
  function scene() {
    if (!context || context.state !== 'running' || !enabled || paused() || variation !== 'urban') return;
    const time = context.currentTime;
    // Original four-bar hip-hop loop: swung hats, dry snare and a restrained sub.
    if (nextBeat < time) nextBeat = time + .03;
    while (nextBeat < time + .18) {
      const step = beat % 16, bar = Math.floor(beat / 16) % 4;
      if ([0, 6, 10].includes(step) || (bar % 2 === 1 && step === 15)) drum('kick', nextBeat, step === 0 ? 1 : .8);
      if (step === 4 || step === 12) drum('snare', nextBeat, step === 4 ? .85 : 1);
      if (step % 2 === 0 || (bar % 2 === 1 && [7, 15].includes(step))) drum('hat', nextBeat, step % 4 === 0 ? .8 : .5);
      if (step === 0 || step === 10) note([55, 49, 65.406, 41.203][bar], nextBeat + .025, .55, config.pulse * .42);
      if (beat % 32 === 0) {
        const pitch = [440, 391.995, 523.251, 329.628][bar];
        note(pitch, nextBeat, 2.2, config.shimmer, true);
        note(pitch * 2.756, nextBeat + .02, 1.1, config.shimmer * .24, true);
      }
      nextBeat += (60 / config.bpm / 4) * (beat % 2 === 0 ? 1 + config.swing : 1 - config.swing); beat++;
    }
  }
  async function prepareTrack(id) {
    const track = tracks[id];
    if (!track || track.buffer) return;
    if (track.loading) return track.loading;
    const activeContext = context;
    track.loading = (async () => {
      const binary = atob(track.data.split(',')[1]);
      const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
      const buffer = await activeContext.decodeAudioData(bytes.buffer);
      if (disposed || activeContext !== context) return;
      track.buffer = buffer;
      const audio = activeContext.createBufferSource();
      audio.buffer = buffer; audio.loop = true;
      audio.connect(track.bus); source(audio);
      sync();
    })().catch(error => {
      if (disposed || activeContext !== context) return;
      if (variation === id) { unavailable = true; enabled = false; clearInterval(timer); timer = 0; sync(); }
      console.warn(track.title + ' sound unavailable', error);
    }).finally(() => { if (activeContext === context) track.loading = null; });
    return track.loading;
  }
  function sync() {
    updateButton();
    if (!context) return;
    clearTimeout(suspension);
    const playing = enabled && !paused();
    ramp(master.gain, playing ? config.volume : 0);
    ramp(urbanBus.gain, variation === 'urban' ? 1 : 0, .45);
    Object.entries(tracks).forEach(([id, track]) => ramp(track.bus.gain, variation === id && track.buffer ? track.level : 0, .45));
    ramp(tone.frequency, overlay ? 420 : section === 'creation-process' ? 2400 : tracks[variation] ? 20000 : page === 'works' || page === 'case' ? 8000 : 6800, .5);
    if (playing) {
      if (context.state === 'running') scene();
    } else {
      suspension = setTimeout(() => {
        if ((!enabled || paused()) && context.state === 'running') context.suspend().catch(() => {});
      }, (config.fadeSeconds + .08) * 1000);
    }
  }
  function wake() {
    if (!context || !enabled || paused()) { sync(); return; }
    context.resume().then(() => { if (!disposed) sync(); }).catch(() => { enabled = false; unavailable = true; updateButton(); });
  }
  button.addEventListener('click', () => {
    enabled = !enabled; unavailable = false;
    try {
      if (enabled && !context) makeGraph();
      if (enabled) {
        if (!timer) timer = setInterval(tick, 120);
        wake();
        prepareTrack(variation);
      } else { clearInterval(timer); timer = 0; sync(); }
    } catch (error) { enabled = false; unavailable = true; clearInterval(timer); timer = 0; context?.close().catch(() => {}); context = null; updateButton(); console.warn('Sound unavailable', error); }
  });
  variants.addEventListener('click', event => {
    const next = event.target.closest('[data-sound-variant]')?.dataset.soundVariant;
    if (!variationIds.includes(next) || next === variation) return;
    variation = next; unavailable = false; beat = 0;
    if (context) nextBeat = context.currentTime + .03;
    if (enabled) prepareTrack(variation);
    wake();
  });
  function cue(kind) {
    if (!enabled || paused() || context?.state !== 'running' || variation !== 'urban') return;
    const now = context.currentTime;
    if (now - lastCue < .12) return;
    lastCue = now;
    if (kind === 'route') air(now, .45, config.interaction, 2400);
    else note(kind === 'hover' ? 880 : 660, now, kind === 'hover' ? .07 : .16, config.interaction * (kind === 'hover' ? .25 : .65), true);
  }
  const interactive = event => event.composedPath().find(el => el.matches?.('button,a[href],[role=radio],[role=option]'));
  document.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse') return;
    const target = interactive(event);
    if (target && !control.contains(target) && !target.contains(event.relatedTarget) && !target.disabled) cue('hover');
  }, { passive: true });
  document.addEventListener('click', event => {
    const target = interactive(event);
    if (target && !control.contains(target) && !target.disabled) cue(target.hasAttribute('data-go') || target.hasAttribute('data-route') ? 'route' : 'select');
  }, { passive: true });
  function tick() {
    const now = performance.now();
    if (now - mediaCheck > 600) {
      mediaCheck = now;
      const playing = scanMedia();
      if (playing !== mediaPlaying) { mediaPlaying = playing; wake(); }
    }
    scene();
  }
  document.addEventListener('gg-sound-route', event => {
    const next = event.detail.page;
    if (next === page) return;
    page = next; section = ''; wake();
  });
  function overlays() {
    const next = !!root.querySelector('.header.is-mobile-menu-open, .language-options:not([hidden]), dialog[open], [aria-modal=true]');
    if (next !== overlay) { overlay = next; sync(); }
  }
  new MutationObserver(overlays).observe(root, { subtree: true, attributes: true, childList: true, attributeFilter: ['class', 'open', 'hidden', 'aria-modal'] });
  addEventListener('message', event => {
    if (event.source !== parent) return;
    if (event.data?.type === 'gg-viewport') {
      if (Number.isFinite(event.data.visibleBottom)) bottom = event.data.visibleBottom;
      if (Number.isFinite(event.data.visibleTop)) visibleTop = event.data.visibleTop;
      position();
      const middle = (Number(event.data.visibleTop || 0) + bottom) / 2;
      const active = [...root.querySelectorAll('[data-home-section]')].find(el => {
        const top = el.getBoundingClientRect().top + scrollY;
        return middle >= top && middle < top + el.offsetHeight;
      })?.dataset.homeSection || '';
      if (active !== section) { section = active; sync(); }
    }
    if (event.data?.type === 'gg-sound-visibility') { hiddenByParent = event.data.hidden === true; wake(); }
  });
  reducedMotion.addEventListener('change', syncMeter);
  document.addEventListener('visibilitychange', wake);
  document.addEventListener('gg-language-change', updateButton);
  addEventListener('resize', () => { if (parent === window) bottom = innerHeight; position(); });
  new MutationObserver(() => requestAnimationFrame(() => { layoutForVariant(); updateButton(); })).observe(root, { attributes: true, attributeFilter: ['data-background-variant', 'class'] });
  addEventListener('scroll', position, { passive: true });
  addEventListener('pagehide', () => {
    disposed = true; clearInterval(timer); clearTimeout(suspension); cancelAnimationFrame(meterFrame);
    nodes.forEach(node => { try { node.stop(); } catch {} });
    context?.close().catch(() => {});
  }, { once: true });
  page = root.querySelector('#gg2-route')?.textContent.split('/')[1] || 'home';
  layoutForVariant();
  updateButton();
})();
