import { filmAddress, isCardFilm } from "@/lib/films";

/*
 * The films of the products (lib/films.ts). There is one video for each product, and it moves: from the card to the page of the
 * product and back. A video that is taken out and put in again at once plays on, so nothing loads twice and nothing starts
 * over. React only draws the place it stands in (film-of.tsx), over a still that is always there.
 *
 * A film loads when its place is in the window and the page itself is done, and it stops where nobody looks. Someone who
 * asked for less motion or less data has the stills. After a reload it goes on from where it was.
 *
 * The cards of the screens and the blocks have films too, a thousand of them. Each has one place and starts at its beginning,
 * and a long list keeps only the last few that were seen (rest).
 */
type Size = "small" | "large" | "phone";
type Film = {
  name: string;
  video?: HTMLVideoElement;
  size?: Size;
  place?: HTMLElement;
  /** Places that had it before, such as the card in a list under a view that shows the same one. They get it back. */
  under: { place: HTMLElement; sharp: boolean }[];
  sharp: boolean;
  seen: boolean;
  /** Where it has to go on from, and how often it is still asked to. Safari's engine can say it is there and stand at the beginning. */
  goal?: { at: number; tries: number };
  /** The large one, on its way over the small one. */
  next?: HTMLVideoElement;
  /** Its last picture and moment, over it while it comes to another place. */
  held?: { at: number; last: HTMLCanvasElement };
  /** Its connection was lost. It is asked for again when the place is next seen. */
  lost?: boolean;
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
/** How many films of cards stay in memory after they left the window, which is a few rows. A browser stops at some 75 videos on a page. */
const RESTING = 12;
/** How long a video that loads may be hidden, in milliseconds. */
const HIDES = 1500;
/** How often the large one tries to be at the picture of the small one. */
const TRIES = 12;
const FRAME = "pointer-events-none absolute inset-0 size-full object-cover";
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
/** The same for one film. It is never there when it could not load. */
export function filmNow(name: string) {
  const film = films.get(name);
  return film && (film.lost || !sizeFor(film)) ? "never" : filmsNow();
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
  const size = phone?.matches ? (filmAddress(film.name, "phone") ? "phone" : undefined) : film.sharp && !film.broken.has("large") ? "large" : "small";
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
  const look = () => !video.seeking && !video.hidden && !video.paused && video.readyState >= 2 && shows(video);
  for (const event of ["playing", "seeked", "timeupdate"]) video.addEventListener(event, look);
  /* Without `lost` the file is no good, and nobody asks for it again. A lost connection can be back when the card is next seen. */
  const fail = (lost = false) => {
    /* It was taken away while it loaded. */
    if (film.video !== video && film.next !== video) return;
    if (!lost) film.broken.add(size);
    film.lost = lost && film.video === video;
    video.remove();
    if (film.next === video) film.next = undefined;
    if (film.video === video) {
      film.video = undefined;
      if (!lost) update(film);
    }
    tell();
  };
  video.addEventListener("error", () => fail());
  const address = filmAddress(film.name, size)!;
  /* Safari's engine can fail on a large one from memory. */
  (size === "large" ? Promise.resolve(address) : whole(address)).then(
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
  const at = film.goal?.at ?? (isCardFilm(film.name) ? 0 : savedAt(film.name));
  film.goal = at > 0 ? { at, tries: 3 } : undefined;
  film.size = size;
  const video = make(film, size, (el) => {
    if (film.video !== el) return;
    if (el.dataset.shows === "") return void (film.sharp && film.size === "small" && !film.next && update(film));
    if (film.goal && (el.currentTime < film.goal.at - 0.3 || el.currentTime > film.goal.at + 2) && film.goal.tries-- > 0) {
      el.currentTime = film.goal.at;
      return;
    }
    film.goal = undefined;
    el.dataset.shows = "";
    if (film.lost) {
      film.lost = false;
      tell();
    }
    update(film);
  });
  /* It loads and goes to its moment before it is drawn. Safari's engine can take seconds for that on a video that is drawn, with
     the whole page, and stops for good when its page is left just then. It starts when it is drawn (take): one that was started
     before can stand still, and an iPhone may not start it at all. */
  video.hidden = true;
  const appears = () => {
    if (film.video !== video || !video.hidden) return;
    video.hidden = false;
    update(film);
  };
  video.addEventListener("seeked", appears);
  setTimeout(appears, HIDES);
  video.addEventListener("loadedmetadata", () => {
    /* Its last moment is as good as its beginning, because it goes round. */
    if (film.goal && film.goal.at < video.duration - 0.5) video.currentTime = film.goal.at;
    else {
      film.goal = undefined;
      /* Its second picture. Safari's engine can stand still for good on a video that went nowhere before it is drawn and starts. */
      video.currentTime = 0.05;
    }
  });
  film.video = video;
  film.place!.append(video);
}

/**
 * The small one plays until the large one is at the very same picture. A mouse that moves would show twice, or jump, when one of
 * them is a tenth of a second late. So the large one waits a little ahead, and starts when the small one comes by. Going faster or
 * slower for a moment would be easier, but Safari's engine stops for each change of that.
 */
function sharpen(film: Film) {
  const from = film.video!;
  const el = (film.next = make(film, "large", () => {}));
  /* Nothing is seen of how it comes. While it is hidden it can go to another moment quickly in every browser (begin). */
  el.style.transition = "none";
  el.hidden = true;
  let step: "loads" | "waits" | "runs" = "loads";
  /** How long it takes to start, which the first try finds out. */
  let lead = 0;
  let tries = 0;
  let since = 0;
  /** Where the small one was, and since when. */
  let stood = { at: -1, since: 0 };
  const over = () => {
    film.next = undefined;
    film.video = el;
    film.size = "large";
    el.hidden = false;
    el.dataset.shows = "";
    /* The large one is over it from the next picture on. */
    setTimeout(() => end(from), 100);
  };
  const waits = () => {
    step = "waits";
    el.pause();
    el.currentTime = (from.currentTime + 0.4 + lead) % el.duration;
  };
  const look = (now: number) => {
    if (film.next !== el) return;
    if (film.video !== from) {
      film.next = undefined;
      return end(el);
    }
    requestAnimationFrame(look);
    if (el.readyState < 3 || el.seeking || from.seeking || from.paused || film.held) return;
    if (from.currentTime !== stood.at) stood = { at: from.currentTime, since: now };
    /* The small one stands still, so nobody sees where it would be. */
    else if (now - stood.since > 1500) {
      play(el);
      return over();
    }
    const late = from.currentTime - el.currentTime;
    if (step === "loads") return waits();
    if (step === "waits") {
      if (late < -1 || late > 0.1) waits();
      else if (late + lead >= 0) {
        step = "runs";
        since = now;
        play(el);
      }
      return;
    }
    if (now - since < 150) return;
    /* A slow computer never gets that close, so each try may be a little further away. */
    if (Math.abs(late) > Math.min(0.025 + tries * 0.02, 0.1)) {
      tries++;
      if (Math.abs(late) < 0.4) lead = Math.max(0, lead + late);
      if (tries < TRIES) return waits();
      /* This browser doesn't play it. The small one is good enough. */
      film.broken.add("large");
      film.next = undefined;
      return end(el);
    }
    over();
  };
  film.place!.append(el);
  play(el);
  requestAnimationFrame(look);
}

/* A browser that saves power can say no, and then the still stays. */
const play = (video: HTMLVideoElement) => void video.play().catch(() => {});

/** It is here and could play. */
const stands = (video: HTMLVideoElement) => video.paused && !!video.src && !video.hidden;

/** Which file it needs, when it has to play. A list under something that opened out of it is inert, and nobody sees it. */
const wanted = (film: Film) => (film.place && film.seen && !film.place.closest("main[inert]") && filmsNow() === "play" && document.readyState === "complete" ? sizeFor(film) : undefined);
/* Not before the small one goes: in Safari's engine it can stand still for good when the large one loads just then. */
const sharpens = (film: Film, size: Size) => size === "large" && film.size === "small" && film.video?.dataset.shows === "" && film.video.currentTime > 0.1 && !film.next;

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
    else if (size) {
      if (stands(film.video!)) play(film.video!);
      if (sharpens(film, size)) sharpen(film);
    }
  }
  turn = setTimeout(take, APART);
}

/** The films of cards that left the window, the one that left first in front. */
const resting = new Set<Film>();
function rest(film: Film) {
  resting.delete(film);
  resting.add(film);
  for (const old of resting) {
    if (resting.size <= RESTING) return;
    resting.delete(old);
    const address = old.size && filmAddress(old.name, old.size)!;
    drop(old);
    old.goal = undefined;
    if (!address) continue;
    /* The browser still has the file, and only its copy in memory goes. */
    void files.get(address)?.then(URL.revokeObjectURL, () => {});
    files.delete(address);
  }
}

function update(film: Film) {
  const size = wanted(film);
  if (size) resting.delete(film);
  else if (film.video && !film.seen && isCardFilm(film.name)) rest(film);
  if (!size) {
    line.delete(film);
    /* Safari's engine can stop for good, and the page with it, on a video that is stopped just as it starts. So that one comes here again when it plays (begin). */
    if (film.video?.dataset.shows === "") film.video.pause();
    const { next } = film;
    film.next = undefined;
    end(next);
    if (film.video && filmsNow() === "never") delete film.video.dataset.shows;
    return;
  }
  if (film.video && !stands(film.video) && !sharpens(film, size)) return;
  line.add(film);
  turn ??= setTimeout(take);
}

/** Takes a video away for good, so nothing of it is loaded any more. One that just starts goes when it is there (update), but for a page that is left. */
function end(el?: HTMLVideoElement, leaves = false) {
  if (!el) return;
  if (!leaves && el.src && el.readyState < 3 && !el.error) {
    delete el.dataset.shows;
    return el.addEventListener("canplay", () => end(el), { once: true });
  }
  el.pause();
  el.remove();
  el.removeAttribute("src");
  /* In Firefox the next page can wait forever for a video that just began to load. */
  el.load();
}

/** Takes its video away. The next one goes on from the same moment. */
function drop(film: Film, leaves?: boolean) {
  const { video, next } = film;
  film.video = film.next = undefined;
  if (video?.dataset.shows === "") film.goal = { at: video.currentTime, tries: 3 };
  end(video, leaves);
  end(next, leaves);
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

/**
 * Brings a film that shows to its new place. Safari's engine can show its first picture for a moment then, or go on from the beginning.
 * So its last picture lies over it until it goes on from there. A browser that can move a part of a page as it is has `moveBefore`.
 */
function move(film: Film, place: HTMLElement) {
  const el = film.video!;
  /* It can move again before it went on. */
  const held = film.held;
  const at = held?.at ?? el.currentTime;
  const last = held?.last ?? ("moveBefore" in place || el.paused ? undefined : picture(film, 1920));
  place.append(el);
  if (!last) return;
  last.setAttribute("class", FRAME);
  place.append(last);
  const now = (film.held = { at, last });
  const begun = performance.now();
  /** Since when it goes on. */
  let right: number | undefined;
  const look = (time: number) => {
    if (film.held !== now) return;
    const past = time - begun;
    /* A fresh one is on its way. However long that takes, and also when this one goes on after all, the picture stays until it shows or can't come. */
    const other = film.video !== el;
    /* It can say for a while that it is where it was, and lose that then. Near its end it goes round. */
    const goes = !other && !el.seeking && (at > el.duration - 2.5 ? el.currentTime !== at : el.currentTime > at + 0.02);
    right = goes ? (right ?? time) : undefined;
    const done = other ? film.video?.dataset.shows === "" || film.lost || !sizeFor(film) : (right && time - right > 200) || past > 8000 || el.paused;
    if (done || filmsNow() !== "play" || !film.place) {
      film.held = undefined;
      return last.remove();
    }
    /* It stands still, or began again. A fresh one goes on from there. */
    if (past > 1000 && !goes && !other) {
      drop(film);
      film.goal = { at, tries: 3 };
      update(film);
    }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}

/** Its video comes to its place, if it is still in the one before. */
function comes(film: Film) {
  if (film.video && film.place && film.video.parentElement !== film.place) move(film, film.place);
}

function keep(film: Film) {
  if (film.video?.dataset.shows !== "" || isCardFilm(film.name)) return;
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
        if (film.seen) comes(film);
        if (film.seen && !film.video) setTimeout(() => film.seen && update(film), RESTS);
        else update(film);
      }
    },
    { threshold: [0, 0.25] },
  );
  const all = () => films.forEach(update);
  new MutationObserver(all).observe(document.body, { subtree: true, attributeFilter: ["inert"] });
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
      drop(film, true);
    }),
  );
  /* The browser brought the page back as it was. */
  window.addEventListener("pageshow", ({ persisted }) => persisted && all());
  return watch;
}

/** The film of a product, by its name in Plain Pro. Call it in a layout effect, so it is there before the page is drawn. */
export function filmFor(name: string) {
  let film = films.get(name)!;
  if (!film) films.set(name, (film = { name, under: [], sharp: false, seen: false, broken: new Set() }));
  const own = {
    /** Puts it in an empty box. With `sharp` it becomes the large one, for a place as wide as the page. */
    show(place: HTMLElement, { sharp = false }: { sharp?: boolean } = {}) {
      const watch = start();
      film.under = film.under.filter((one) => one.place !== place);
      if (film.place && film.place !== place) {
        watch.unobserve(film.place);
        film.under.push({ place: film.place, sharp: film.sharp });
      }
      /* Between a card and the preview it comes along at once. From card to card it waits until that one is seen (start): most are
         far down the page, and Safari's engine can stop for good when several move together. */
      const now = sharp || film.sharp;
      film.place = place;
      film.sharp = sharp;
      places.set(place, film);
      if (now) comes(film);
      else if (film.video && film.video.parentElement !== place) film.seen = false;
      /* The place it was for is gone. */
      const { next } = film;
      film.next = undefined;
      end(next);
      watch.observe(place);
      if (film.video) update(film);
    },
    /** Gives it up, unless another place has it already. One that takes it in the same moment lets it play on. */
    leave(place: HTMLElement) {
      film.under = film.under.filter((one) => one.place !== place);
      if (film.place !== place) return;
      watch?.unobserve(place);
      film.place = undefined;
      queueMicrotask(() => {
        if (film.place) return;
        const before = film.under.pop();
        if (before) return own.show(before.place, before);
        film.seen = false;
        update(film);
      });
    },
  };
  return own;
}
