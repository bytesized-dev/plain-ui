/*
 * A beam of light from a button to a window, in one small WebGL shader. Three lights are added up: the beam, the light
 * that lies on the window (how far from its edge, and how far from the beam), and the one around the button. Each has
 * a glow, which takes the colour, and a white middle. The colour is the `color` of the canvas, so give it `text-brand`.
 *
 * On a phone (`phone` in the shader) there is no room beside the words, so there is no beam: only the light at the top, and
 * the one on the window as a low hill, the same on both sides. Behind the words it is dark from side to side, or the dark
 * would look like a box.
 *
 * The swell in the beam has a part for each of the two lights, so there is no line where one would hand over to the other.
 * Only what stands on the page has the ring and the pool: the button of the header goes along with the window, and would leave
 * its light behind. This is said here because what is written in the shader is downloaded with it.
 */
import { hasCard, timeCard, tooSlow } from "./too-slow";

type V2 = [number, number];
type V3 = [number, number, number];
type V4 = [number, number, number, number];
type Parts = {
  /** The button the beam starts at. Asked again at each measure, because it can change. */
  source: () => Element | null | undefined;
  target: Element;
  /** Each no wider than what it says: the beam goes thin where it would run over one. */
  words: Element[];
  /** The words are never under the beam, so it keeps its full size. It is in the middle then, and the same on both sides. */
  beside?: boolean;
  /** The beam has reached the window. */
  onLand: () => void;
  /** This browser can't draw it. */
  onPlain: () => void;
  /** No graphics card draws it, so nothing large may move by itself. */
  onNoCard?: () => void;
};

export function makeBeam(canvas: HTMLCanvasElement, { source, target, words, beside, onLand, onPlain, onNoCard }: Parts) {
  const FRAG = `precision highp float;
uniform vec2 size; uniform vec4 button, box, words; uniform vec3 brand, mouse;
uniform float scale, time, fall, run, settle, grow, bloom, day, narrow, gain, low, even, phone;
uniform sampler2D grain;
/* The grain picture is small, so its steps are rounded off by hand. */
float n(vec2 p){ vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return texture2D(grain, (i + f + 0.5) / 64.0).r; }
/* Each finer layer is turned a little, or the clouds would show the straight lines of the net they come from. */
float smoke(vec2 p){
  p = mat2(0.80, 0.60, -0.60, 0.80) * p; float sum = n(p) * 0.52;
  p = mat2(0.60, 0.80, -0.80, 0.60) * p * 2.03 + 7.3; sum += n(p) * 0.27;
  p = mat2(0.80, 0.60, -0.60, 0.80) * p * 2.11 + 1.7; sum += n(p) * 0.14;
  return sum + n(p * 2.07 + 3.9) * 0.07;
}
/* mod keeps the sine small: some graphics chips give nothing back for a large one. */
float luck(vec2 id){ return fract(sin(dot(mod(id, 61.0), vec2(41.3, 289.1))) * 43758.5); }
/* Specks of light: one in some of the cells of a net that sinks, each with its own size, place, sway and twinkle. */
float specks(vec2 p, float cell, float speed, float rare, float r){
  p.y -= time * speed;
  vec2 id = floor(p / cell); float k = luck(id);
  vec2 at = (vec2(fract(k * 57.0), fract(k * 91.0)) - 0.5) * 0.6; at.x += 0.12 * sin(time * 0.9 + k * 40.0);
  float d = length((fract(p / cell) - 0.5 - at) * cell), s = r * (0.6 + 0.8 * fract(k * 31.0));
  return step(1.0 - rare, k) * smoothstep(s, s * 0.25, d) * (0.45 + 0.55 * sin(time * (1.2 + 2.0 * fract(k * 17.0)) + k * 60.0));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
  float bx = (button.x + button.z) * 0.5;
  float up = box.y - p.y, down = max(-up, 0.0);
  /* The light leans away from the mouse and shines brighter there. On the window it stays where it is. */
  vec2 m = p - mouse.xy; float close = exp(-dot(m, m) / 24000.0) * mouse.z;
  float dx = p.x - bx; dx -= m.x * close * 0.36 * smoothstep(0.0, 140.0, up);
  /* The even one has its right side on the left too, seen in a mirror. The step to it is round, so no line shows in the middle. */
  dx = mix(dx, sqrt(dx * dx + 16.0) - 4.0, even);
  float ax = abs(dx), right = max(smoothstep(-26.0, 26.0, dx), even);
  /* How far from the window, with its round corners. */
  vec2 q = abs(p - (box.xy + box.zw) * 0.5) - (box.zw - box.xy) * 0.5 + 12.0;
  float h = max(length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 12.0, 0.0);

  /* A swell of light goes down the beam and out along the window. */
  float beat = mod(time * 620.0, 3900.0) - 200.0;
  float down1 = exp(-pow((p.y - beat) / 210.0, 2.0)) * settle, out1 = exp(-pow((box.y + ax + max(-up, 0.0) - beat) / 230.0, 2.0)) * settle;

  /* glow is the colour of the light, white its hot middle, cool the part that is paler. */
  float glow = 0.0, white = 0.0, cool = 0.0;

  /* The beam falls as a drop: thick a little above its end, and a fine point there. It fills out behind the drop. */
  float left0 = fall - p.y, tip = clamp(left0 / 100.0, 0.0, 1.0);
  float drop = exp(-pow((left0 - 66.0) / 40.0, 2.0));
  float on = smoothstep(0.0, 26.0, left0), wake = smoothstep(-30.0, 330.0, left0);
  float pulse = 0.5 + 0.5 * sin(p.y / 150.0 - time * 2.9) * sin(p.y / 310.0 - time * 1.8 + 1.0);
  float thin = mix(1.0, 0.6, narrow) * grow * (2.0 + 0.16 * pulse + 0.30 * down1 + 0.55 * close) * (0.12 + 0.88 * sqrt(tip)) * (1.0 + 1.9 * (1.25 - grow) * drop);
  float breath = smoothstep(0.25, 0.75, n(vec2(p.y / 260.0 - time * 0.42, 1.5)));
  float reach = mix(21.0, 40.0, breath) * thin * mix(0.6, 1.0, wake) * (1.0 + 0.45 * close);
  float core = ax / max(thin, 0.02);
  float line = on * (1.0 - phone);
  white += line * exp(-down / 46.0) * (3.4 * exp(-core * core / 50.0) + 0.5 * exp(-core * core / 24.0));
  /* Three soft layers of glow: one tight, one wide, and a haze that fills the air on both sides. */
  glow += line * (3.4 + 2.4 * close + 1.1 * down1) * exp(-ax / max(reach, 0.5)) * exp(-down / 80.0) + on * ((0.85 + 1.2 * close) * exp(-ax / 92.0) * exp(-down / 170.0) * mix(0.3, 1.0, bloom));
  glow += on * 0.30 * bloom * exp(-ax * ax / 90000.0) * smoothstep(0.0, 160.0, p.y) * exp(-down / 170.0);

  /* It starts at its button. Where that is the header, there is nothing over it to see. */
  float begun = smoothstep(low - 6.0, low + 6.0, p.y), above = mix(smoothstep(low - 260.0, low + 30.0, p.y), 1.0, step(low, -500.0));
  white *= begun;
  /* Over the button the glow dies away slowly and gets rounder, so no line shows where the beam begins. */
  float over = max(low - p.y, 0.0); glow = min(glow, mix(glow, 1.6, smoothstep(0.0, 30.0, over))) * exp(-over / 70.0 - over * over / 16000.0);

  /* Clouds. They fold into each other, their side to the beam is lit, and they open slowly after the light has landed. */
  vec2 place = vec2(dx / 330.0, p.y / 290.0);
  vec2 fold = vec2(n(place * 1.3 + vec2(0.0, -time * 0.10)), n(place * 1.3 + vec2(5.2, time * 0.08)));
  vec2 drift = place * 1.5 + fold * 0.62 + vec2(-time * 0.036, -time * 0.125);
  float puff = smoke(drift), body = smoothstep(0.32, 0.80, puff);
  float rim = clamp((puff - smoke(drift - vec2(mix(sign(dx), clamp(dx / 70.0, -1.0, 1.0), phone) * 0.26, 0.10))) * 2.0, 0.0, 1.0);
  float open = mix(60.0, mix(220.0, 330.0, right), bloom);
  float air = max(exp(-ax / open) * exp(-down / 260.0), 0.75 * bloom * exp(-max(h, 0.0) / 120.0) * exp(-ax / 620.0) * exp(-down / 80.0));
  float cloud = wake * air * (0.30 + 1.45 * body) * mix(0.45, 1.0, bloom) * mix(1.0, smoothstep(0.0, 26.0, ax), smoothstep(low - 60.0, low + 40.0, p.y) * (1.0 - phone));
  /* Behind the words they stay low, so the words are easy to read. */
  vec2 aside = max(abs(p - words.xy) - words.zw, 0.0) / vec2(70.0, 60.0); aside.x *= 1.0 - phone;
  float quiet = 1.0 - 0.66 * exp(-dot(aside, aside));
  cloud *= quiet;
  cloud *= (1.0 + 0.9 * close) * above;
  glow += cloud * (0.95 + 0.9 * rim); cool += cloud * rim * 0.85;

  /* The light on the window. It runs out from the beam: low at its front, and rising behind it. */
  if (phone > 0.5) {
    float mid = p.x - (box.x + box.z) * 0.5; ax = sqrt(mid * mid + 6400.0) - 80.0; right = 0.5;
  }
  float trip = ax + down * 0.8, front = mix(run * 0.8 + 1.0, 200.0, settle);
  float lit = 1.0 - smoothstep(run - front, run, trip), tall = mix(0.28, 1.0, lit) * (1.0 + 0.28 * close);
  float hh = h / tall, far = narrow > 0.5 ? 210.0 : 300.0;
  float inside = max(smoothstep(box.x - 16.0, box.x + 120.0, p.x), max(even, phone));
  float wave = 1.0 + 0.16 * sin(ax / 150.0 - time * 1.25) * settle;
  float left = 15.0 * exp(-ax / far) * exp(-hh / (62.0 * wave * mix(1.0, 0.72, narrow))) * inside * exp(-down / 70.0);
  float edge = 11.5 * exp(-ax / 400.0) * exp(-hh / 11.0) * mix(0.45, 1.0, inside);
  float fade = exp(-pow(down / 82.0, 2.4));
  float corner = (1.7 * exp(-h / 7.0) + 0.42 * exp(-h / 19.0)) * fade * (1.0 - inside);
  float sink = exp(-down / 88.0);
  float side = (8.5 * exp(-hh / 18.5) + 1.5 * exp(-hh / 84.0)) * sink;
  left *= 1.0 + 0.42 * out1; side *= 1.0 + 0.42 * out1;
  glow += lit * mix(left, side, right);
  cool += lit * mix(left * (1.0 - exp(-ax / 260.0)), 0.0, right) + lit * corner;
  glow += lit * corner;
  white += lit * mix(edge * exp(-down / 60.0), (7.5 * exp(-hh / 10.5)) * exp(-pow(down / 120.0, 1.5)), right);
  /* Where the two meet the light is thick and bends like a bowl, which fills up. */
  float bowl = mix(0.45, 1.75, bloom);
  white += line * lit * 22.0 * exp(-h / (33.0 * bowl)) * exp(-ax / (mix(40.0, 28.0, right) * bowl)) * mix(1.0, 0.6, narrow) * exp(-down / 16.0);
  /* A line as thin as a hair on the edge itself, so it stays crisp to the last pixel. */
  white += lit * mix(3.6 * fade, 3.4 * exp(-pow(down / 300.0, 2.2)), right) * exp(-h / 2.6);

  /* Down the right side the light splits into bands that lean outwards. */
  if (dx > 0.0 && down > 20.0 && h < 140.0 && phone < 0.5) {
    float lean = h / (7.0 + down * 0.066), sway = 0.16 * sin(time * 0.6 + down / 90.0);
    float show = smoothstep(20.0, 150.0, down) * exp(-pow(down / 350.0, 2.6)) * lit * (1.0 - smoothstep(box.w - 150.0, box.w - 10.0, p.y));
    float pale = exp(-pow((lean - 0.95 - sway) / 0.36, 2.0)), deep = exp(-pow((lean - 1.65 + sway) / 0.42, 2.0));
    cool += pale * show * 1.1; glow += (pale * 1.15 + deep * 1.0) * show;
    white += pale * show * 0.16;
  }

  /* What the beam starts at on the page: a ring of light around it, and a pool under it. */
  vec2 bh = (button.zw - button.xy) * 0.5; float br = min(bh.x, bh.y);
  vec2 bq = abs(p - (button.xy + button.zw) * 0.5) - bh + br;
  float ring = max(length(max(bq, 0.0)) - br, 0.0), under = p.y - button.w, there = smoothstep(button.y - 20.0, button.w + 40.0, fall) * even;
  glow += there * (1.9 * exp(-ring / 7.0) + 0.45 * exp(-ring / 24.0));
  white += there * 0.7 * exp(-ring / 3.0);
  float pool = smoothstep(-6.0, 7.0, under) * exp(-max(under, 0.0) / 18.0) * exp(-dx * dx / (min(bh.x, 70.0) * min(bh.x, 70.0) * 1.8));
  white += there * pool * 2.0; glow += there * pool * 1.4;

  /* Fine dust close to the beam, larger specks further out, and sparks over the window. */
  float dust = specks(vec2(dx, p.y), 11.0, 34.0, 0.09, 1.2) * exp(-ax / 40.0) * smoothstep(12.0, 26.0, ax) * 0.8;
  dust += specks(vec2(dx + 200.0, p.y), 29.0, 21.0, 0.17, 1.6) * exp(-ax / 130.0) * smoothstep(18.0, 40.0, ax) * 0.8;
  dust += specks(vec2(dx + 900.0, p.y), 53.0, 12.0, 0.26, 2.0) * exp(-ax / 260.0) * 0.55 * bloom;
  dust *= wake * step(0.0, up) * begun;
  dust += lit * settle * step(0.0, up) * specks(vec2(mix(p.x, dx, even), -p.y), 37.0, 17.0, 0.18, 1.5) * exp(-up / 95.0) * exp(-ax / 620.0) * inside * 0.8;
  white += max(dust, 0.0) * (1.0 + 1.5 * close); glow += max(dust, 0.0) * 0.8;

  /* Only where the beam has to pass behind the words: it goes low there. */
  vec2 away = max(abs(p - words.xy) - words.zw, 0.0) / vec2(40.0, 54.0); away.x *= 1.0 - phone;
  float hush = exp(-dot(away, away)) * narrow;
  float rest = (1.0 - hush * mix(0.95, 1.0, phone)) * gain;
  glow *= rest; white *= rest; cool = min(cool * rest, glow);

  /* Beside the beam the words lie in its glow. What is bright gives way there, what is dark stays as it is. */
  vec2 near = max(abs(p - words.xy) - words.zw - vec2(-6.0, -30.0), 0.0) / vec2(34.0, 46.0);
  float give = exp(-dot(near, near)) * (1.0 - narrow);
  float less = 1.0 / (1.0 + give * mix(0.56, 1.9, day) * (glow + 5.0 * white + 1.6 * cool));
  glow *= less; white *= less; cool *= less;

  /* The accent, as deep as light of that colour is: each channel fills up at its own speed and ends in white. */
  vec3 vivid = pow(brand, vec3(2.3)), pale = pow(brand, vec3(1.25));
  vec3 light = vivid * (glow - cool) + pale * cool + vec3(white + 0.10 * glow * smoothstep(1.5, 6.0, glow));
  vec3 c = 1.0 - exp(-light);
  /* Two grains of noise on every pixel, new ones each frame, so a slow fade shows no steps. */
  vec2 g = mod(gl_FragCoord.xy + floor(mod(time * 24.0, 53.0)) * vec2(7.0, 13.0), 179.0);
  float noise = fract(sin(dot(g, vec2(12.99, 78.23))) * 437.585) - fract(sin(dot(g, vec2(39.35, 11.14))) * 437.585);
  c += noise * 1.7 / 255.0 * smoothstep(0.0, 0.02, c.b);
  c = clamp(c, 0.0, 1.0);
  float a = max(c.r, max(c.g, c.b));
  if (day > 0.5) {
    /* White light can't show on white paper, so there the middle stays white and the glow around it is our blue. */
    float k = clamp((1.0 - exp(-glow * 0.72)) * exp(-white * 1.25) + noise * 1.7 / 255.0, 0.0, 1.0);
    vec3 blue = mix(mix(brand, vec3(1.0), 0.35), brand, smoothstep(0.1, 0.8, k));
    gl_FragColor = vec4(blue * k, k);
  } else gl_FragColor = vec4(c, a);
}`;
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  const host = canvas.parentElement!;
  /* A still beam is copied onto a plain canvas. Safari drops a WebGL picture that is not drawn again and again. */
  const photo = canvas.cloneNode() as HTMLCanvasElement; photo.removeAttribute("id"); photo.style.visibility = "hidden"; canvas.after(photo);
  let place: { size: V2; box: V4; button: V4; words: V4; narrow: number; phone: number } | undefined;
  const U: Record<string, WebGLUniformLocation | null> = {};
  let soft = 1, scale = 1, frame = 0, turns = 0, last = 0, clock = 0, seen = true, calm = false, day = 0, landed = false, slow: number[] = [], level = 0;
  let cardless = false, waits: ReturnType<typeof setTimeout> | undefined;
  let hit: number | undefined;
  /* The mouse as the light feels it: it follows late, and comes and goes slowly. */
  const mouse = { x: -999, y: -999, toX: -999, toY: -999, on: 0, over: 0 };
  const smooth = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (6 * t - 15) + 10); };

  /* The accent as it is now, read back from a canvas so any way to write a colour works. */
  let was = "", rgb: V3 = [0.4, 0.6, 1];
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  function tint() {
    const now = getComputedStyle(canvas).color;
    if (now === was || !pen) return rgb;
    was = now;
    pen.fillStyle = now;
    pen.fillRect(0, 0, 1, 1);
    const [r, g, b] = pen.getImageData(0, 0, 1, 1).data;
    rgb = [r / 255, g / 255, b / 255];
    return rgb;
  }
  function build() {
    if (!gl) return false;
    const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); return s; };
    const prog = gl.createProgram();
    make(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}");
    const f = make(gl.FRAGMENT_SHADER, FRAG);
    gl.bindAttribLocation(prog, 0, "a"); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(f)); return false; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const k of ["size", "button", "box", "words", "scale", "time", "fall", "run", "settle", "grow", "bloom", "mouse", "day", "narrow", "gain", "low", "even", "phone", "brand"]) U[k] = gl.getUniformLocation(prog, k);
    let r = 11; const dots = new Uint8Array(64 * 64 * 4);
    for (let i = 0; i < dots.length; i++) { r = (r * 16807) % 2147483647; dots[i] = (r >> 8) & 255; }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 64, 64, 0, gl.RGBA, gl.UNSIGNED_BYTE, dots);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return true;
  }
  /* Where the button, the window and the words are now. Called when any of them may have moved. */
  function measure() {
    const h = host.getBoundingClientRect(), box = (e: Element): V4 => { const r = e.getBoundingClientRect(); return [r.left - h.left, r.top - h.top, r.right - h.left, r.bottom - h.top]; };
    const w = box(target), s = source(), a = words.map(box);
    const l = Math.min(...a.map((r) => r[0])), t = Math.min(...a.map((r) => r[1])), r = Math.max(...a.map((r) => r[2])), b = Math.max(...a.map((r) => r[3]));
    /* The header comes along down the page and the beam doesn't, so the button counts from the top of the header. */
    const b0 = s ? box(s) : undefined, bar = s?.closest("header")?.getBoundingClientRect().top;
    /* The offer stands above the header while nobody has closed it. */
    const offer = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--offer")) || 0;
    if (b0 && bar !== undefined) { b0[1] += h.top + offer - bar; b0[3] += h.top + offer - bar; }
    place = {
      size: [h.width, h.height],
      box: w,
      button: b0 ?? [w[2] - 175, -40, w[2] - 95, -20],
      words: [(l + r) / 2, (t + b) / 2, (r - l) / 2, (b - t) / 2],
      /* Where the beam would run over the words it is thin and passes behind them, dimmed. */
      narrow: beside ? 0 : h.width < 761 || r > (b0 ? (b0[0] + b0[2]) / 2 : w[2] - 135) - 70 ? 1 : 0,
      phone: !beside && h.width < 640 ? 1 : 0,
    };
    host.style.setProperty("--x", (place.button[0] + place.button[2]) / 2 + "px"); host.style.setProperty("--y", w[1] + "px");
    /* As sharp as the page itself, up to a size a small computer still draws in time. */
    scale = soft * Math.min(1, Math.sqrt(3.2e6 / (h.width * h.height)));
    const W = Math.round(h.width * scale), H = Math.round(h.height * scale);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    if (ok) show();
  }
  /* Without a card one picture holds up the whole page, so it is drawn once, when everything has found its place. */
  function show() {
    if (!cardless) { draw(); return wake(); }
    clearTimeout(waits);
    waits = setTimeout(draw, 150);
  }
  /* The header can still settle after the page is up, and nothing tells when a button only moves. */
  function moved() {
    const s = source();
    if (!place || !s) return false;
    const now = s.getBoundingClientRect(), h = host.getBoundingClientRect();
    return Math.abs(now.left - h.left - place.button[0]) > 0.5 || Math.abs(now.right - h.left - place.button[2]) > 0.5;
  }
  function draw() {
    if (!place || !gl) return;
    const { size, box, button, words: w, narrow, phone } = place;
    /* It falls for most of a second and never stops: the moment it lands it runs out along the window, fast at first and then for seconds. */
    const t = calm ? 40 : clock, u = Math.min(1, Math.max(0, (t - 0.2) / 0.92)), top = beside ? button[3] - 20 : -70, fall = top + (box[1] + 300 - top) * (0.45 * u + 0.55 * u * u * (3 - 2 * u));
    const after = fall > box[1] + 30 ? (hit ??= t, t - hit) : 0;
    if (!landed && (calm || fall > box[1] - 30)) { landed = true; onLand(); }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.size, ...size); gl.uniform4f(U.box, ...box); gl.uniform4f(U.button, ...button); gl.uniform4f(U.words, ...w);
    gl.uniform1f(U.scale, canvas.width / size[0]); gl.uniform1f(U.time, calm ? 9 : clock + 3);
    /* Under the window's top the glow goes on down beside it, so its end never shows. */
    gl.uniform1f(U.fall, fall + (calm ? 2400 : 2400 * (1 - Math.exp(-after / 0.9)))); gl.uniform1f(U.run, calm ? 1800 : 1800 * (1 - Math.exp(-after / 1.05)));
    gl.uniform1f(U.settle, smooth((after - 0.8) / 3.2)); gl.uniform1f(U.grow, 0.5 + 0.5 * smooth((t - 0.35) / 1.6)); gl.uniform1f(U.bloom, calm ? 1 : 1 - Math.exp(-after / 1.15));
    gl.uniform3f(U.mouse, mouse.x, mouse.y, calm ? 0 : mouse.on); gl.uniform1f(U.day, day); gl.uniform1f(U.narrow, narrow); gl.uniform1f(U.low, beside ? button[3] : -1000); gl.uniform1f(U.even, beside ? 1 : 0); gl.uniform1f(U.phone, phone);
    gl.uniform3f(U.brand, ...tint()); gl.uniform1f(U.gain, calm ? 1 : smooth((t - 0.12) / 0.3) * (1 + 0.9 * after * Math.exp(-after * 3)));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const held = calm || level > 2;
    /* For someone signed in the landing page is hidden, so it has no size to take a picture of. */
    if (held && canvas.width && canvas.height) { photo.width = canvas.width; photo.height = canvas.height; photo.getContext("2d")?.drawImage(canvas, 0, 0); }
    photo.style.visibility = held ? "visible" : "hidden"; canvas.style.visibility = held ? "hidden" : "visible";
  }
  function tick(now: number) {
    frame = 0;
    const gap = last ? now - last : 16;
    last = now;
    const step = Math.min(0.05, gap / 1000), late = 1 - Math.exp(-step * 9);
    clock += step;
    mouse.x += (mouse.toX - mouse.x) * late; mouse.y += (mouse.toY - mouse.y) * late; mouse.on += (mouse.over - mouse.on) * (1 - Math.exp(-step * 4));
    if (turns++ % 30 === 0 && moved()) measure();
    if (timed(draw)) return withoutCard();
    watch(gap);
    wake();
  }
  /* A slow computer gets a softer picture, step by step, and at last a still one. */
  function watch(gap: number) {
    if (level > 2) return;
    if (hopeless(gap)) return rest();
    if (clock < 0.6) return;
    slow.push(gap);
    if (slow.length < 24) return;
    const usual = slow.sort((a, b) => a - b)[12]; slow = [];
    if (usual < 22) return;
    if (soft > 0.45) { soft *= 0.76; measure(); return; }
    if (usual < 48) return;
    rest();
  }
  function rest() { level = 9; if (clock < 12) { clock = 12; hit ??= 1; } soft = cardless ? 0.3 : 0.8; measure(); }
  function withoutCard() { cardless = true; rest(); onNoCard?.(); }
  const hopeless = tooSlow();
  function wake() { if (ok && !frame && seen && !calm && level < 3 && !document.hidden) frame = requestAnimationFrame(tick); }
  const ok = Boolean(gl) && build();
  const timed = ok ? timeCard(gl!) : () => false;
  if (!ok) { onPlain(); onLand(); } else if (!hasCard(gl!)) withoutCard();
  const end = new AbortController(), { signal } = end;
  canvas.addEventListener("webglcontextlost", () => { cancelAnimationFrame(frame); level = 9; if (!signal.aborted) onPlain(); }, { signal });
  document.addEventListener("visibilitychange", () => { last = 0; slow = []; wake(); }, { signal });
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const h = host.getBoundingClientRect();
    mouse.toX = e.clientX - h.left; mouse.toY = e.clientY - h.top; mouse.over = mouse.toY < h.height ? 1 : 0;
    if (mouse.on < 0.02) { mouse.x = mouse.toX; mouse.y = mouse.toY; }
  }, { passive: true, signal });
  document.documentElement.addEventListener("pointerleave", () => { mouse.over = 0; }, { signal });
  const inView = new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = 0; slow = []; wake(); });
  inView.observe(canvas);
  const sizes = new ResizeObserver(measure);
  [host, target, ...words].forEach((e) => sizes.observe(e));
  return {
    measure,
    set(next: { calm?: boolean; day?: boolean }) {
      if (next.calm !== undefined) calm = next.calm;
      if (next.day !== undefined) day = next.day ? 1 : 0;
      last = 0;
      if (ok) show();
    },
    /* The context stays with the canvas: React runs an effect twice in development, and a lost one never comes back. */
    stop() { end.abort(); inView.disconnect(); sizes.disconnect(); cancelAnimationFrame(frame); clearTimeout(waits); seen = false; photo.remove(); },
  };
}
