import { animate } from 'motion/mini';
import { hover, inView, scroll } from 'motion';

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
    running.get(node)?.cancel();
    const control = animate(node, frames, { duration, delay, ease: [...ease] });
    running.set(node, control);
  }

  all('.hero-copy > *').forEach((node, index) => {
    play(node, { opacity: [0, 1], transform: [`translateX(${origin * 12}px)`, 'translateX(0px)'] }, 0.28, index * 0.025);
  });
  all('.cover-feature').forEach(node => {
    play(node, { opacity: [0.2, 1], transform: ['translateY(12px) scale(.98)', 'translateY(0px) scale(1)'] }, 0.4, 0.05);
  });
  all('.hero-stars span').forEach((node, index) => {
    play(node, { opacity: [0, 0.85, 1], transform: ['scale(.75)', 'scale(1.18)', 'scale(1)'] }, 0.7, index * 0.07);
  });

  // Leave visible content untouched before JavaScript or when navigating to an anchor.
  const targets = all('.field-list > li, .section-head, .promos > a, .interview-grid > .interview, .campus-entry, .archive-entry')
    .filter(node => node.getBoundingClientRect().top > window.innerHeight && !window.location.hash);
  if (targets.length) {
    disposers.push(inView(targets, element => {
      const node = element as HTMLElement;
      const index = node.parentElement ? Array.from(node.parentElement.children).indexOf(node) : 0;
      play(node, { opacity: [0.35, 1], transform: ['translateY(10px)', 'translateY(0px)'] }, 0.26, (index % 4) * 0.025);
    }, { margin: '0px 0px -6% 0px' }));
  }

  disposers.push(hover('.field-card, .button, .cover-wrap, .promos > a', (element) => {
    const node = element.querySelector<HTMLElement>('.card-arrow, .icon, img') ?? element as HTMLElement;
    const isCover = element.classList.contains('cover-wrap');
    play(node, { transform: isCover ? 'scale(1.035)' : `translateX(${-origin * 4}px)` }, 0.2);
    return () => play(node, { transform: isCover ? 'scale(1)' : 'translateX(0px)' }, 0.2);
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

setup();
preference.addEventListener('change', setup);
