import * as T from 'three';
export function walkthrough({ canvas, stage, scene, renderer, resize, render, motion }) {
  const $ = (id) => document.getElementById(id),
    sheet = document.querySelector('.sheet'),
    runway = $('runway'),
    film = $('cinema'),
    lens = $('lens');
  const camera = new T.PerspectiveCamera(60, 1, 0.015, 600),
    V = (...args) => new T.Vector3(...args);
  const smooth = (v, a, b) => T.MathUtils.smoothstep(v, a, b);
  const cuts = [
    ['01 / Arrive', 'A signup button has stopped working.', 'Take a seat ↓'],
    ['02 / Your desk', 'It works on desktop. What about a phone?', 'Look left ↓'],
    ['03 / The laptop', 'Try the mobile build.', 'Run demo ↓'],
  ];
  const keyframes = [0.34, 0.64, 1];
  let lastFrame = 0,
    progress = 0,
    chapter = -1,
    active = false,
    request = 0;
  const local =
    ['file:'].includes(location.protocol) ||
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const lesson = local
    ? '../coding-agent-cookbook/'
    : 'https://codewithimanshu.github.io/coding-agent-cookbook/';
  const frame = $('trialDemo'),
    task = $('task'),
    action = $('action');
  let state = 0;
  const steps = [
    ['Try the button.', 'Tap Start free trial on the phone. Watch what happens.', 'Show me a hint'],
    [
      'Your tap went missing.',
      'A transparent layer sits above the button. Let’s see exactly where it is.',
      'Reveal the layer',
    ],
    [
      'There’s the culprit.',
      'The striped decoration catches taps. Set pointer-events to none on that layer so taps reach the button underneath.',
      'Apply CSS fix',
    ],
    [
      'Prove it works.',
      'Tap Start free trial again. This time you should reach the signup screen.',
      'Restart exercise',
    ],
    [
      'You fixed it.',
      'The tap reached the button and opened signup. Now see how to test it at three phone widths and desktop.',
      'Explore projects',
    ],
  ];
  function show(n) {
    state = n;
    $('step').textContent = n === 4 ? '04 / Verified' : '04 / Debugging · ' + (n + 1) + ' of 4';
    [task.textContent, $('feedback').textContent, action.textContent] = steps[n];
  }
  let slowLoad;
  function load(fixed) {
    clearTimeout(slowLoad);
    frame.inert = true;
    action.disabled = true;
    slowLoad = setTimeout(() => {
      $('feedback').textContent = 'Still loading. Open the full lesson below or retry here.';
      action.textContent = 'Retry';
      action.disabled = false;
    }, 15000);
    frame.src = lesson + 'debugging/mobile-signup/' + (fixed ? 'solution' : 'starter') + '/index.html';
    show(fixed ? 3 : 0);
    $('feedback').textContent = 'Loading the phone preview…';
  }
  function inspect(on) {
    frame.contentWindow.postMessage({ inspect: on }, '*');
  }
  window.addEventListener('message', (e) => {
    if (e.source !== frame.contentWindow || e.data?.lesson !== 'mobile-signup') return;
    if (e.data.status === 'ready' && frame.inert) {
      clearTimeout(slowLoad);
      frame.inert = false;
      action.disabled = false;
      show(state);
    }
    if (e.data.status === 'blocked' && state < 2) show(1);
    if (e.data.status === 'opened') {
      if (state === 3) show(4);
      else {
        load(false);
        $('feedback').textContent = 'The keyboard works. Try a tap or click to reproduce the problem.';
      }
    }
    if (e.data.status === 'ready' && state === 4) show(3);
  });
  action.onclick = () => {
    if (frame.inert) return load(state === 3);
    if (state === 0 || state === 1) {
      inspect(true);
      show(2);
    } else if (state === 2) load(true);
    else if (state === 3) load(false);
    else film.querySelector('[data-open="index"]').click();
  };
  frame.onload = () => {
    if (state === 2) inspect(true);
  };
  $('exercise').querySelector('a').href = lesson + 'index.html';
  const offset = () => Math.max(0, sheet.offsetHeight - innerHeight);
  const length = () => Math.max(1, document.documentElement.scrollHeight - innerHeight - offset());
  function go(v) {
    window.scrollTo({
      top: v ? offset() + length() * v : 0,
      behavior: motion.matches ? 'instant' : 'smooth',
    });
  }
  $('enter').onclick = () => go(0.34);
  $('exitTour').onclick = () => go(0);
  $('advance').onclick = () => go(keyframes[chapter] || 1);
  $('screenKey').onclick = () => go(1);
  document.addEventListener('keydown', (e) => {
    if (!active || $('drawer').open) return;
    if (e.key === 'Escape') go(0);
    if (e.key === 'ArrowRight') go(keyframes[chapter] || 1);
    if (e.key === 'ArrowLeft') go(chapter <= 1 ? 0 : keyframes[chapter - 2]);
  });
  function draw(ortho) {
    const w = lens.clientWidth,
      h = lens.clientHeight,
      rect = stage.getBoundingClientRect();
    const t = motion.matches ? [0.19, 0.34, 0.64, 1][chapter] : progress;
    const a = smooth(t, 0, 0.33),
      b = smooth(t, 0.36, 0.64),
      c = smooth(t, 0.69, 0.94);
    const aspect = w / h,
      span = ((ortho.top - ortho.bottom) * h) / rect.height;
    const center = V((ortho.right + ortho.left) / 2, (ortho.top + ortho.bottom) / 2, -25).applyMatrix4(
      ortho.matrixWorld,
    );
    const dir = ortho.position.clone().normalize();
    const seat = V(0.14, 2.96, 0.56),
      laptop = V(-1.51, 2.57, -0.108),
      screen = V(-1.963, 2.274, -1.718);
    const focus = center.lerp(V(-0.48, 2.46, -1.93), a).lerp(screen, b);
    const eye = seat
      .clone()
      .lerp(laptop, b)
      .lerp(V(-1.78, 2.4, -1.06), c);
    const delta = eye.sub(focus),
      dist = delta.length();
    const d = 1 / ((1 - a) / 170 + a / dist);
    camera.position.copy(focus).addScaledVector(dir.lerp(delta.normalize(), a).normalize(), d);
    camera.lookAt(focus);
    const endSpan = T.MathUtils.lerp(Math.max(3.25, 3.68 / aspect), Math.max(1.54, 1.94 / aspect), b);
    const scale = T.MathUtils.lerp(span, T.MathUtils.lerp(endSpan, 0.65, c), a);
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(scale / (2 * d)));
    camera.setViewOffset(
      w,
      h,
      (w / 2 - rect.left - rect.width / 2) * (1 - a),
      (h / 2 - rect.top - rect.height / 2) * (1 - a),
      w,
      h,
    );
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function update(now) {
    request = 0;
    const target = T.MathUtils.clamp((scrollY - offset()) / length(), 0, 1);
    // Ease discrete wheel ticks while following trackpad gestures at native speed.
    const dt = lastFrame ? Math.min(90, now - lastFrame) : 16;
    lastFrame = now;
    if (motion.matches || Math.abs(target - progress) < 0.0006) {
      progress = target;
      lastFrame = 0;
    } else {
      progress += (target - progress) * (1 - Math.exp(-dt / 62));
      queue();
    }
    if (progress <= 0.0001) {
      if (active) {
        active = false;
        stage.prepend(canvas);
        film.hidden = true;
        sheet.inert = false;
        sheet.style.opacity = '';
        resize();
        chapter = -1;
      }
      return;
    }
    if (!active) {
      active = true;
      film.hidden = false;
      lens.append(canvas);
      sheet.inert = true;
    }
    const intro = smooth(progress, 0, 0.145);
    sheet.style.opacity = 1 - intro;
    film.style.setProperty('--fade', intro);
    $('ticks').style.setProperty('--amount', progress * 100 + '%');
    const next = progress < 0.28 ? 0 : progress < 0.575 ? 1 : progress < 0.89 ? 2 : 3;
    if (next !== chapter) {
      chapter = next;
      film.dataset.cut = chapter;
      $('exercise').hidden = chapter !== 3;
      $('guide').hidden = chapter === 3;
      $('screenKey').hidden = chapter !== 2;
      if (chapter !== 3)
        [$('chapter').textContent, $('cue').textContent, $('advance').textContent] = cuts[chapter];
      if (chapter >= 1 && !frame.hasAttribute('src')) load(false);
    }
    if (
      renderer.domElement.width !== Math.floor(lens.clientWidth * renderer.getPixelRatio()) ||
      renderer.domElement.height !== Math.floor(lens.clientHeight * renderer.getPixelRatio())
    ) {
      renderer.setPixelRatio(
        Math.min(devicePixelRatio, 1.65, 1800 / Math.max(lens.clientWidth, lens.clientHeight)),
      );
      renderer.setSize(lens.clientWidth, lens.clientHeight, false);
    }
    render();
  }
  function queue() {
    if (!request) request = requestAnimationFrame(update);
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  runway.hidden = false;
  document.body.classList.add('story');
  new ResizeObserver(() => {
    sheet.style.top = -offset() + 'px';
    queue();
  }).observe(sheet);
  queue();
  return {
    get active() {
      return active;
    },
    draw,
  };
}
