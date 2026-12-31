import { CALM } from "@/lib/gradients";

/** The quiet place behind the words, as calmStyle paints it on the page. Safari has no blur for a canvas, but it has shadows. */
function quiet(pen: CanvasRenderingContext2D, box: DOMRect, from: DOMRect, scale: number, color: string) {
  const [wide, high] = [(box.width + CALM.x * 2) * scale, (box.height + CALM.y * 2) * scale];
  const away = pen.canvas.width * 2;
  pen.save();
  pen.shadowColor = `${color}d1`;
  pen.shadowBlur = CALM.blur * 2 * scale;
  /* Only the shadow falls on the picture. What throws it is far outside. */
  pen.shadowOffsetX = away;
  pen.beginPath();
  pen.roundRect((box.left - from.left - CALM.x) * scale - away, (box.top - from.top - CALM.y) * scale, wide, high, 24 * scale);
  pen.fill();
  pen.restore();
}

/** Draws each word where the browser has it on the page, so the lines break as they do there. */
function write(pen: CanvasRenderingContext2D, line: HTMLElement, from: DOMRect, scale: number) {
  const node = line.firstChild;
  if (!(node instanceof Text)) return;
  const style = getComputedStyle(line);
  pen.save();
  pen.scale(scale, scale);
  pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  pen.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  pen.fillStyle = style.color;
  pen.globalAlpha = Number(style.opacity);
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText("x");
  const range = document.createRange();
  for (const { 0: word, index } of node.data.matchAll(/\S+/g)) {
    range.setStart(node, index);
    range.setEnd(node, index + word.length);
    const at = range.getClientRects()[0];
    if (at) pen.fillText(word, at.left - from.left, at.top - from.top + (at.height - up - down) / 2 + up);
  }
  pen.restore();
}

/** The gradient of a view as a PNG, as large as it is drawn. Nothing when the browser can't draw it. */
export async function picture(view: Element, words?: { calm: boolean; background: string }) {
  const stage = view.querySelector<HTMLElement>("[data-stage]");
  const canvas = stage?.querySelector("canvas");
  /* It is empty in a browser with no WebGL, where the page shows plain CSS. */
  if (!stage || !canvas?.width || canvas.getContext("2d")!.getImageData(0, 0, 1, 1).data[3] === 0) return null;
  const copy = document.createElement("canvas");
  copy.width = canvas.width;
  copy.height = canvas.height;
  const pen = copy.getContext("2d")!;
  pen.drawImage(canvas, 0, 0);
  if (words) {
    const from = stage.getBoundingClientRect();
    const box = stage.querySelector("[data-words]");
    if (words.calm && box) quiet(pen, box.getBoundingClientRect(), from, copy.width / from.width, words.background);
    for (const line of stage.querySelectorAll<HTMLElement>("[data-line]")) write(pen, line, from, copy.width / from.width);
  }
  return new Promise<Blob | null>((done) => copy.toBlob(done, "image/png"));
}
