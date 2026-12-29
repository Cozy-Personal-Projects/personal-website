// What every holiday needs: places to put things, and a canvas that only draws while someone can see
// it. Nothing added here can be clicked or gets read out loud.

export interface Stage {
  night: HTMLElement;
  sign: HTMLElement | null;
  /** Everything in here is sized in em, so it grows and shrinks with the fire. */
  campfire: HTMLElement | null;
  date: Date;
  /** For people who prefer less motion. Things should look finished without moving. */
  isStill: boolean;
  /** Adds something to the page until the holiday is over. */
  put: (html: string, where: (element: Element) => void) => HTMLElement;
  /** The same for pieces of an existing drawing. */
  putInDrawing: (svg: string, where: (element: Element) => void) => void;
  /** A canvas as big as the sky. `draw` gets the seconds since the last frame, or 0 when it's still. */
  canvas: (where: (element: Element) => void, draw: Draw, resized?: (width: number, height: number) => void) => void;
  /** Runs when the holiday is over. */
  onEnd: (run: () => void) => void;
  /** Tells whether the sky is on screen, now and whenever that changes. */
  onSight: (run: (isVisible: boolean) => void) => void;
}
export type Draw = (context: CanvasRenderingContext2D, seconds: number, width: number, height: number) => void;
export type Scene = (stage: Stage) => void;

export const between = (low: number, high: number) => low + Math.random() * (high - low);
export const pick = <T>(options: readonly T[]) => options[Math.floor(Math.random() * options.length)];

export function setStage(hero: HTMLElement, scene: Scene, date: Date) {
  const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const endings: (() => void)[] = [];
  const watchers: ((isVisible: boolean) => void)[] = [];
  let isVisible = true;

  const place = (element: Element, where: (element: Element) => void) => {
    where(element);
    endings.push(() => element.remove());
  };

  scene({
    night: hero.querySelector<HTMLElement>('.night')!,
    sign: hero.querySelector<HTMLElement>('.status-card'),
    campfire: hero.querySelector<HTMLElement>('.campfire'),
    date,
    isStill,
    put(html, where) {
      const holder = document.createElement('div');
      holder.innerHTML = html;
      const element = holder.firstElementChild as HTMLElement;
      element.classList.add('holiday');
      element.setAttribute('aria-hidden', 'true');
      place(element, where);
      return element;
    },
    putInDrawing(svg, where) {
      const holder = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      holder.innerHTML = svg;
      place(holder, where);
    },
    canvas(where, draw, resized) {
      const canvas = document.createElement('canvas');
      canvas.className = 'holiday holiday-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      const context = canvas.getContext('2d');
      if (!context) return;
      place(canvas, where);

      let [width, height, frame, last] = [0, 0, 0, 0];
      const paint = (seconds: number) => {
        context.clearRect(0, 0, width, height);
        draw(context, seconds, width, height);
      };
      const tick = (now: number) => {
        // After a pause it continues where it was, instead of jumping ahead.
        paint(Math.min(0.05, (now - last) / 1000));
        last = now;
        frame = requestAnimationFrame(tick);
      };
      const run = () => {
        cancelAnimationFrame(frame);
        if (isStill || !isVisible) return;
        last = performance.now();
        frame = requestAnimationFrame(tick);
      };
      const sizes = new ResizeObserver(() => {
        const box = canvas.getBoundingClientRect();
        // The status arriving can make the sky a little taller. That's no reason to start over.
        if (!box.width || (box.width === width && Math.abs(box.height - height) < 1)) return;
        [width, height] = [box.width, box.height];
        // Sharper than this isn't visible on things this small, and costs a lot more.
        const density = Math.min(1.5, window.devicePixelRatio || 1);
        canvas.width = Math.round(width * density);
        canvas.height = Math.round(height * density);
        context.setTransform(density, 0, 0, density, 0, 0);
        resized?.(width, height);
        paint(0);
      });
      sizes.observe(canvas);
      watchers.push(run);
      run();
      endings.push(() => { cancelAnimationFrame(frame); sizes.disconnect(); });
    },
    onEnd: (run) => endings.push(run),
    onSight: (run) => watchers.push(run),
  });

  const sight = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === isVisible) return;
    isVisible = entry.isIntersecting;
    watchers.forEach((run) => run(isVisible));
  });
  sight.observe(hero);
  endings.push(() => sight.disconnect());

  return () => endings.forEach((end) => end());
}
