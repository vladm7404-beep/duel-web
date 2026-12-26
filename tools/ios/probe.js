// Проверка в симуляторе: модель, картинка, лабиринт. В настоящую сборку не попадает.
localStorage.setItem('duel.safe', '1'); localStorage.setItem('duel.lang', 'ru');
addEventListener('load', async () => {
  const out = {}, wait = ms => new Promise(r => setTimeout(r, ms)), box = document.createElement('pre'); box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99;margin:0;background:#000c;color:#d6ff2e;font:12px monospace;white-space:pre-wrap;padding:8px 8px 30px;pointer-events:none'; document.body.append(box);
  const show = () => box.textContent = JSON.stringify(out, null, 1); addEventListener('error', e => { out.err = String(e.message); show(); }); addEventListener('unhandledrejection', e => { out.rej = String(e.reason); show(); });
  out.origin = location.origin; out.secure = isSecureContext; out.camera = !!navigator.mediaDevices?.getUserMedia; out.rtc = !!window.RTCPeerConnection; out.peer = !!window.Peer; out.motion = typeof DeviceOrientationEvent; show();
  for (let i = 0; i < 40 && !window.duel?.info.model; i++) await wait(1000); out.model = !!window.duel?.info.model; show();
  try {
    const v = await import('./vendor/vision_bundle.js'), f = await v.FilesetResolver.forVisionTasks('./vendor/wasm'), m = await v.PoseLandmarker.createFromOptions(f, { baseOptions: { modelAssetPath: './vendor/pose.task', delegate: 'CPU' }, runningMode: 'IMAGE' }), i = new Image(); i.src = 'person.jpg'; await i.decode(); out.people = m.detect(i).landmarks.length;
  } catch (e) { out.vision = String(e); } show();
  out.app = !!window.Capacitor?.isNativePlatform?.(); for (const [n, f] of [['Haptics', p => p.impact({ style: 'HEAVY' })], ['KeepAwake', p => p.keepAwake()], ['Share', p => p.canShare()]]) out[n] = await Promise.race([Promise.resolve().then(() => f(window.Capacitor.Plugins[n])).then(() => 'есть', e => 'ошибка ' + e), wait(4000).then(() => 'молчит')]); show();
  try { const p = new window.Peer(); out.net = await Promise.race([new Promise(r => { p.on('open', () => r('служба на связи')); p.on('error', e => r('ошибка ' + e.type)); }), wait(12000).then(() => 'нет ответа')]); p.destroy(); } catch (e) { out.net = String(e); } show();
  const click = t => [...document.querySelectorAll('button')].find(b => b.offsetParent && b.textContent.startsWith(t))?.click(); click('Лабиринт'); await wait(800); click('Начать'); await wait(1500); out.maze = window.duel.maze?.state; let n = 0; const t = performance.now(); await new Promise(r => { const f = () => ++n < 120 ? requestAnimationFrame(f) : r(); f(); }); out.fps = Math.round(120000 / (performance.now() - t)); out.sounds = window.duel.info.sounds; out.done = true; show();
});
