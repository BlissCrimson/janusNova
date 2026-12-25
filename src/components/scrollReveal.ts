// Scroll effects: progress bar, parallax glows, active nav link and reveal-on-scroll
export function initScrollReveal(): void {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const progressBar = createDecoration('scroll-progress');
  const topGlow = createDecoration('glow glow--top');
  topGlow.dataset.parallax = '0.25';
  const bottomGlow = createDecoration('glow glow--bottom');
  bottomGlow.dataset.parallax = '-0.18';

  const parallaxElements = document.querySelectorAll<HTMLElement>('[data-parallax]');

  // Only in-page links can be marked as active (the legal pages link back to index.html)
  const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('nav a[href^="#"]')];

  const flowTrack = document.querySelector<HTMLElement>('.flow__track');
  const flowStations = document.querySelectorAll<HTMLElement>('.flow__station');
  if (!reduceMotion) {
    flowTrack?.classList.add('is-animated');
  }

  const handleScroll = (): void => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`;

    if (!reduceMotion) {
      parallaxElements.forEach((element) => {
        // The hero logo is positioned statically on small screens and must not drift over the text
        const isStatic = getComputedStyle(element).position === 'static';
        const offset = isStatic ? 0 : window.scrollY * Number(element.dataset.parallax);
        element.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    }

    if (flowTrack && !reduceMotion) {
      // 0 when the track enters the lower part of the viewport, 1 half a screen later
      const top = flowTrack.getBoundingClientRect().top;
      const progress = Math.min(Math.max((window.innerHeight * 0.85 - top) / (window.innerHeight * 0.5), 0), 1);
      flowTrack.style.setProperty('--flow-progress', String(progress));
      flowStations.forEach((station, index) => {
        const threshold = index / Math.max(flowStations.length - 1, 1);
        station.classList.toggle('is-reached', progress > 0 && progress >= threshold * 0.98);
      });
    }

    let activeLink = navLinks[0];
    navLinks.forEach((link) => {
      const section = document.querySelector(link.hash);
      if (section && section.getBoundingClientRect().top < window.innerHeight * 0.4) {
        activeLink = link;
      }
    });
    // The last section may be too short to reach the threshold
    if (maxScroll - window.scrollY < 4) {
      activeLink = navLinks[navLinks.length - 1];
    }
    navLinks.forEach((link) => link.classList.toggle('is-active', link === activeLink));
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (!reduceMotion) {
    revealOnScroll();
  }
}

function createDecoration(className: string): HTMLDivElement {
  const element = document.createElement('div');
  element.className = className;
  element.setAttribute('aria-hidden', 'true');
  document.body.append(element);
  return element;
}

// Fades elements in when they enter the viewport, staggered within one batch
function revealOnScroll(): void {
  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, index) => {
          const element = entry.target as HTMLElement;
          element.style.setProperty('--reveal-delay', `${index * 0.12}s`);
          element.classList.remove('reveal-hidden');
          // Drop the reveal transition afterwards so hover effects stay responsive
          window.setTimeout(() => element.classList.remove('reveal'), 1600);
          observer.unobserve(element);
        });
    },
    { rootMargin: '0px 0px -10% 0px' },
  );

  document.querySelectorAll('[data-reveal]').forEach((element) => {
    element.classList.add('reveal', 'reveal-hidden');
    observer.observe(element);
  });
}
