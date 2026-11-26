(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const controls = {
    n: $('fib-n'), tempo: $('tempo'), root: $('root-note'), scale: $('scale'),
    timbre: $('timbre'), ambience: $('ambience'), space: $('space')
  };
  const scales = {
    pentatonic: [0, 3, 5, 7, 10, 12, 15, 17],
    major: [0, 2, 4, 5, 7, 9, 11, 12],
    minor: [0, 2, 3, 5, 7, 8, 10, 12]
  };
  const noteNames = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  let composition = null;
  let audioContext = null;
  let animationFrame = 0;
  let startedAt = 0;
  let totalDuration = 0;
  let isPlaying = false;
  let isPaused = false;
  let analyser = null;
  let timeData = null;
  let currentTree = null;
  let visualizerProgress = 0;
  const canvas = $('visualizer');
  const canvasCtx = canvas.getContext('2d');

  function fibonacciTree(n, depth = 0, path = '') {
    const node = { n, depth, path, children: [] };
    if (n > 1) {
      node.children.push(fibonacciTree(n - 1, depth + 1, path + 'L'));
      node.children.push(fibonacciTree(n - 2, depth + 1, path + 'R'));
    }
    return node;
  }

  function fibonacciValue(n) {
    let a = 0, b = 1;
    for (let i = 0; i < n; i += 1) [a, b] = [b, a + b];
    return n === 0 ? 0 : a;
  }

  function flattenTree(root) {
    const nodes = [];
    const visit = (node) => { nodes.push(node); node.children.forEach(visit); };
    visit(root);
    return nodes;
  }

  function countLeaves(node) {
    if (!node.children.length) return 1;
    return node.children.reduce((sum, child) => sum + countLeaves(child), 0);
  }

  function pitchFor(node, settings) {
    const scale = scales[settings.scale];
    const pathWeight = [...node.path].reduce((sum, char, index) => sum + (char === 'L' ? 1 : 3) + index, 0);
    const degree = (node.n + pathWeight + node.depth) % scale.length;
    const octave = Math.max(-1, Math.min(2, Math.floor((node.depth + 1) / 3)));
    const midi = Number(settings.root) + scale[degree] + octave * 12;
    return { midi, hz: 440 * Math.pow(2, (midi - 69) / 12), name: `${noteNames[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 1}` };
  }

  function buildComposition() {
    const settings = {
      n: Number(controls.n.value), tempo: Number(controls.tempo.value), root: controls.root.value,
      scale: controls.scale.value, timbre: controls.timbre.value, ambience: controls.ambience.checked,
      space: Number(controls.space.value)
    };
    const tree = fibonacciTree(settings.n);
    const nodes = flattenTree(tree);
    const step = (60 / settings.tempo) * 0.235;
    const notes = nodes.map((node, index) => {
      const pitch = pitchFor(node, settings);
      const branchPan = node.path ? (node.path.split('').reduce((sum, side) => sum + (side === 'L' ? -1 : 1), 0) / Math.max(1, node.path.length)) : 0;
      return {
        ...pitch,
        time: index * step,
        duration: Math.max(0.12, step * (node.children.length ? 1.8 : 2.3)),
        velocity: Math.max(0.045, 0.13 - node.depth * 0.008),
        pan: Math.max(-0.8, Math.min(0.8, branchPan * 0.65)),
        depth: node.depth,
        path: node.path
      };
    });
    const duration = notes.length ? notes[notes.length - 1].time + notes[notes.length - 1].duration + 0.8 : 0;
    return { settings, tree, nodes, notes, duration, fib: fibonacciValue(settings.n), leaves: countLeaves(tree) };
  }

  function assignPositions(node, width, depthGap, leafState, positions) {
    if (!node.children.length) {
      const x = ((leafState.index + 0.5) / leafState.total) * width;
      leafState.index += 1;
      positions.set(node, { x, y: 35 + node.depth * depthGap });
      return x;
    }
    const xs = node.children.map(child => assignPositions(child, width, depthGap, leafState, positions));
    const x = xs.reduce((a, b) => a + b, 0) / xs.length;
    positions.set(node, { x, y: 35 + node.depth * depthGap });
    return x;
  }

  function renderTree(data) {
    const width = Math.max(360, Math.min(1250, data.leaves * 25));
    const depthGap = Math.max(38, Math.min(57, width / (data.settings.n * 2)));
    const height = 70 + (data.settings.n - 1) * depthGap;
    const positions = new Map();
    assignPositions(data.tree, width, depthGap, { index: 0, total: data.leaves }, positions);
    const links = [];
    const nodes = [];
    data.nodes.forEach(node => {
      const p = positions.get(node);
      node.children.forEach(child => {
        const c = positions.get(child);
        links.push(`<path class="tree-link" d="M ${p.x.toFixed(1)} ${p.y + 12} C ${p.x.toFixed(1)} ${p.y + 28}, ${c.x.toFixed(1)} ${c.y - 26}, ${c.x.toFixed(1)} ${c.y - 12}"/>`);
      });
      const klass = node.depth === 0 ? 'tree-node root' : (!node.children.length ? 'tree-node leaf' : 'tree-node');
      const title = `F(${node.n}) call · depth ${node.depth} · ${node.path || 'root'}`;
      nodes.push(`<g><title>${title}</title><circle class="${klass}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="12"/><text class="tree-label" x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}">${node.n}</text></g>`);
    });
    $('tree-svg').setAttribute('viewBox', `0 0 ${width} ${height}`);
    $('tree-svg').setAttribute('aria-label', `Fibonacci call tree for F(${data.settings.n}) with ${data.nodes.length} calls and ${data.leaves} leaf calls`);
    $('tree-svg').style.setProperty('--tree-min-width', `${width}px`);
    $('tree-svg').innerHTML = `<g>${links.join('')}</g><g>${nodes.join('')}</g>`;
    $('tree-depth-label').textContent = `Depth: ${data.settings.n - 1} branch levels · ${data.nodes.length} calls`;
  }

  function formatTime(seconds) {
    const safe = Math.max(0, Math.floor(seconds || 0));
    return `${String(Math.floor(safe / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
  }

  function renderStats(data) {
    $('stat-calls').textContent = data.nodes.length.toLocaleString();
    $('stat-fib').textContent = data.fib.toLocaleString();
    $('stat-leaves').textContent = data.leaves.toLocaleString();
    $('stat-duration').textContent = `${data.duration.toFixed(1)}s`;
    $('track-title').textContent = `Fibonacci Echo · No. ${String(data.settings.n).padStart(2, '0')}`;
    const scaleName = data.settings.scale === 'pentatonic' ? 'Soft pentatonic' : data.settings.scale === 'major' ? 'Warm major' : 'Dreamy minor';
    $('track-subtitle').textContent = `${scaleName} · ${data.settings.tempo} BPM`;
    $('visualizer-time').textContent = `00:00 / ${formatTime(data.duration)}`;
    $('progress-fill').style.width = '0%';
  }

  function updateControlLabels() {
    $('fib-n-value').textContent = controls.n.value;
    $('tempo-value').textContent = controls.tempo.value;
    $('space-value').textContent = controls.space.value;
    controls.n.setAttribute('aria-valuetext', `${controls.n.value} recursion depth`);
    controls.tempo.setAttribute('aria-valuetext', `${controls.tempo.value} beats per minute`);
    controls.space.setAttribute('aria-valuetext', `${controls.space.value} percent echo`);
  }

  function generate() {
    stopPlayback();
    updateControlLabels();
    composition = buildComposition();
    currentTree = composition.tree;
    renderTree(composition);
    renderStats(composition);
    drawVisualizer(0);
    $('sound-status').textContent = 'READY';
    $('player-note').textContent = `${composition.nodes.length} recursive calls mapped to ${composition.notes.length} notes. Press play to listen.`;
    $('play-btn').textContent = '▶';
    $('play-btn').setAttribute('aria-label', 'Play composition');
  }

  function makeAudioGraph(ctx, settings, destination) {
    const master = ctx.createGain();
    master.gain.value = 0.72;
    const delay = ctx.createDelay(1.2);
    delay.delayTime.value = 0.22;
    const feedback = ctx.createGain();
    feedback.gain.value = Math.min(0.32, settings.space / 190);
    const wet = ctx.createGain();
    wet.gain.value = settings.space / 100 * 0.38;
    master.connect(destination);
    if (settings.space > 0) {
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(master);
    }
    return { master, delay, wet };
  }

  function scheduleComposition(ctx, data, destination, attachAnalyser = false) {
    const graph = makeAudioGraph(ctx, data.settings, destination);
    let analyserNode = null;
    if (attachAnalyser) {
      analyserNode = ctx.createAnalyser();
      analyserNode.fftSize = 1024;
      graph.master.disconnect();
      graph.master.connect(analyserNode);
      analyserNode.connect(destination);
      analyser = analyserNode;
      timeData = new Uint8Array(analyserNode.fftSize);
    }
    const start = ctx.currentTime + 0.08;
    if (data.settings.ambience) {
      const pad = ctx.createOscillator();
      const pad2 = ctx.createOscillator();
      const padGain = ctx.createGain();
      const padFilter = ctx.createBiquadFilter();
      pad.type = 'sine'; pad2.type = 'sine';
      const rootHz = 440 * Math.pow(2, (Number(data.settings.root) - 69) / 12);
      pad.frequency.value = rootHz / 2;
      pad2.frequency.value = rootHz * 1.5;
      const padEnd = start + data.duration;
      const padAttack = Math.min(1.5, Math.max(0.12, data.duration * 0.18));
      const padReleaseStart = Math.max(start + padAttack, padEnd - Math.min(0.8, data.duration * 0.25));
      const padReleaseEnd = Math.max(padReleaseStart + 0.06, padEnd);
      padGain.gain.setValueAtTime(0.0001, start);
      padGain.gain.linearRampToValueAtTime(0.028, start + padAttack);
      padGain.gain.setValueAtTime(0.028, padReleaseStart);
      padGain.gain.linearRampToValueAtTime(0.0001, padReleaseEnd);
      padFilter.type = 'lowpass'; padFilter.frequency.value = 720;
      pad.connect(padFilter); pad2.connect(padFilter); padFilter.connect(padGain); padGain.connect(graph.master);
      pad.start(start); pad2.start(start); pad.stop(padReleaseEnd + 0.05); pad2.stop(padReleaseEnd + 0.05);
    }
    data.notes.forEach((note, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      osc.type = data.settings.timbre === 'synth' ? 'sawtooth' : data.settings.timbre;
      osc.frequency.setValueAtTime(note.hz, start + note.time);
      gain.gain.setValueAtTime(0.0001, start + note.time);
      gain.gain.linearRampToValueAtTime(note.velocity, start + note.time + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.time + note.duration);
      if (pan) { pan.pan.value = note.pan; osc.connect(gain); gain.connect(pan); pan.connect(graph.master); }
      else { osc.connect(gain); gain.connect(graph.master); }
      if (data.settings.space > 0) gain.connect(graph.delay);
      osc.start(start + note.time);
      osc.stop(start + note.time + note.duration + 0.025);
      if (index === data.notes.length - 1) totalDuration = note.time + note.duration;
    });
    return { start, analyserNode };
  }

  async function play() {
    if (!composition) generate();
    if (isPlaying && audioContext) {
      await audioContext.suspend();
      isPlaying = false; isPaused = true;
      $('play-btn').textContent = '▶'; $('play-btn').setAttribute('aria-label', 'Resume composition');
      $('sound-status').textContent = 'PAUSED';
      $('player-note').textContent = 'Paused. Press play to continue from this point.';
      cancelAnimationFrame(animationFrame);
      return;
    }
    if (isPaused && audioContext) {
      await audioContext.resume();
      isPlaying = true; isPaused = false;
      $('play-btn').textContent = 'Ⅱ'; $('play-btn').setAttribute('aria-label', 'Pause composition');
      $('sound-status').textContent = 'PLAYING';
      tick();
      return;
    }
    stopPlayback();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) { $('player-note').textContent = 'Web Audio is not supported in this browser.'; return; }
    audioContext = new AudioCtx();
    const scheduled = scheduleComposition(audioContext, composition, audioContext.destination, true);
    startedAt = scheduled.start;
    isPlaying = true; isPaused = false;
    $('play-btn').textContent = 'Ⅱ'; $('play-btn').setAttribute('aria-label', 'Pause composition');
    $('sound-status').textContent = 'PLAYING';
    $('player-note').textContent = 'Now playing · Let the branches unfold.';
    tick();
  }

  function tick() {
    if (!audioContext || !isPlaying) return;
    const elapsed = Math.max(0, audioContext.currentTime - startedAt);
    const progress = Math.min(1, elapsed / composition.duration);
    $('progress-fill').style.width = `${progress * 100}%`;
    $('visualizer-time').textContent = `${formatTime(elapsed)} / ${formatTime(composition.duration)}`;
    drawVisualizer(progress);
    if (elapsed >= composition.duration + 0.05) {
      isPlaying = false; isPaused = false;
      $('play-btn').textContent = '▶'; $('play-btn').setAttribute('aria-label', 'Play composition');
      $('sound-status').textContent = 'COMPLETE';
      $('player-note').textContent = 'Soundscape complete. Change a setting or replay your composition.';
      audioContext.close(); audioContext = null;
      $('progress-fill').style.width = '100%';
      return;
    }
    animationFrame = requestAnimationFrame(tick);
  }

  function stopPlayback() {
    cancelAnimationFrame(animationFrame);
    if (audioContext) { const old = audioContext; audioContext = null; old.close().catch(() => {}); }
    isPlaying = false; isPaused = false; analyser = null; timeData = null;
    $('progress-fill').style.width = '0%';
    $('visualizer-time').textContent = `00:00 / ${composition ? formatTime(composition.duration) : '00:00'}`;
    $('play-btn').textContent = '▶'; $('play-btn').setAttribute('aria-label', 'Play composition');
    $('sound-status').textContent = 'READY';
    drawVisualizer(0);
  }

  function resizeVisualizer() {
    if (!canvasCtx) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvasCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawVisualizer(visualizerProgress);
  }

  function drawVisualizer(progress) {
    if (!canvasCtx) return;
    visualizerProgress = progress;
    const w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
    canvasCtx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    const minDim = Math.min(w, h);
    const phase = progress * Math.PI * 8;
    const bars = 72;
    let spectrum = null;
    if (analyser && timeData) { analyser.getByteTimeDomainData(timeData); spectrum = timeData; }
    for (let ring = 0; ring < 5; ring += 1) {
      const radius = minDim * (0.14 + ring * 0.075) + Math.sin(phase + ring * .8) * (isPlaying ? minDim * 0.02 : minDim * 0.006);
      canvasCtx.beginPath();
      canvasCtx.strokeStyle = `rgba(${ring % 2 ? '218,174,190' : '190,125,151'},${0.13 - ring * .016})`;
      canvasCtx.lineWidth = 1.3;
      canvasCtx.arc(cx, cy, radius, 0, Math.PI * 2);
      canvasCtx.stroke();
    }
    for (let i = 0; i < bars; i += 1) {
      const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
      const wave = spectrum ? Math.abs((spectrum[(i * 7) % spectrum.length] - 128) / 128) : (Math.sin(i * .45 + phase) + 1) / 2 * (isPlaying ? .9 : .28);
      const inner = minDim * 0.28;
      const outer = inner + minDim * 0.025 + wave * (isPlaying ? minDim * 0.18 : minDim * 0.08);
      canvasCtx.beginPath();
      canvasCtx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
      canvasCtx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      canvasCtx.strokeStyle = i % 3 === 0 ? 'rgba(231,207,217,.78)' : i % 2 === 0 ? 'rgba(196,132,157,.78)' : 'rgba(215,166,185,.70)';
      canvasCtx.lineWidth = 2;
      canvasCtx.stroke();
    }
    const glowRadius = minDim * 0.28;
    const glow = canvasCtx.createRadialGradient(cx, cy, 3, cx, cy, glowRadius);
    glow.addColorStop(0, 'rgba(194,125,153,.14)'); glow.addColorStop(1, 'rgba(194,125,153,0)');
    canvasCtx.fillStyle = glow; canvasCtx.fillRect(cx - glowRadius, cy - glowRadius, glowRadius * 2, glowRadius * 2);
    canvasCtx.fillStyle = 'rgba(239,225,232,.82)'; canvasCtx.font = '700 18px system-ui'; canvasCtx.textAlign = 'center'; canvasCtx.textBaseline = 'middle'; canvasCtx.fillText('F(n)', cx, cy);
  }

  function encodeWav(buffer) {
    const channels = Math.min(2, buffer.numberOfChannels);
    const sampleRate = buffer.sampleRate;
    const frames = buffer.length;
    const bytesPerSample = 2;
    const blockAlign = channels * bytesPerSample;
    const dataSize = frames * blockAlign;
    const out = new ArrayBuffer(44 + dataSize);
    const view = new DataView(out);
    const writeString = (offset, text) => { for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i)); };
    writeString(0, 'RIFF'); view.setUint32(4, 36 + dataSize, true); writeString(8, 'WAVE');
    writeString(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
    view.setUint16(22, channels, true); view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true); view.setUint16(32, blockAlign, true); view.setUint16(34, 16, true);
    writeString(36, 'data'); view.setUint32(40, dataSize, true);
    const channelData = Array.from({ length: channels }, (_, i) => buffer.getChannelData(i));
    let offset = 44;
    for (let i = 0; i < frames; i += 1) {
      for (let channel = 0; channel < channels; channel += 1) {
        const sample = Math.max(-1, Math.min(1, channelData[channel][i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += 2;
      }
    }
    return new Blob([out], { type: 'audio/wav' });
  }

  async function exportWav() {
    if (!composition) generate();
    const button = $('export-btn');
    button.disabled = true; button.textContent = 'Rendering…';
    try {
      const sampleRate = 44100;
      const frames = Math.ceil((composition.duration + 1.2) * sampleRate);
      const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!OfflineCtx) throw new Error('Offline audio rendering is not supported in this browser.');
      const offline = new OfflineCtx(2, frames, sampleRate);
      scheduleComposition(offline, composition, offline.destination, false);
      const rendered = await offline.startRendering();
      const blob = encodeWav(rendered);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `recursive-soundscape-fib-${composition.settings.n}.wav`;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      $('player-note').textContent = 'WAV exported. Your composition was rendered locally in this browser.';
    } catch (error) {
      $('player-note').textContent = error.message || 'Could not export audio in this browser.';
    } finally {
      button.disabled = false; button.textContent = '↓ Export WAV';
    }
  }

  Object.values(controls).forEach(control => control.addEventListener('input', () => {
    updateControlLabels();
    if (control === controls.n) generate();
  }));
  [controls.tempo, controls.space, controls.root, controls.scale, controls.timbre, controls.ambience].forEach(control => control.addEventListener('change', generate));
  $('generate-btn').addEventListener('click', generate);
  $('reset-btn').addEventListener('click', () => {
    controls.n.value = 7; controls.tempo.value = 82; controls.root.value = '60'; controls.scale.value = 'pentatonic';
    controls.timbre.value = 'sine'; controls.ambience.checked = true; controls.space.value = 24; generate();
  });
  $('play-btn').addEventListener('click', () => play().catch(error => { $('player-note').textContent = error.message; }));
  $('stop-btn').addEventListener('click', stopPlayback);
  $('export-btn').addEventListener('click', exportWav);
  window.addEventListener('resize', resizeVisualizer, { passive: true });
  resizeVisualizer();
  generate();
})();
