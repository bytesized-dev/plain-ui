import { filmFile, hasPhoneFilm } from "@/lib/films";

/*
 * The films of the products (lib/films.ts). There is one video for each product, and it moves: from the card to the page of the
 * product and back. A video that is taken out and put in again at once plays on, so nothing loads twice and nothing starts
 * over. React only draws the place it stands in (film-of.tsx), over a still that is always there.
 *
 * A film loads when its place is in the window and the page itself is done, and it stops where nobody looks. Someone who
 * asked for less motion or less data has the stills. After a reload it goes on from where it was.
 */
type Size = "small" | "large" | "phone";
type Film = {
  name: string;
  video?: HTMLVideoElement;
  size?: Size;
  place?: HTMLElement;
  sharp: boolean;
  seen: boolean;
  /** Where it has to go on from, and how often it is still asked to. Safari's engine can say it is there and stand at the beginning. */
  goal?: { at: number; tries: number };
  /** The large one, on its way over the small one. */
  next?: HTMLVideoElement;
  /** It could not load. The still stays. */
  broken: Set<Size>;
};

const films = new Map<string, Film>();
const places = new WeakMap<Element, Film>();
const PAUSED = "plain-films-paused";
/** How long a card has to stay in the window before its film loads, so a quick scroll loads nothing. */
const RESTS = 150;
/** How wide the picture is that stands there after a reload. It shows for a moment. */
const KEPT_WIDTH = 640;
const LOOK = "pointer-events-none absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-(--motion-base) data-shows:opacity-100";

const media = (query: string) => (typeof window === "undefined" ? undefined : matchMedia(query));
const less = media("(prefers-reduced-motion: reduce)");
const lessData = media("(prefers-reduced-data: reduce)");
const phone = media("(max-width: 639px)");
type Connection = { saveData?: boolean };

const allowed = () => !less?.matches && !lessData?.matches && !(navigator as Navigator & { connection?: Connection }).connection?.saveData;

/** Under this name film-place.tsx finds the place again, before the page is drawn. */
export const placeKey = (name: string) => `loop-${name}`;
const stored = (name: string) => `plain-film-${placeKey(name)}`;

function savedAt(name: string) {
  try {
    const { at } = JSON.parse(sessionStorage.getItem(stored(name)) ?? "{}");
    return typeof at === "number" ? at : 0;
  } catch {
    return 0;
  }
}

/* The one choice to pause them all. */
let paused: boolean | undefined;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());
export function onFilms(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
export function filmsNow(): "play" | "pause" | "never" {
  if (!allowed()) return "never";
  if (paused === undefined)
    try {
      paused = localStorage.getItem(PAUSED) === "yes";
    } catch {
      paused = false;
    }
  return paused ? "pause" : "play";
}
export function pauseFilms(next: boolean) {
  paused = next;
  try {
    if (next) localStorage.setItem(PAUSED, "yes");
    else localStorage.removeItem(PAUSED);
  } catch {}
  for (const film of films.values()) update(film);
  tell();
}

const sizeFor = (film: Film): Size | undefined => {
  const size = phone?.matches ? (hasPhoneFilm(film.name) ? "phone" : undefined) : film.sharp && !film.broken.has("large") ? "large" : "small";
  return size && !film.broken.has(size) ? size : undefined;
};

function make(film: Film, size: Size, shows: (video: HTMLVideoElement) => void) {
  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "auto";
  video.disablePictureInPicture = true;
  video.disableRemotePlayback = true;
  video.tabIndex = -1;
  video.ariaHidden = "true";
  video.dataset.film = film.name;
  video.className = LOOK;
  const look = () => !video.seeking && !video.paused && video.readyState >= 2 && shows(video);
  for (const event of ["playing", "seeked", "timeupdate"]) video.addEventListener(event, look);
  /* Without `lost` the file is no good, and nobody asks for it again. A lost connection can be back when the card is next seen. */
  const fail = (lost = false) => {
    /* It was taken away while it loaded. */
    if (film.video !== video && film.next !== video) return;
    if (!lost) film.broken.add(size);
    video.remove();
    if (film.next === video) film.next = undefined;
    if (film.video === video) {
      film.video = undefined;
      if (!lost) update(film);
    }
  };
  video.addEventListener("error", () => fail());
  whole(`${filmFile(film.name, size)}.mp4`).then(
    (src) => {
      if (film.video !== video && film.next !== video) return;
      video.src = src;
      /* Someone can be gone, or have paused them, since it was asked for. */
      if (film.next === video) play(video);
      else update(film);
    },
    (why) => fail(why !== MISSING),
  );
  return video;
}

/**
 * A film as a whole, in one request. A browser that plays it from its address asks for it in parts, which takes code on
 * Cloudflare for each part (docs/CLOUDFLARE.md), and a list has eleven. They are small, so all of one is here in a moment.
 */
const files = new Map<string, Promise<string>>();
const MISSING = "missing";
function whole(address: string) {
  let file = files.get(address);
  if (!file) {
    file = fetch(address).then(async (answer) => {
      if (!answer.ok) throw answer.status === 404 ? MISSING : new Error(`${address} answered ${answer.status}`);
      return URL.createObjectURL(await answer.blob());
    });
    files.set(address, file);
    file.catch(() => files.delete(address));
  }
  return file;
}

function begin(film: Film, size: Size) {
  const at = film.goal?.at ?? savedAt(film.name);
  film.goal = at > 0 ? { at, tries: 3 } : undefined;
  film.size = size;
  const video = make(film, size, (el) => {
    if (film.video !== el || el.dataset.shows === "") return;
    if (film.goal && Math.abs(el.currentTime - film.goal.at) > 1 && film.goal.tries-- > 0) {
      el.currentTime = film.goal.at;
      return;
    }
    film.goal = undefined;
    el.dataset.shows = "";
    update(film);
  });
  video.addEventListener("loadedmetadata", () => {
    if (!film.goal) return;
    /* Its last moment is as good as its beginning, because it goes round. */
    if (film.goal.at < video.duration - 0.5) video.currentTime = film.goal.at;
    else film.goal = undefined;
  });
  film.video = video;
  film.place!.append(video);
}

/** The small one plays until the large one is at the same moment. */
function sharpen(film: Film) {
  const from = film.video!;
  let tries = 3;
  film.next = make(film, "large", (el) => {
    if (film.next !== el) return;
    if (film.video !== from) return el.remove();
    if (Math.abs(el.currentTime - from.currentTime) > 0.12 && tries-- > 0) {
      el.currentTime = from.currentTime + 0.05;
      return;
    }
    film.next = undefined;
    film.video = el;
    film.size = "large";
    el.dataset.shows = "";
    /* When the large one has come in over it. */
    setTimeout(() => {
      from.remove();
      from.removeAttribute("src");
      from.load();
    }, 400);
  });
  film.next.addEventListener("loadedmetadata", (e) => ((e.currentTarget as HTMLVideoElement).currentTime = from.currentTime + 0.1));
  film.place!.append(film.next);
  play(film.next);
}

/* A browser that saves power can say no, and then the still stays. */
const play = (video: HTMLVideoElement) => void video.play().catch(() => {});

/** Which file it needs, when it has to play. */
const wanted = (film: Film) => (film.place && film.seen && filmsNow() === "play" && document.readyState === "complete" ? sizeFor(film) : undefined);
const sharpens = (film: Film, size: Size) => size === "large" && film.size === "small" && film.video?.dataset.shows === "" && !film.next;

/*
 * To start a film is work for the browser, and six at once can hold up the page. So they start one after the other,
 * and not while a page moves (product-motion.tsx). One that plays already is left alone, and plays on in that movement.
 */
const line = new Set<Film>();
const APART = 120;
let turn: ReturnType<typeof setTimeout> | undefined;
function take() {
  turn = undefined;
  const [film] = line;
  if (!film) return;
  if (!document.querySelector("[data-page-copy]")) {
    line.delete(film);
    const size = wanted(film);
    /* The large one comes over the small one, which is here sooner. */
    if (size && !film.video) begin(film, size === "large" && !film.broken.has("small") ? "small" : size);
    else if (size && film.video!.paused && film.video!.src) play(film.video!);
    else if (size && sharpens(film, size)) sharpen(film);
  }
  turn = setTimeout(take, APART);
}

function update(film: Film) {
  const size = wanted(film);
  if (!size) {
    line.delete(film);
    film.video?.pause();
    film.next?.remove();
    film.next = undefined;
    if (film.video && filmsNow() === "never") delete film.video.dataset.shows;
    return;
  }
  if (film.video && !(film.video.paused && film.video.src) && !sharpens(film, size)) return;
  line.add(film);
  turn ??= setTimeout(take);
}

/** Takes its video away. The next one goes on from the same moment. */
function drop(film: Film) {
  const { video, next } = film;
  film.video = film.next = undefined;
  if (video?.dataset.shows === "") film.goal = { at: video.currentTime, tries: 3 };
  for (const el of [video, next]) {
    if (!el) continue;
    el.pause();
    el.remove();
    el.removeAttribute("src");
    /* In Firefox the next page can wait forever for a video that just began to load. */
    el.load();
  }
}

/** The picture that shows now, for a place that has no video. */
function picture({ video }: Film, width: number) {
  if (!video || video.dataset.shows !== "" || video.readyState < 2) return;
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(width, video.videoWidth);
  canvas.height = Math.round((canvas.width * video.videoHeight) / video.videoWidth);
  canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function keep(film: Film) {
  if (film.video?.dataset.shows !== "") return;
  const saved = { at: film.video.currentTime, mode: "dark" };
  try {
    const shown = film.seen ? picture(film, KEPT_WIDTH)?.toDataURL("image/jpeg", 0.8) : undefined;
    if (shown) film.place?.style.setProperty("background-image", `url(${shown})`);
    sessionStorage.setItem(stored(film.name), JSON.stringify({ ...saved, picture: shown }));
  } catch {
    /* No room for the picture, or no place to keep anything. */
    try {
      sessionStorage.setItem(stored(film.name), JSON.stringify(saved));
    } catch {}
  }
}

let watch: IntersectionObserver | undefined;
function start() {
  if (watch) return watch;
  watch = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        const film = places.get(target);
        if (!film || film.place !== target) continue;
        film.seen = isIntersecting && intersectionRatio >= 0.25;
        if (film.seen && !film.video) setTimeout(() => film.seen && update(film), RESTS);
        else update(film);
      }
    },
    { threshold: [0, 0.25] },
  );
  const all = () => films.forEach(update);
  if (document.readyState !== "complete") window.addEventListener("load", all, { once: true });
  for (const query of [less, lessData])
    query?.addEventListener("change", () => {
      all();
      tell();
    });
  phone?.addEventListener("change", () =>
    films.forEach((film) => {
      drop(film);
      /* The one for a phone is another film, and the picture that was kept has another shape. */
      film.place?.style.removeProperty("background-image");
      film.goal = undefined;
      try {
        sessionStorage.removeItem(stored(film.name));
      } catch {}
      update(film);
    }),
  );
  window.addEventListener("pagehide", () =>
    films.forEach((film) => {
      keep(film);
      drop(film);
    }),
  );
  /* The browser brought the page back as it was. */
  window.addEventListener("pageshow", ({ persisted }) => persisted && all());
  return watch;
}

/** The film of a product, by its name in Plain Pro. Call it in a layout effect, so it is there before the page is drawn. */
export function filmFor(name: string) {
  let film = films.get(name)!;
  if (!film) films.set(name, (film = { name, sharp: false, seen: false, broken: new Set() }));
  return {
    /** Puts it in an empty box. With `sharp` it becomes the large one, for a place as wide as the page. */
    show(place: HTMLElement, { sharp = false }: { sharp?: boolean } = {}) {
      const watch = start();
      if (film.place && film.place !== place) watch.unobserve(film.place);
      film.place = place;
      film.sharp = sharp;
      places.set(place, film);
      for (const el of [film.video, film.next]) if (el && el.parentElement !== place) place.append(el);
      watch.observe(place);
      if (film.video) update(film);
    },
    /** Gives it up, unless another place has it already. One that takes it in the same moment lets it play on. */
    leave(place: HTMLElement) {
      if (film.place !== place) return;
      watch?.unobserve(place);
      film.place = undefined;
      queueMicrotask(() => {
        if (film.place) return;
        film.seen = false;
        update(film);
      });
    },
    /** What shows now as a canvas, for a copy of the page. Nothing while the still shows. */
    frame() {
      const canvas = picture(film, 1920);
      canvas?.setAttribute("class", "absolute inset-0 size-full object-cover");
      return canvas;
    },
  };
}
