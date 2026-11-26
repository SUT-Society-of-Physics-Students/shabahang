import { animate } from 'motion/mini';
import { hover, inView, scroll } from 'motion';
import { setupMast } from './mast-motion';

const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
let cleanup: (() => void) | undefined;

function setup() {
  cleanup?.();
  if (preference.matches) return;

  const disposers: (() => void)[] = [];
  const running = new Map<HTMLElement, ReturnType<typeof animate>>();
  const ease = [0.22, 1, 0.36, 1] as const;
  const origin = document.documentElement.dir === 'rtl' ? 1 : -1;
  function play(node: HTMLElement, frames: Parameters<typeof animate>[1], duration: number, delay = 0) {
    const previous = running.get(node);
    // Preserve the current position when the pointer changes direction mid-animation.
    const start = typeof frames.transform === 'string' ? getComputedStyle(node).transform : undefined;
    previous?.cancel();
    const keyframes = start ? { ...frames, transform: [start, frames.transform as string] } : frames;
    const control = animate(node, keyframes, { duration, delay, ease: [...ease] });
    running.set(node, control);
  }

  all('.hero-copy > :not(h1), .hero-line').forEach((node, index) => {
    play(node, { opacity: [0, 1], transform: [`translate(${origin * 26}px, 14px)`, 'translate(0, 0)'] }, 0.58, index * 0.075);
  });
  all('.cover-feature').forEach(node => {
    play(node, { opacity: [0.12, 1], transform: ['translateY(48px) scale(.9) rotate(-4deg)', 'translateY(0) scale(1) rotate(0deg)'] }, 0.84, 0.12);
  });

  const hero = document.querySelector<HTMLElement>('.hero');
  const stars = all('.hero-stars span');
  if (hero && stars.length) {
    disposers.push(inView(hero, () => {
      const effects = stars.map((node, index) => animate(node, {
        opacity: [0.35, 1, 0.35],
        transform: ['translateY(0) scale(.84)', 'translateY(-9px) scale(1.35)', 'translateY(0) scale(.84)'],
      }, { duration: 3.4 + index * 0.4, delay: index * 0.17, repeat: 2, ease: 'easeInOut' }));
      return () => effects.forEach(effect => effect.cancel());
    }));
    disposers.push(() => stars.forEach(node => node.getAnimations().forEach(effect => effect.cancel())));
  }

  // Internal pages get their own entrance, even if their content fits above the fold.
  // Skip reveal effects on deep links and when the browser restores a scroll position.
  if (!window.location.hash && window.scrollY < 32) {
    const opener = all([
      '#main > .block > .eyebrow', '#main > .block > h1', '#main > .block > .intro',
      '.article-head > .eyebrow', '.article-head > h1', '.article-head > .intro',
    ].join(', '));
    opener.forEach((node, index) => {
      play(node, {
        opacity: [0.15, 1],
        transform: [`translate(${origin * 22}px, 11px)`, 'translate(0, 0)'],
      }, 0.48, index * 0.07);
    });

    const targets = all([
      '.field-list > li', '.section-head', '.promos > a', '.interview', '.campus-entry', '.archive-entry',
      '#main .prose > *', '#main .reading > .button', '#main .reading > .next', '#main > section.reading > .button',
    ].join(', '));
    if (targets.length) {
      const initialViewport = window.innerHeight;
      const initiallyVisible = new Set(targets.filter(node => node.getBoundingClientRect().top < initialViewport));
      const showOnFocus = (event: FocusEvent) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        for (const [node, control] of running) {
          if (node.contains(target) && node.matches('#main *')) control.cancel();
        }
      };
      document.addEventListener('focusin', showOnFocus);
      disposers.push(() => document.removeEventListener('focusin', showOnFocus));
      disposers.push(inView(targets, element => {
        const node = element as HTMLElement;
        const index = node.parentElement ? Array.from(node.parentElement.children).indexOf(node) : 0;
        const delay = (initiallyVisible.has(node) && opener.length ? 0.14 : 0) + (index % 4) * 0.055;
        play(node, { opacity: [0.22, 1], transform: ['translateY(26px)', 'translateY(0px)'] }, 0.48, delay);
        // Keyboard focus must never wait for an entrance animation to finish.
        if (node.contains(document.activeElement)) running.get(node)?.cancel();
      }, { margin: '0px 0px -5% 0px' }));
    }
  }

  disposers.push(hover('.field-card, .button, .cover-wrap, .promos > a', (element) => {
    const item = element as HTMLElement;
    const node = item.querySelector<HTMLElement>('.card-arrow') ?? item.querySelector<HTMLElement>('.icon, img');
    const isCover = item.classList.contains('cover-wrap');
    if (!isCover) play(item, { transform: 'translateY(-4px)' }, 0.24);
    if (node) play(node, { transform: isCover ? 'scale(1.075)' : `translateX(${-origin * 9}px)` }, 0.25);
    return () => {
      if (!isCover) play(item, { transform: 'translateY(0px)' }, 0.24);
      if (node) play(node, { transform: isCover ? 'scale(1)' : 'translateX(0px)' }, 0.25);
    };
  }));

  const article = document.querySelector<HTMLElement>('.reading .article-head')?.closest('article');
  const progress = document.querySelector<HTMLElement>('.reading-progress');
  if (article && progress) {
    progress.hidden = false;
    disposers.push(scroll((value: number) => {
      progress.style.transform = `scaleX(${Math.max(0, Math.min(1, value))})`;
    }, { target: article, offset: ['start start', 'end end'] }));
    disposers.push(() => { progress.hidden = true; });
  }

  cleanup = () => {
    for (const dispose of disposers) dispose();
    for (const control of running.values()) control.cancel();
    running.clear();
    cleanup = undefined;
  };
}

setupMast(preference);
setup();
preference.addEventListener('change', setup);
