import { hands } from './sandbox';

/** One thing that happens, with what the page says about it below the demonstration. */
export interface Step {
  say?: string;
  run: (act: Act) => Promise<void>;
}

export interface Act {
  wait: (ms: number) => Promise<void>;
  /** Waits for it to be there. With `text`, the one that reads exactly so. */
  find: (selector: string, text?: string) => Promise<HTMLElement>;
  /** Moves the pointer there. */
  point: (el: HTMLElement) => Promise<void>;
  press: (el: HTMLElement) => Promise<void>;
  type: (el: HTMLElement, text: string) => Promise<void>;
}

const TAKEN = Symbol('taken over');
const tell = (message: object) => parent.postMessage({ from: 'taverly-live', ...message }, location.origin);
/** Tests run it faster. */
const pace = Number(new URLSearchParams(location.search).get('pace')) || 1;

export function play(steps: Step[]) {
  let paused = true;
  const pointer = document.createElement('div');
  pointer.setAttribute('aria-hidden', 'true');
  pointer.style.cssText = 'position:fixed;left:0;top:0;z-index:9999;pointer-events:none;opacity:0;transform:translate(60vw,70vh)';
  pointer.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="var(--ink)" stroke="var(--surface)" stroke-width="1.5" stroke-linejoin="round" style="display:block;filter:drop-shadow(0 1px 1px #0006)"><path d="M4 3l16 7-7 2.5L10 20z"/></svg>';
  document.body.append(pointer);

  addEventListener('message', (event) => {
    if (event.origin !== location.origin || event.source !== parent) return;
    if (event.data === 'play') paused = false;
    else if (event.data === 'pause') paused = true;
    else if (event.data === 'take') {
      hands.on = true;
      pointer.remove();
    }
  });

  const frame = () => new Promise((next) => setTimeout(next, 30));
  const check = () => {
    if (hands.on) throw TAKEN;
  };
  const act: Act = {
    async wait(ms) {
      let left = ms / pace;
      let last = performance.now();
      while (left > 0 || paused) {
        await frame();
        check();
        const now = performance.now();
        if (!paused) left -= now - last;
        last = now;
      }
    },
    async find(selector, text) {
      for (let tries = 0; tries < 400; tries += 1) {
        check();
        const found = [...document.querySelectorAll<HTMLElement>(selector)].find((el) => (text === undefined || el.textContent?.trim() === text) && el.getClientRects().length > 0);
        if (found) return found;
        await frame();
      }
      throw new Error(`The demonstration can't find ${selector}${text ? ` "${text}"` : ''}`);
    },
    async point(el) {
      const box = el.getBoundingClientRect();
      const [x, y] = [box.left + Math.min(box.width / 2, 120), box.top + box.height / 2];
      pointer.style.transition = `transform ${650 / pace}ms cubic-bezier(.4,0,.2,1), opacity .2s`;
      pointer.style.opacity = '1';
      pointer.style.transform = `translate(${x - 4}px, ${y - 3}px)`;
      await act.wait(720);
      send(el, 'pointerover', x, y);
      send(el, 'pointermove', x, y);
      await act.wait(180);
    },
    async press(el) {
      await act.point(el);
      const box = el.getBoundingClientRect();
      const [x, y] = [box.left + Math.min(box.width / 2, 120), box.top + box.height / 2];
      send(el, 'pointerdown', x, y);
      await act.wait(90);
      send(el, 'pointerup', x, y);
      el.click();
      await act.wait(250);
    },
    async type(el, text) {
      const field = el as HTMLTextAreaElement;
      const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')!.set!;
      for (let end = 1; end <= text.length; end += 1) {
        set.call(field, text.slice(0, end));
        field.dispatchEvent(new Event('input', { bubbles: true }));
        await act.wait(26);
      }
    },
  };

  void (async () => {
    try {
      await act.find('[data-app-ready], main');
      tell({ type: 'ready' });
      for (const step of steps) {
        await act.wait(1);
        if (step.say) tell({ type: 'say', text: step.say });
        await step.run(act);
      }
      pointer.style.opacity = '0';
      tell({ type: 'end' });
    } catch (error) {
      if (error === TAKEN) return;
      console.error(error);
      pointer.style.opacity = '0';
      tell({ type: 'end' });
    }
  })();
}

function send(el: HTMLElement, type: string, clientX: number, clientY: number) {
  el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX, clientY, button: 0, pointerId: 1, pointerType: 'mouse' }));
}
