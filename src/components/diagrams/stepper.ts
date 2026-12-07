/**
 * Shared runtime for the step-through diagrams. Each diagram supplies its
 * steps (caption + button label) and a `render(step, animate)` that puts the
 * drawing in that step's state. CSS transitions do most of the motion; the
 * timeline below covers the bits CSS can't (delays, counting numbers, typing).
 *
 * Each step's end state is set right away, so pressing the button mid-motion
 * simply moves on: nothing is left half-drawn.
 */

export type Step = { caption: string; button: string };
export type Diagram = { steps: Step[]; render: (step: number, animate: boolean) => void };

export const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
export const EASE_IN_OUT = "cubic-bezier(0.65, 0, 0.35, 1)";

/** Mounts every `[data-diagram="name"]` figure, on the first load and after
 *  every client-side navigation. */
export function mount(name: string, make: (figure: HTMLElement) => Diagram) {
  const setup = (figure: HTMLElement) => {
    if (figure.dataset.ready) return;
    figure.dataset.ready = "true";

    const svg = figure.querySelector("svg")!;
    const caption = figure.querySelector<HTMLElement>("[data-caption]")!;
    const button = figure.querySelector<HTMLButtonElement>("[data-next]")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const { steps, render } = make(figure);
    const last = steps.length - 1;
    let step = 0;

    const go = (next: number, animate: boolean) => {
      step = next;
      caption.textContent = steps[step].caption;
      button.textContent = steps[step].button;
      // Without animation, jump: no CSS transitions for this one change.
      if (!animate) figure.toggleAttribute("data-instant", true);
      render(step, animate);
      if (!animate) {
        requestAnimationFrame(() =>
          requestAnimationFrame(() => figure.toggleAttribute("data-instant", false)),
        );
      }
    };

    button.addEventListener("click", async () => {
      const action = step === last ? "restarted" : "advanced";
      window.posthog?.capture("diagram_step_advanced", {
        diagram: name,
        action,
      });
      window.posthog?.logger?.info("diagram step advanced", { diagram: name, action });

      if (step === last) {
        const out = svg.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 200,
          easing: EASE_OUT,
          fill: "forwards",
        });
        await out.finished;
        go(0, false);
        out.cancel();
        svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: EASE_OUT });
        return;
      }

      // Reduced motion: no movement, just a soft fade into the next state.
      if (reduced.matches) {
        go(step + 1, false);
        svg.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
        return;
      }

      go(step + 1, true);
    });

    go(0, false);
  };

  document.addEventListener("astro:page-load", () =>
    document.querySelectorAll<HTMLElement>(`[data-diagram="${name}"]`).forEach(setup),
  );
}

/** Delays, counters and typing that the next render cancels. */
export function timeline() {
  let id = 0;
  let timers: number[] = [];

  const frames = (ms: number, update: (t: number) => void, done: () => void) => {
    const run = id;
    const began = performance.now();
    const frame = (now: number) => {
      if (run !== id) return;
      const t = Math.min(1, (now - began) / ms);
      update(t);
      if (t < 1) requestAnimationFrame(frame);
      else done();
    };
    requestAnimationFrame(frame);
  };

  const at = (ms: number, fn: () => void) => {
    timers.push(window.setTimeout(fn, ms));
  };

  return {
    reset() {
      id++;
      timers.forEach(clearTimeout);
      timers = [];
    },
    at,
    /** Counts a number up (or down), easing out. */
    count(el: Element, from: number, to: number, ms: number, delay = 0, linear = false) {
      el.textContent = String(from);
      at(delay, () =>
        frames(
          ms,
          (t) => {
            const p = linear ? t : 1 - Math.pow(1 - t, 3);
            el.textContent = String(Math.round(from + (to - from) * p));
          },
          () => (el.textContent = String(to)),
        ),
      );
    },
    /** Reveals text left to right at a constant rate. */
    type(el: Element, text: string, ms: number, delay = 0) {
      el.textContent = "";
      at(delay, () =>
        frames(
          ms,
          (t) => (el.textContent = text.slice(0, Math.round(t * text.length))),
          () => (el.textContent = text),
        ),
      );
    },
  };
}
