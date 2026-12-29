// athar: the project in front, and the trace it leaves behind it. Raw WebGL2, no library.
// Every sheet chases its own place on the ribbon; the further back, the later it answers. So the trail is made by movement.
function Athar(cv, o = {}) {
  const gl = cv.getContext('webgl2', {antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance'});
  if (!gl) return null;
  const D = 1700, N = o.n || 64, F = 11; // camera distance in px, sheets, numbers in one pose
  const VS = `#version 300 es
in vec2 d,s;in vec2 zk;in vec4 a,b,c,e;uniform vec2 S;uniform float T;
out vec2 l;out vec3 n;flat out vec4 fb,fc,fe;flat out float cap;out float zz;
mat3 R(vec3 r){vec3 k=cos(r),q=sin(r);return mat3(k.z,q.z,0,-q.z,k.z,0,0,0,1)*mat3(k.y,0,-q.y,0,1,0,q.y,0,k.y)*mat3(1,0,0,0,k.x,q.x,0,-q.x,k.x);}
void main(){vec2 h=vec2(b.z,b.w)*.5;float r=min(c.x,min(h.x,h.y));vec2 p=s*(h-r)+d*r;mat3 M=R(vec3(a.w,b.x,b.y));
vec3 w=a.xyz+M*vec3(p,zk.x*T*.5);l=p;cap=zk.y;n=M*(zk.y>.5?vec3(0,0,zk.x):vec3(d,0));fb=b;fc=c;fe=e;float z=${D}.-w.z;zz=w.z;
float f=6000.,g=200.;gl_Position=vec4(w.x*2./S.x,-w.y*2./S.y,((f+g)/(f-g)*z-2.*f*g/(f-g))/${D}.,z/${D}.);}`;
  const FS = `#version 300 es
precision highp float;in vec2 l;in vec3 n;flat in vec4 fb,fc,fe;flat in float cap;in float zz;out vec4 O;
uniform float P,mx,sh;uniform sampler2D A,B;uniform vec4 ua,ub;
float box(vec2 p,vec2 h,float r){r=min(r,min(h.x,h.y));vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec3 N=normalize(n);if(N.z<0.)N=-N;float k=dot(N,normalize(vec3(-.42,-.62,.72)));
if(P>.5){vec2 uv=l/vec2(fb.z,fb.w)+.5;vec3 t=mix(texture(A,uv*ua.xy+ua.zw).rgb,texture(B,uv*ub.xy+ub.zw).rgb,mx);
if(cap<.5)t=vec3(.97,.95,.92);O=vec4(t*(.9+.14*k),1);return;}
float u=fc.y;vec3 c=mix(vec3(1.,.37,.22),vec3(1.,.5,.36),smoothstep(.0,.5,u));c=mix(c,vec3(1.,.74,.65),smoothstep(.45,1.,u));
float g=.86+.24*k;
if(cap>.5){float q=cos(-fe.x),w=sin(-fe.x);vec2 p=l-fc.zw;p=vec2(p.x*q-p.y*w,p.x*w+p.y*q);float s=box(p,fe.yz*.5,fe.w);g*=1.-.34*exp(-max(s,0.)/7.);}else{c=mix(c,vec3(1.,.93,.89),.5);g=1.;}g=max(g,.9);
c*=mix(vec3(1.),vec3(g),vec3(.55,1.,1.05));O=vec4(c,1);}`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const U = k => gl.getUniformLocation(pr, k), un = {S: U('S'), T: U('T'), P: U('P'), mx: U('mx'), A: U('A'), B: U('B'), ua: U('ua'), ub: U('ub')};
  // one rounded sheet: two caps and an edge
  const V = [], ring = []; const K = 26;
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([x, y], q) => { for (let i = 0; i <= K; i++) { const t = (q + i / K) * Math.PI / 2; ring.push([Math.cos(t), Math.sin(t), x, y]); } });
  ring.forEach((p, i) => { const m = ring[(i + 1) % ring.length]; for (const z of [1, -1]) V.push(0, 0, 0, 0, z, 1, ...p, z, 1, ...m, z, 1); V.push(...p, 1, 0, ...m, 1, 0, ...m, -1, 0, ...p, 1, 0, ...m, -1, 0, ...p, -1, 0); });
  const nv = V.length / 6, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  const at = (k, n, st, of, dv) => { const i = gl.getAttribLocation(pr, k); if (i < 0) return; gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, of); gl.vertexAttribDivisor(i, dv); };
  at('d', 2, 24, 0, 0); at('s', 2, 24, 8, 0); at('zk', 2, 24, 16, 0);
  const I = new Float32Array(N * 16), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, I.byteLength, gl.DYNAMIC_DRAW);
  ['a', 'b', 'c', 'e'].forEach((k, i) => at(k, 4, 64, i * 16, 1));
  gl.enable(gl.DEPTH_TEST); gl.uniform1i(un.A, 0); gl.uniform1i(un.B, 1);

  const X = new Float32Array(N * F), Vv = new Float32Array(N * F), G = new Float32Array(N * F);
  let slow = 0, W = 1, H = 1, comp = null, raf = 0, last = 0, on = true, amp = 0, wt = 0, born = false, lead = o.lead !== false;
  const pt = {x: 0, y: 0, tx: 0, ty: 0}, dr = {x: 0, y: 0}, st = {v: 0, nud: 0};
  const bz = (p, t) => { const m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t; return [0, 1, 2].map(i => a * p[0][i] + b * p[1][i] + c * p[2][i] + d * p[3][i]); };
  const aim = () => {
    const c = comp, P = [[0, 0, 0], ...c.path];
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), t = Math.pow(u, c.e || 1.12), q = bz(P, t), g = i * F, s = 1 + (c.s - 1) * Math.pow(u, c.se || .8), near = Math.pow(1 - u, 2);
      const wv = amp * Math.sin(u * 9 - wt * 2.1) * u;
      G[g] = c.x + q[0] + dr.x * near + pt.x * 16 * near + wv * (c.wx ?? .25) * 60;
      G[g + 1] = c.y + q[1] + dr.y * near + pt.y * 10 * near + st.nud * (1 - u * .6) + st.v * u * .55 + wv * 60;
      G[g + 2] = q[2] - i * (c.gap || 3);
      G[g + 3] = c.rx + (c.tw[0]) * t - pt.y * .16 * (1 - u * .4) - dr.y * .0007;
      G[g + 4] = c.ry + (c.tw[1]) * t + pt.x * .22 * (1 - u * .4) + dr.x * .0011;
      G[g + 5] = c.rz + (c.tw[2]) * t + wv * .12 + dr.x * .00025 * near;
      G[g + 6] = c.w * s; G[g + 7] = c.h * s; G[g + 8] = c.r * s; G[g + 9] = 0; G[g + 10] = 0;
    }
  };
  const step = dt => {
    pt.x += (pt.tx - pt.x) * Math.min(1, dt * 7); pt.y += (pt.ty - pt.y) * Math.min(1, dt * 7);
    amp *= Math.exp(-dt * .45); st.v *= Math.exp(-dt * 5); wt += dt; aim(); let en = 0;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), w = (lead || i ? 10.5 : 10.5) * (1 - u) + 4.2 * u, g = i * F, w2 = w * w, zt = 2 * w * (i ? .92 : .86);
      for (let j = 0; j < 9; j++) { const k = g + j, f = (G[k] - X[k]) * w2 - Vv[k] * zt; Vv[k] += f * dt; X[k] += Vv[k] * dt; en = Math.max(en, Math.abs(Vv[k]) * (j > 2 && j < 6 ? 300 : 1)); }
    }
    return en;
  };
  const tx = {}, unit = [null, null]; let fx = {A: null, B: null, m: 1, t: 0, d: .5};
  const cover = (t, w, h) => { const r = w / h, q = t.w / t.h; let sx = 1, sy = 1; if (t.crop) { sx = t.crop[2]; sy = t.crop[3]; return [sx, sy, t.crop[0], t.crop[1]]; } if (q > r) sx = r / q; else sy = q / r; return [sx, sy, (1 - sx) / 2, (1 - sy) * (t.pan || 0)]; };
  const up = t => { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t.g); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.src); if (!t.vid) gl.generateMipmap(gl.TEXTURE_2D); };
  const draw = () => {
    for (let i = 0; i < N; i++) {
      const g = i * F, k = i * 16, p = Math.max(0, i - 1) * F;
      I[k] = X[g]; I[k + 1] = X[g + 1]; I[k + 2] = X[g + 2]; I[k + 3] = X[g + 3]; I[k + 4] = X[g + 4]; I[k + 5] = X[g + 5]; I[k + 6] = Math.max(1, X[g + 6]); I[k + 7] = Math.max(1, X[g + 7]); I[k + 8] = Math.max(0, X[g + 8]); I[k + 9] = i / (N - 1);
      const a = X[g + 5], dx = X[p] - X[g], dy = X[p + 1] - X[g + 1]; I[k + 10] = dx * Math.cos(a) + dy * Math.sin(a); I[k + 11] = -dx * Math.sin(a) + dy * Math.cos(a);
      I[k + 12] = X[p + 5] - a; I[k + 13] = X[p + 6]; I[k + 14] = X[p + 7]; I[k + 15] = X[p + 8];
    }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(pr); gl.bindVertexArray(vao);
    gl.uniform2f(un.S, W, H); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, I);
    gl.uniform1f(un.P, 0); gl.uniform1f(un.T, 2.6); gl.drawArraysInstanced(gl.TRIANGLES, 0, nv, N);
    if (lead && fx.B) { // the project itself, first sheet with a picture on it
      const A = fx.A || fx.B, B = fx.B, w = X[6], h = X[7];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.g); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.g);
      gl.uniform4f(un.ua, ...cover(A, w, h)); gl.uniform4f(un.ub, ...cover(B, w, h)); gl.uniform1f(un.mx, fx.m);
      gl.uniform1f(un.P, 1); gl.uniform1f(un.T, 5); gl.depthFunc(gl.ALWAYS); gl.drawArraysInstanced(gl.TRIANGLES, 0, nv, 1); gl.depthFunc(gl.LESS);
    }
  };
  const A = {
    N, live: null, // live(t): the current work moving in its own way; returns true while it has more to do
    size() { const r = cv.getBoundingClientRect(); W = cv.clientWidth || r.width || 1; H = cv.clientHeight || r.height || 1; const q = Math.min(devicePixelRatio || 1, o.dpr || 2, Math.max(1, Math.sqrt(3.4e6 / (W * H)))); const w = Math.round(W * q), h = Math.round(H * q); if (cv.width != w || cv.height != h) { cv.width = w; cv.height = h; } A.W = W; A.H = H; A.wake(); },
    to(c, now) { comp = c; aim(); if (!born || now) { const e = (N - 1) * F; for (let i = 0; i < N; i++) for (let j = 0; j < F; j++) { X[i * F + j] = now ? G[i * F + j] : G[e + j]; Vv[i * F + j] = 0; } born = true; } amp = Math.max(amp, now ? 0 : .55); A.wake(); },
    tex(id, src, q = {}) { const t = tx[id] = {g: gl.createTexture(), src, w: src.videoWidth || src.naturalWidth || src.width, h: src.videoHeight || src.naturalHeight || src.height, vid: src.tagName == 'VIDEO', ...q}; up(t); const a = gl.TEXTURE_2D; gl.texParameteri(a, gl.TEXTURE_MIN_FILTER, t.vid ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(a, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(a, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(a, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an && !t.vid) gl.texParameterf(a, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; },
    has: id => !!tx[id], get: id => tx[id],
    show(id, d = .45) { const t = tx[id]; if (!t || fx.B == t) return; fx = {A: fx.m > .5 ? fx.B : fx.A, B: t, m: fx.B ? 0 : 1, t: 0, d}; A.wake(); },
    point(x, y) { pt.tx = x; pt.ty = y; amp = Math.max(amp, .22); A.wake(); },
    drag(x, y) { dr.x = x; dr.y = y; amp = Math.max(amp, .5); A.wake(); },
    scroll(v, nud) { st.v = Math.max(-260, Math.min(260, st.v + v)); st.nud = nud; amp = Math.max(amp, .3); A.wake(); },
    run(v) { on = v; if (v) A.wake(); },
    wake() { if (!raf && on && comp) { last = 0; raf = requestAnimationFrame(tick); } },
    tail: () => [Math.round(X[(N - 1) * F]), Math.round(X[(N - 1) * F + 1])],
    lead: () => ({x: X[0] + W / 2, y: X[1] + H / 2, w: X[6], h: X[7], r: X[8]}),
    still() { for (let i = 0; i < 400; i++) step(1 / 120); draw(); },
  };
  const tick = t => {
    raf = 0; if (!on) return; if (last && t - last < 180) { slow = Math.max(0, slow + (t - last > 30 ? 1 : -.5)); if (slow > 18 && (o.dpr || 2) > 1) { o.dpr = Math.max(1, Math.min(devicePixelRatio || 1, o.dpr || 2) * .7); slow = 0; const l = last; raf = 1; A.size(); raf = 0; last = l; } } let dt = last ? Math.min(t - last > 180 ? 1 : .05, (t - last) / 1000) : 1 / 60; last = t; let en = 0; const n = Math.ceil(dt / .009); for (let i = 0; i < n; i++) en = step(dt / n);
    if (fx.m < 1) { fx.t += dt; const x = Math.min(1, fx.t / fx.d); fx.m = x * x * (3 - 2 * x); }
    const more = A.live && A.live(dt); if (fx.B && fx.B.vid && fx.B.src.readyState > 1 && !fx.B.src.paused) up(fx.B);
    draw(); o.pose && o.pose(A.lead());
    if (en > .6 || amp > .02 || more || fx.m < 1 || (fx.B && fx.B.vid && !fx.B.src.paused)) raf = requestAnimationFrame(tick);
  };
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; o.lost && o.lost(); });
  A.size(); return A;
}
// where the project stands and how its trace runs, for each work and each screen
function COMPS(W, H, T = []) { // T: where the words of each scene end (phone: from the top, wide: their width)
  const ph = W < 700, c = Math.min(W - (ph ? 40 : 96), 1160), L = -c / 2, R = c / 2, f = (w, h) => { const k = Math.min(1, (ph ? H * .46 : H * .66) / h); return [w * k, h * k]; };
  const P = (...a) => a.map(([x, y, z], i) => [x * (ph ? .5 : i < 2 ? Math.min(1, c / 1160) : W / 1456), y * (ph ? .62 : H / 800), z * (ph ? .6 : 1)]);
  const at = (side, w, h, q) => ph ? {x: q.px ?? 0, y: H * (q.py ?? .19), w, h} : {x: side == 'l' ? L + w / 2 + (q.dx || 0) : R - w / 2 - (q.dx || 0), y: q.dy || 0, w, h};
  let n = 0; // keep the project inside the room its words leave
  const fit = (side, [w, h], q) => {
    const t = T[n++]; if (!t) return {};
    if (ph) { const top = t + 22, bot = H - 78, k = Math.min(1, (bot - top) / (h * 1.05)); return {w: w * k, h: h * k, x: 0, y: (top + bot) / 2 - H / 2}; }
    const room = c - t - 44 - (q.air || 0) * Math.min(1, c / 1160), k = Math.min(1, room / (w * 1.04), (H - 170) / (h * 1.04)), v = w * k, dx = Math.min(q.dx || 0, room - v);
    return {w: v, h: h * k, x: side == 'l' ? L + v / 2 + dx : R - v / 2 - dx};
  };
  const mk = (side, dim, q) => ({...at(side, ...dim, q), rx: 0, ry: 0, rz: 0, s: .3, tw: [0, 0, 0], ...q, ...fit(side, dim, q)});
  const wide = Math.min(c * .56, 760);
  return [
    // the page, and the ribbon it pulled in from below
    mk('l', f(ph ? c : wide, (ph ? c : wide) * .625), {air: 84, r: 14, dy: 14, py: .2, ry: .07, path: P([200, -190, -120], [500, 330, -300], [-900, 760, -500]), tw: [.1, .25, 2.2], s: .42, e: 1}),
    // a full site: the page leans back so its length shows
    mk('l', f(ph ? c * .8 : wide * .84, (ph ? c * .8 : wide * .84) * .93), {r: 12, dy: 0, dx: 60, py: .19, ry: .2, rx: .05, rz: -.02, path: P([-260, -260, -120], [-420, 420, -260], [1500, 620, -560]), tw: [.1, -.3, -2.3], s: .5, e: 1}),
    // one page in the hand
    mk('r', f(300, 600), {r: 34, dx: 300, py: .19, ry: -.26, rz: .05, path: P([240, -190, -120], [480, 420, -300], [1100, -120, -620]), tw: [.1, .5, 1.5], s: .7, e: 1}),
    // the family gathers round one name
    mk('l', f(560, 560), {r: 400, dx: 40, py: .19, ry: .12, path: P([-240, -200, -140], [-620, 420, -260], [900, 840, -700]), tw: [.5, -.9, .4], s: .6, e: 1}),
    // a slide on its way to the screen
    mk('r', f(ph ? c : wide, (ph ? c : wide) * .5625), {r: 12, dy: 0, py: .19, ry: -.16, rx: .04, path: P([220, -220, -120], [460, 460, -260], [-1500, 520, -620]), tw: [.1, .4, -2.2], s: .5, e: 1}),
    // a frame of film: the sheets are its other frames
    mk('l', f(340, 604), {r: 20, dx: 200, py: .19, ry: .3, path: P([-150, 10, -160], [-420, -140, -420], [-1100, -240, -700]), tw: [.05, -.5, -.5], s: .9, gap: 5, e: 1}),
  ];
}
// the scene: one project in front, the visitor scrolls and it becomes the next one
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, S = $('.stage'), T = $('.sp .trace'), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // a page that does not take part in the transition is not an error
  for (const n of ['pageswap', 'pagereveal']) addEventListener(n, e => { const v = e.viewTransition, to = e.activation && e.activation.entry && e.activation.entry.url; if (v && n == 'pageswap' && !/(index|home|service-\d)\.html|\/$/.test((to || '').split(/[?#]/)[0])) v.skipTransition(); if (v) for (const p of [v.ready, v.finished, v.updateCallbackDone]) p && p.catch(() => {}); });
  addEventListener('unhandledrejection', e => { if (/transition/i.test(e.reason && e.reason.message || '')) e.preventDefault(); });
  const img = u => new Promise((r, j) => { const i = new Image(); i.decoding = 'async'; i.onload = () => Promise.race([i.decode ? i.decode().catch(() => {}) : 0, new Promise(q => setTimeout(q, 400))]).then(() => r(i)); i.onerror = j; i.src = u; });

  if (S && S.classList.contains('live')) {
    const cv = $('canvas', S), tx = $$('.tx', S), nav = $$('.dots button', S), hit = $('.hit', S), bgs = $('.bgs', S), pin = $('.pin', S);
    const BG = ['#ADC5E8', '#EBDAC8', '#FFC9B8', '#17453A', '#FFB800', '#2B160C'], DARK = [0, 0, 0, 1, 0, 1], big = innerWidth > 700;
    const off = () => { S.classList.remove('live'); };
    let A; try { A = Athar(cv, {pose, lost: off, n: big ? 64 : 52}); } catch (e) { console.warn(e); } if (!A) { off(); return; }
    let k = -1, C = [], t = 0, seen = 0;
    // each work moves the way that kind of work moves
    const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    const load = [
      () => img('i/reem.webp').then(i => A.tex('p0', i)),
      () => Promise.all(['i/reem-q1.webp', 'i/reem-q2.webp', 'i/reem-q3.webp', 'i/reem-q4.webp'].map((n, j) => img(n).then(i => A.tex('p1' + (j || ''), i)))),
      () => Promise.all(['i/badr-m-home.webp', 'i/badr-m-work.webp', 'i/badr-m-learn.webp'].map((n, j) => img(n).then(i => A.tex('p2' + (j || ''), i)))),
      () => Promise.all(['i/tree-m.webp', 'i/tree-mk.webp'].map((n, j) => img(n).then(i => A.tex('p3' + (j || ''), i, {crop: j ? [0, .1, 1, .8205] : [0, .285, 1, .5]})))),
      () => Promise.all([1, 3, 4, 6].map((n, j) => img(`i/madar-${n}.webp`).then(i => A.tex('p4' + (j || ''), i)))),
      () => img('i/qahwa-p.webp').then(i => { A.tex('p5', i); const v = document.createElement('video'); Object.assign(v, {muted: true, loop: true, playsInline: true, preload: 'auto', src: 'i/qahwa-s.mp4'}); const on = at => { if (at < .8 || at > 15) return; if (!A.has('p5v')) A.tex('p5v', v); if (k == 5) A.show('p5v', .3); }; if (v.requestVideoFrameCallback) { const fr = (n, m) => { on(m.mediaTime); v.requestVideoFrameCallback(fr); }; v.requestVideoFrameCallback(fr); } else v.ontimeupdate = () => on(v.currentTime); film = v; if (k == 5) v.play().catch(() => {}); }),
    ], got = {}; let film = null;
    const need = i => got[i] ??= load[i] ? load[i]().then(() => { if (k == i) { A.show('p' + i, .35); t = 0; } }) : 0;
    const turns = (ids, hold) => { const n = Math.floor(t / hold); if (n <= ids.length) A.show(ids[n % ids.length], .5); return n <= ids.length; };
    const live = {
      1: () => A.has('p13') && turns(['p1', 'p11', 'p12', 'p13'], 1.3),
      2: () => A.has('p22') && turns(['p2', 'p21', 'p22'], 1.7),
      3: () => A.has('p31') && turns(['p3', 'p31', 'p31'], 1.5),
      4: () => A.has('p43') && turns(['p4', 'p41', 'p42', 'p43'], 1.6),
    };
    A.live = dt => { t += dt; return live[k] ? live[k]() : false; };
    let box = null;
    function pose(p) { box = p; hit.style.cssText = `width:${p.w}px;height:${p.h}px;border-radius:${Math.min(p.r, p.w / 2, p.h / 2)}px;transform:translate(${p.x - p.w / 2}px,${p.y - p.h / 2}px)`; }
    // the ground of the next work opens out of the project itself
    const ground = (i, now) => {
      if (now || !box) { bgs.innerHTML = ''; bgs.style.background = BG[i]; return; }
      const d = document.createElement('i'), W = pin.clientWidth, H = pin.clientHeight, q = C[i], p = {x: W / 2 + q.x, y: H / 2 + q.y, w: q.w * .5, h: q.h * .5, r: q.r}; d.style.background = BG[i]; bgs.append(d);
      const a = d.animate([{clipPath: `inset(${p.y - p.h / 2 + 8}px ${W - p.x - p.w / 2 + 8}px ${H - p.y - p.h / 2 + 8}px ${p.x - p.w / 2 + 8}px round ${Math.min(p.r, p.w / 2)}px)`}, {clipPath: 'inset(0px 0px 0px 0px round 0px)'}], {duration: 640, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'both'});
      a.onfinish = () => { bgs.style.background = BG[i]; while (bgs.firstChild && bgs.firstChild != d) bgs.firstChild.remove(); d.remove(); };
    };
    const go = (i, now) => {
      if (i == k) return; const was = k; k = i; t = 0;
      need(i).catch(() => {}); if (i < 5) need(i + 1).catch(() => {});
      const p = A.get('p' + i); if (p) { A.show('p' + i, .32); }
      if (film) i == 5 ? film.play().catch(() => {}) : film.pause();
      A.to(C[i], now); if (was >= 0) ground(i, now); else ground(i, 1);
      tx.forEach((e, j) => { e.classList.toggle('on', j == i); e.classList.toggle('up', j < i); });
      nav.forEach((b, j) => b.setAttribute('aria-current', j + 1 == i)); S.classList.toggle('dk', !!DARK[i]); S.dataset.k = i;
      if (i) { hit.href = $('a', tx[i]).getAttribute('href'); hit.hidden = false; } else { hit.href = 'service-0.html'; }
    };
    const stepH = () => S.offsetHeight > innerHeight ? (S.offsetHeight - pin.offsetHeight) / 5 : 1;
    let ly = scrollY;
    const read = now => { const y = scrollY - S.offsetTop, f = clamp(y / stepH(), 0, 5), i = Math.round(f); go(i, now); if (!now) A.scroll((ly - scrollY) * .5, (i - f) * 46); ly = scrollY; };
    const lay = () => { A.size(); const ph = A.W < 700; C = COMPS(A.W, A.H, [$('.t0', S), ...$$('.arts .tx', S)].map(e => ph ? e.offsetTop + e.offsetHeight : e.offsetWidth)); };
    lay(); let w0 = innerWidth;
    need(0).then(() => { read(seen++ > 0); S.classList.add('in'); addEventListener('scroll', () => read(), {passive: true}); }, off);
    addEventListener('resize', () => { if (innerWidth == w0 && innerWidth < 700) return; w0 = innerWidth; lay(); if (k >= 0) { A.to(C[k]); } });
    new IntersectionObserver(e => { A.run(e.at(-1).isIntersecting); if (film && !e.at(-1).isIntersecting) film.pause(); else if (film && k == 5) film.play().catch(() => {}); }).observe(pin);
    // jump to a work, by name or by keyboard
    const to = i => scrollTo({top: S.offsetTop + stepH() * i, behavior: 'smooth'});
    nav.forEach((b, i) => b.onclick = () => to(i + 1));
    tx.forEach((e, i) => e.addEventListener('focusin', () => { if (i != k && e.matches(':focus-within') && $(':focus-visible', e)) to(i); }));
    // the project can be held and swung; the trail follows
    let d = null, moved = 0;
    pin.addEventListener('pointermove', e => { if (d) { const x = e.clientX - d.x, y = e.pointerType == 'mouse' ? e.clientY - d.y : 0; moved = Math.max(moved, Math.hypot(x, y)); const q = v => 190 * Math.tanh(v / 260); A.drag(q(x), q(y)); } else if (e.pointerType == 'mouse') A.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); });
    hit.addEventListener('pointerdown', e => { d = {x: e.clientX, y: e.clientY}; moved = 0; if (e.pointerType == 'mouse') hit.setPointerCapture(e.pointerId); S.classList.add('held'); });
    const drop = () => { if (d) { d = null; A.drag(0, 0); S.classList.remove('held'); } };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => hit.addEventListener(n, drop)); addEventListener('pointerup', drop);
    hit.addEventListener('dragstart', e => e.preventDefault());
    hit.addEventListener('click', e => { if (moved > 8) { e.preventDefault(); return; } });
    window.__stage = {A, go: to, get k() { return k; }};
  }

  // the trace behind the running sample on a service page
  if (T && !calm) {
    const f = $('.mf'), A = (() => { try { return Athar(T, {lead: false, n: innerWidth > 700 ? 56 : 44}); } catch (e) {} })();
    if (A) {
      const lay = now => { A.size(); const s = T.getBoundingClientRect(), r = f.getBoundingClientRect(), i = +T.dataset.i, q = Math.min(1.25, A.W / 1456), v = A.W < 700 ? .7 : 1; const Q = [[[-560, 130, -120], [-760, 460, -260], [900, 760, -520]], [[560, 130, -120], [760, 460, -300], [-900, 740, -560]], [[-560, 130, -120], [-780, 460, -260], [700, 820, -520]], [[560, 130, -120], [760, 460, -300], [-900, 760, -560]], [[-330, 30, -160], [-620, -180, -420], [-1100, 260, -700]]][i].map(([x, y, z]) => [x * q * (v < 1 ? 1.5 : 1), y * v, z]);
        const c = {x: r.left - s.left + r.width / 2 - A.W / 2, y: r.top - s.top + r.height / 2 - A.H / 2, w: r.width - 10, h: r.height - 10, r: 16, rx: 0, ry: 0, rz: 0, path: Q, tw: i == 4 ? [.05, -.45, -.4] : [.1, .2 * (i % 2 ? 1 : -1), i % 2 ? .42 : -.42], s: i == 4 ? .85 : .5, e: 1, gap: 3}; A.to(c, now); };
      lay(); let ly = scrollY, w0 = innerWidth; addEventListener('resize', () => { if (innerWidth != w0) { w0 = innerWidth; lay(); } }); document.fonts.ready.then(() => lay()); addEventListener('load', () => lay());
      addEventListener('scroll', () => { A.scroll((ly - scrollY) * .5, 0); ly = scrollY; }, {passive: true}); addEventListener('pointermove', e => e.pointerType == 'mouse' && A.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1));
      new IntersectionObserver(e => A.run(e.at(-1).isIntersecting)).observe(T); T.classList.add('in'); window.__trace = A;
    }
  }

  // the request leaves its own trace: every answer makes it longer
  const Q = $('#start'), R = Q && $('.trace', Q);
  if (R && !calm && innerWidth > 1100) {
    const A = (() => { try { return Athar(R, {lead: false, n: 56, dpr: 1.5}); } catch (e) {} })(), W = $('#pw');
    if (A) {
      let sig = '';
      const lay = () => {
        const v = $('.pv', W); if (!v) return; const w = parseFloat(v.style.width), h = parseFloat(v.style.height), s = R.getBoundingClientRect(), b = W.getBoundingClientRect(), f = $('#form');
        const n = [...f.querySelectorAll('input:not([type=radio]),textarea')].filter(e => e.value.trim()).length + 1, r = $(':scope>div', v).style.borderRadius, g = [w, h, n, r, A.W].join(); if (g == sig) return; sig = g;
        const x = b.left - s.left + b.width / 2 - A.W / 2, y = b.top - s.top + b.height / 2 - A.H / 2, k = [.34, .62, 1][Math.min(3, n) - 1], e = -A.W / 2 - x - 200;
        A.to({x, y, w: w - 8, h: h - 8, r: Math.min(parseFloat(r) || 16, w / 2), rx: 0, ry: 0, rz: 0, path: [[-150 * k, -200 * k, -100], [-420 * k, 330 * k, -260], [e * k, 430 * k, -520 * k]], tw: [.1, -.3, -1.7 * k], s: 1 - .45 * k, e: 1, gap: 3});
      };
      A.size(); const ob = new MutationObserver(lay); ob.observe(W, {subtree: true, childList: true, attributes: true}); Q.addEventListener('input', () => setTimeout(lay)); addEventListener('resize', () => { A.size(); sig = ''; lay(); });
      Q.addEventListener('pointermove', e => A.point(e.clientX / innerWidth * 2 - 1, 0)); new IntersectionObserver(e => { A.run(e.at(-1).isIntersecting); if (e.at(-1).isIntersecting) { sig = ''; lay(); } }).observe(R); lay(); Q.classList.add('lv'); window.__ask = A;
    }
  }

  // one line: a voice, then an outline, then the finished page
  const ln = $$('.ln .d'); if (ln.length && !calm) {
    const w = $('.ln'); w.classList.add('mv'); let p = 0, g = 0, r = 0;
    const put = () => ln.forEach((e, i) => { const q = clamp(p * 3 - i, 0, 1); e.style.strokeDashoffset = 1 - q; e.style.opacity = q > .002 ? 1 : 0; w.children[i].classList.toggle('ok', q > .55); w.children[i].classList.toggle('fin', q > .97); });
    const tick = () => { r = 0; p += (g - p) * .14; if (Math.abs(g - p) < .001) p = g; put(); if (p != g) r = requestAnimationFrame(tick); };
    const rd = () => { const b = w.getBoundingClientRect(), q = clamp((innerHeight * .88 - b.top) / (Math.min(b.height, innerHeight) * .5 + innerHeight * .28), 0, 1); if (q > g) g = q; if (!r && p != g) r = requestAnimationFrame(tick); };
    addEventListener('scroll', rd, {passive: true}); rd(); put();
  }
  // sheets that come out from behind each other once they are seen
  const fan = $$('.fan'); if (fan.length && !calm) { const o = new IntersectionObserver(E => E.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), {threshold: .35}); fan.forEach(e => { e.classList.add('mv'); o.observe(e); }); }
})();
