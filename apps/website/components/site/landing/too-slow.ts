/** Says when a computer can't draw a moving picture at all, such as one without a graphics card: six pictures in a row that took far too long. One long wait while the page starts is not that. */
export function tooSlow() {
  let late = 0;
  return (gap: number) => (late = gap > 180 ? late + 1 : 0) > 5;
}

/* What the first light found out by its watch, for the ones that come after it and the next pages of this tab. */
const NONE = "plain-no-card";
let found = true;
const missing = () => {
  try {
    return !found || sessionStorage.getItem(NONE) !== null;
  } catch {
    return !found;
  }
};

/** Whether a graphics card draws it. Without one the processor does, and a picture that moves makes the whole page slow, so there it stands still from the start. */
export function hasCard(gl: WebGLRenderingContext) {
  /* Chrome says the real name only through this. Firefox says it at once, and Safari never does. */
  const real = gl.getParameter(gl.RENDERER) === "WebKit WebGL" ? gl.getExtension("WEBGL_debug_renderer_info") : null;
  return !missing() && !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(real ? real.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
}

/** Tells it from how long whole pictures take, for a browser that doesn't say the name. Call it with each picture. True once three in a row took far longer than any card needs. */
export function timeCard(gl: WebGLRenderingContext, now = () => performance.now()) {
  let slow = 0, left = 6;
  return (draw: () => void) => {
    if (!left) return draw(), false;
    const from = now();
    draw();
    /* Reading one dot back waits until the picture is there. */
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    slow = now() - from > 60 ? slow + 1 : 0;
    left--;
    if (slow < 3) return false;
    left = 0;
    found = false;
    try {
      sessionStorage.setItem(NONE, "");
    } catch {
      /* A browser that keeps nothing finds it out again on the next page. */
    }
    return true;
  };
}
