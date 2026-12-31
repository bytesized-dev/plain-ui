/*
 * A piece of glass that floats over a large number and changes its shape. Each pixel follows a line of light into
 * the shape and out of it again, once for red, green and blue, and reads what is behind it there. So the number bends, and has
 * thin edges of colour. It is drawn on a small canvas that moves along, and the page under it stays as it is.
 */

import { hasCard, tooSlow } from "./too-slow";

const VERTEX = "attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}";

const FRAGMENT = `precision highp float;
varying vec2 v;
uniform sampler2D text;
uniform vec2 at;      /* the middle of the glass, in the picture of the number */
uniform vec2 span;    /* half the canvas, in that picture */
uniform mat3 turn;
uniform float from, to, mixed, time, dark, soften, grow;
uniform vec3 page, tint1, tint2;

float torus(vec3 p){vec2 q=vec2(length(p.xz)-.6,p.y);return length(q)-.3;}
float gem(vec3 p){p=abs(p);float m=p.x+p.y*.86+p.z-.9;return max(m*.6,p.y-.56)-.1;}
float blob(vec3 p){return (length(p)-.74+.1*sin(p.x*4.+time*1.3)*sin(p.y*4.2-time)*sin(p.z*3.8+time*.8))*.8;}
float pyramid(vec3 p){p.y+=.18;p.xz=abs(p.xz);if(p.z>p.x)p.xz=p.zx;float side=dot(vec2(p.x,p.y),vec2(.885,.466))-.39;return max(side,-p.y-.46)-.1;}
float capsule(vec3 p){p.y-=clamp(p.y,-.42,.42);return length(p)-.44;}
float cube(vec3 p){vec3 q=abs(p)-.36;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.17;}
float pick(vec3 p,float n){return n<.5?torus(p):n<1.5?gem(p):n<2.5?blob(p):n<3.5?cube(p):n<4.5?pyramid(p):capsule(p);}
/* In between it is a little smaller, as if it gathers itself, and round, so no edge of one shape stands in the other. */
float map(vec3 p){p=turn*p/grow;float k=mix(pick(p,from),pick(p,to),mixed);return mix(k,length(p)-.6,mixed*(1.-mixed)*1.5)*grow;}
vec3 normal(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}

/* Where the light that comes in at p, going d, meets what is behind the glass. */
vec2 behind(vec3 p,vec3 n,float index){
  vec3 d=refract(vec3(0.,0.,-1.),n,1./index);
  vec3 q=p-n*.02;
  for(int i=0;i<22;i++){float s=-map(q);if(s<.002)break;q+=d*max(s,.012);}
  vec3 m=-normal(q);
  vec3 o=refract(d,m,index);
  if(dot(o,o)<.01)o=reflect(d,m);
  o.z=min(o.z,-.35);
  return q.xy+o.xy/-o.z*(q.z+1.05);
}
float read(vec2 p){vec2 uv=at+p/1.25*span;if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)return 0.;return texture2D(text,uv).a;}
/* A few places close to each other, so the edges are soft as in real glass. */
float word(vec2 p){float w=.011;return (read(p)*2.+read(p+vec2(w,w*.4))+read(p+vec2(-w*.4,w))+read(p-vec2(w,w*.4))+read(p-vec2(-w*.4,w)))/6.;}

void main(){
  vec2 p=v*1.25;
  vec3 q=vec3(p,1.3);
  float near=9.,s;
  vec3 close=q;
  for(int i=0;i<44;i++){s=map(q);if(s<near){near=s;close=q;}if(s<.0025)break;q.z-=s;if(q.z<-1.3)break;}
  /* The last pixel at the side is half glass, half page. */
  float all=1.-smoothstep(.003,.003+soften,near);
  q=close;
  if(all<=0.){
    float halo=exp(-near*9.)*.2;
    vec3 c=mix(tint1,tint2,.5+.5*sin(p.x*2.+p.y*2.+time*.4));
    gl_FragColor=vec4(c*halo,halo)*(1.-smoothstep(.8,1.2,length(p)));
    return;
  }
  vec3 n=normal(q);
  float r=word(behind(q,n,1.15)),g=word(behind(q,n,1.163)),b=word(behind(q,n,1.176));
  vec3 ink=vec3(dark);
  vec3 c=mix(page,ink,vec3(r,g,b));
  float edge=pow(1.-max(n.z,0.),2.6);
  /* The colours of a soap bubble at the edge, from the two tones of the page. */
  vec3 film=mix(tint1,tint2,.5+.5*sin(n.x*3.4+n.y*2.6+time*.5));
  c=mix(c,film,dark>.5?edge*.72:edge*.62);
  c=mix(c,film,dark>.5?.13:.09);
  vec3 l=normalize(vec3(-.5,.75,.6));
  float shine=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),42.);
  float soft=pow(max(dot(reflect(-normalize(vec3(.7,-.4,.5)),n),vec3(0.,0.,1.)),0.),12.);
  c+=shine*.95+soft*.16*film;
  gl_FragColor=vec4(c,1.)*all;
}`;

/* Torus, gem, blob, cube, pyramid, capsule: how long one stays and how long the change takes, in seconds. */
const STAY = 1.9;
const CHANGE = 0.5;
const SHAPES = 6;

const spin = (a: number, b: number) => {
  const [x, X, y, Y] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
  return [y, X * Y, x * Y, 0, x, -X, -Y, X * y, x * y];
};

/** Puts the glass over `box`, which has the number in `sum`. The answer takes it away. Without WebGL the number stands alone. */
export function prism(box: HTMLElement, sum: HTMLElement, canvas: HTMLCanvasElement, still: boolean) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!gl) return () => {};
  const make = (type: number, code: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, make(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, make(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (process.env.NODE_ENV !== "production") console.error(gl.getShaderInfoLog(gl.getAttachedShaders(program)![1]));
    return () => {};
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const uniform = Object.fromEntries(["at", "span", "turn", "from", "to", "mixed", "time", "dark", "soften", "grow", "page", "tint1", "tint2"].map((name) => [name, gl.getUniformLocation(program, name)]));

  let w = 0;
  let h = 0;
  let size = 0;
  const colour = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const rgb = (value: string) => {
    colour.clearRect(0, 0, 1, 1);
    colour.fillStyle = value;
    colour.fillRect(0, 0, 1, 1);
    return [...colour.getImageData(0, 0, 1, 1).data].slice(0, 3).map((one) => one / 255);
  };
  const measure = () => {
    w = box.clientWidth;
    h = box.clientHeight;
    const style = getComputedStyle(sum);
    const ratio = Math.min(devicePixelRatio, 2);
    /* A shape is 2 wide in a canvas of 2.5, and a little lower than the number. */
    size = Math.round(h * 1.12);
    canvas.width = canvas.height = Math.round(size * Math.min(ratio, 1.75));
    canvas.style.width = canvas.style.height = `${size}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uniform.soften, 3.6 / canvas.width);
    const picture = document.createElement("canvas");
    picture.width = Math.min(2048, w * ratio);
    picture.height = h * (picture.width / w);
    const pen = picture.getContext("2d")!;
    pen.scale(picture.width / w, picture.width / w);
    pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    if ("letterSpacing" in pen) pen.letterSpacing = style.letterSpacing;
    /* The same place as on the page, letter for letter: the line starts where the browser put it. */
    const range = document.createRange();
    range.selectNodeContents(sum);
    const text = range.getBoundingClientRect();
    const own = box.getBoundingClientRect();
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText("$0");
    pen.fillText("$0", text.left - own.left, text.top - own.top + (text.height - up - down) / 2 + up);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    const root = getComputedStyle(document.documentElement);
    gl.uniform3fv(uniform.page, rgb(root.getPropertyValue("--page")));
    gl.uniform3fv(uniform.tint1, rgb(root.getPropertyValue("--brand")));
    /* The other tone is the same blue, nearly white. */
    gl.uniform3fv(uniform.tint2, rgb(root.getPropertyValue("--brand")).map((one) => one * 0.3 + 0.7));
    gl.uniform1f(uniform.dark, document.documentElement.classList.contains("dark") ? 1 : 0);
  };

  const now = { x: 0.5, y: 0.5 };
  const speed = { x: 0, y: 0 };
  let mouse: { x: number; y: number } | undefined;
  let clock = 0;
  /* The shape it has, the one it goes to, how far it is, and when the next change is due. */
  let shape = 0;
  let next = 0;
  let way = 1;
  let due = STAY;
  /* How fast it turns: a press gives it a push. */
  let push = 0;
  let angle = 0;
  let last = 0;
  let frame = 0;
  let seen = false;
  const hopeless = tooSlow();
  if (!hasCard(gl)) still = true;
  /* From where it is now, so a fast second press never jumps. */
  const change = () => {
    shape = way > 0.5 ? next : shape;
    next = (next + 1) % SHAPES;
    way = way > 0.5 ? 0 : way;
    due = clock + STAY + CHANGE;
    push = 7;
  };
  const draw = (stamp: number) => {
    frame = 0;
    if (last && hopeless(stamp - last)) still = true;
    const step = Math.min(0.04, last ? (stamp - last) / 1000 : 0.016);
    last = stamp;
    clock += step;
    /* It follows like something heavy. Alone it goes slowly from one end of the number to the other. */
    const goal = mouse ?? { x: 0.5 + Math.sin(clock * 0.42) * 0.17, y: 0.52 + Math.sin(clock * 0.71) * 0.1 };
    for (const side of ["x", "y"] as const) {
      speed[side] += (goal[side] - now[side]) * step * 62;
      speed[side] *= Math.exp(-step * 10.5);
      now[side] += speed[side] * step;
    }
    way = still ? 1 : Math.min(1, way + step / CHANGE);
    if (clock > due) change();
    push *= Math.exp(-step * 3.2);
    angle += step * (0.55 + push);
    const part = way * way * way * (way * (6 * way - 15) + 10);
    gl.uniform1f(uniform.from, shape);
    gl.uniform1f(uniform.to, next);
    gl.uniform1f(uniform.mixed, part);
    /* It gathers itself, and comes out a touch too large before it rests. */
    gl.uniform1f(uniform.grow, 1 - 0.16 * Math.sin(Math.PI * way) + 0.05 * Math.sin(Math.PI * Math.min(1, Math.max(0, (clock - due + STAY) / 0.4))));
    gl.uniform1f(uniform.time, clock % 400);
    gl.uniformMatrix3fv(uniform.turn, false, spin(0.72 + Math.sin(clock * 0.5) * 0.35 + speed.y * 0.35, angle + speed.x * 0.4));
    gl.uniform2f(uniform.at, now.x, 1 - now.y);
    gl.uniform2f(uniform.span, size / 2 / w, size / 2 / h);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.style.transform = `translate(${(now.x * w - size / 2).toFixed(1)}px, ${(now.y * h - size / 2).toFixed(1)}px)`;
    if (seen && !still) frame = requestAnimationFrame(draw);
  };
  const go = () => {
    last = 0;
    frame ||= requestAnimationFrame(draw);
  };
  const point = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !seen) return;
    const room = box.getBoundingClientRect();
    const x = (e.clientX - room.left) / w;
    const y = (e.clientY - room.top) / h;
    /* It goes with the mouse as far as the number does, and stops before the words and buttons around it. */
    mouse = y > -0.25 && y < 1.25 && x > -0.1 && x < 1.1 ? { x: Math.max(0.06, Math.min(0.94, x)), y: Math.max(0.3, Math.min(0.7, y)) } : undefined;
  };
  const press = (e: MouseEvent) => {
    /* A finger brings it along. The keyboard has no place of its own. */
    if (e.detail) {
      const room = box.getBoundingClientRect();
      mouse = { x: Math.max(0.06, Math.min(0.94, (e.clientX - room.left) / w)), y: Math.max(0.3, Math.min(0.7, (e.clientY - room.top) / h)) };
    }
    change();
    go();
  };
  const again = () => {
    measure();
    go();
  };
  const watch = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen) go();
  });
  const room = new ResizeObserver(again);
  const mode = new MutationObserver(again);
  let gone = false;
  void document.fonts.ready.then(() => {
    if (gone) return;
    measure();
    watch.observe(box);
    room.observe(box);
    mode.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  });
  addEventListener("pointermove", point, { passive: true });
  box.addEventListener("click", press);
  return () => {
    gone = true;
    cancelAnimationFrame(frame);
    watch.disconnect();
    room.disconnect();
    mode.disconnect();
    removeEventListener("pointermove", point);
    box.removeEventListener("click", press);
  };
}
