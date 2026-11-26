import { animate } from 'motion/mini';
import { hover } from 'motion';

export function setupMast(preference: MediaQueryList) {
  const mast = document.querySelector<HTMLElement>('.mast');
  const nav = mast?.querySelector<HTMLElement>('nav');
  const indicator = nav?.querySelector<HTMLElement>('.nav-indicator');
  if (!mast || !nav || !indicator) return;

  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a:not(.language-switch)'));
  const active = links.find(link => link.getAttribute('aria-current') === 'page');
  let target = active;
  let effect: ReturnType<typeof animate> | undefined;
  let previous: string | undefined;
  let previousX = 0;
  let frame = 0;

  function position(link: HTMLAnchorElement | undefined, glide = false) {
    const line = indicator!;
    const menu = nav!;
    if (!link) {
      effect?.cancel();
      line.hidden = true;
      delete menu.dataset.indicator;
      previous = undefined;
      return;
    }
    const rect = link.getBoundingClientRect();
    const parent = menu.getBoundingClientRect();
    const x = rect.left - parent.left;
    const y = rect.bottom - parent.top - 2;
    const scale = rect.width / 32;
    const end = `translate(${x}px, ${y}px) scaleX(${scale})`;
    const start = getComputedStyle(line).transform;
    effect?.cancel();
    line.hidden = false;
    menu.dataset.indicator = '';
    line.style.transform = end;
    if (glide && !preference.matches && previous && previous !== end) {
      const bend = Math.min(12, Math.abs(x - previousX) * 0.15);
      const overshoot = `translate(${x - (x > previousX ? 0 : bend)}px, ${y}px) scaleX(${scale + bend / 32})`;
      effect = animate(line, { transform: [start, overshoot, end] }, {
        duration: 0.42, times: [0, 0.7, 1], ease: [0.22, 1, 0.36, 1],
      });
    }
    previous = end;
    previousX = x;
  }

  function updateScroll() {
    const header = mast!;
    const compact = header.hasAttribute('data-compact');
    header.toggleAttribute('data-compact', window.scrollY > (compact ? 32 : 80));
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();
  position(active);

  const resize = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      // Width changes move the line; resizing the header alone must not cancel a glide.
      if (target) {
        const r = target.getBoundingClientRect();
        const n = nav.getBoundingClientRect();
        if (`translate(${r.left - n.left}px, ${r.bottom - n.top - 2}px) scaleX(${r.width / 32})` !== previous) position(target);
      }
    });
  });
  resize.observe(nav);
  links.forEach(link => resize.observe(link));

  const focusTarget = () => links.find(link => link === document.activeElement) ?? active;
  hover(links, element => {
    target = element as HTMLAnchorElement;
    position(target, true);
    return () => {
      if (target !== element) return;
      target = focusTarget();
      position(target, true);
    };
  });
  const onFocus = () => { target = focusTarget(); position(target, true); };
  const afterFocus = () => queueMicrotask(onFocus);
  nav.addEventListener('focusin', onFocus);
  nav.addEventListener('focusout', afterFocus);
  preference.addEventListener('change', onFocus);

  // The page snapshot should capture the real active tab, not a hover preview.
  window.addEventListener('pageswap', () => position(active));
  window.addEventListener('pageshow', () => { updateScroll(); target = active; position(active); });
}
