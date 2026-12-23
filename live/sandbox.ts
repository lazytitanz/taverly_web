/** Keeps the app inside its frame: it can't touch the site's storage, scroll the page or take the visitor's focus. */

const THEME = 'taverly.theme';

/** Storage that lasts as long as the frame. Only the theme comes from the site, so both always match. */
function memory(theme: Storage | null): Storage {
  const kept = new Map<string, string>();
  return {
    get length() {
      return kept.size;
    },
    key: (index) => [...kept.keys()][index] ?? null,
    getItem: (key) => (key === THEME ? siteTheme(theme) : (kept.get(key) ?? null)),
    setItem: (key, value) => void kept.set(key, String(value)),
    removeItem: (key) => void kept.delete(key),
    clear: () => kept.clear(),
  };
}

function siteTheme(storage: Storage | null): string {
  try {
    const chosen = storage?.getItem(THEME);
    if (chosen) return chosen;
  } catch {
    // Private mode. The page knows.
  }
  return parent.document.documentElement.dataset.theme ?? 'dark';
}

function real(name: 'localStorage' | 'sessionStorage'): Storage | null {
  try {
    return window[name];
  } catch {
    return null;
  }
}
const site = real('localStorage');
Object.defineProperty(window, 'localStorage', { value: memory(site) });
Object.defineProperty(window, 'sessionStorage', { value: memory(site) });

/** The app itself does this in its index.html, and again once its settings are open. */
function showTheme() {
  const theme = localStorage.getItem(THEME)!;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme === 'light' ? 'light' : 'dark';
}
showTheme();
addEventListener('storage', (event) => event.key === THEME && showTheme());

/** True once the visitor has taken over. */
export const hands = { on: false };

const focus = HTMLElement.prototype.focus;
HTMLElement.prototype.focus = function (options) {
  if (hands.on) focus.call(this, { ...options, preventScroll: true });
};

// The browser's own version also scrolls the page the frame is in.
Element.prototype.scrollIntoView = function (options) {
  const block = typeof options === 'object' ? (options.block ?? 'start') : options === false ? 'end' : 'start';
  for (let box = this.parentElement; box; box = box.parentElement) {
    if (box.scrollHeight <= box.clientHeight || !/auto|scroll/.test(getComputedStyle(box).overflowY)) continue;
    const [own, view] = [this.getBoundingClientRect(), box.getBoundingClientRect()];
    const [above, below] = [own.top - view.top, own.bottom - view.bottom];
    if (block === 'center') box.scrollTop += (above + below) / 2;
    else if (block === 'start') box.scrollTop += above;
    else if (block === 'end') box.scrollTop += below;
    else if (above < 0) box.scrollTop += above;
    else if (below > 0) box.scrollTop += Math.min(below, above);
  }
};

// A scripted press has no pointer to capture.
const capture = Element.prototype.setPointerCapture;
Element.prototype.setPointerCapture = function (id) {
  try {
    capture.call(this, id);
  } catch {
    // Nothing to hold on to.
  }
};

// Links in the sample data lead nowhere.
window.open = () => null;
document.addEventListener(
  'click',
  (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
    if (link && !link.getAttribute('href')!.startsWith('#')) event.preventDefault();
  },
  true,
);
