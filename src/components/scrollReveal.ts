// Scroll effects: progress bar, parallax glows, winding line, active nav link and reveal-on-scroll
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

  const scrollLine = createScrollLine(reduceMotion);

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

    scrollLine?.update();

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

interface Point {
  x: number;
  y: number;
}

// Position in the document. offsetTop ignores the transforms used by the reveal effect.
function getPosition(element: HTMLElement): Point {
  const position = { x: 0, y: 0 };
  let current: Element | null = element;
  while (current instanceof HTMLElement) {
    position.x += current.offsetLeft;
    position.y += current.offsetTop;
    current = current.offsetParent;
  }
  return position;
}

// Sine-like curve: vertical tangents at every turning point give a soft, even wave
function buildPath(points: Point[]): string {
  return points.reduce((path, point, index) => {
    const previous = points[index - 1];
    if (!previous) {
      return `M ${point.x} ${point.y}`;
    }
    const bend = (point.y - previous.y) * 0.37;
    return `${path} C ${previous.x} ${previous.y + bend}, ${point.x} ${point.y - bend}, ${point.x} ${point.y}`;
  }, '');
}

// Draws the line from the hero to the contact button and keeps its tip in view while scrolling.
// Returns null on pages without the flow section (Impressum, Datenschutz).
function createScrollLine(reduceMotion: boolean): { update: () => void } | null {
  const hero = document.querySelector<HTMLElement>('.hero');
  const track = document.querySelector<HTMLElement>('.flow__track');
  const stations = [...document.querySelectorAll<HTMLElement>('.flow__station')];
  const button = document.querySelector<HTMLElement>('.contact__form button');
  if (!hero || !track || !button) {
    return null;
  }

  const svgNamespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNamespace, 'svg');
  svg.setAttribute('class', 'scroll-line');
  svg.setAttribute('aria-hidden', 'true');
  const background = document.createElementNS(svgNamespace, 'path');
  background.setAttribute('class', 'scroll-line__track');
  const line = document.createElementNS(svgNamespace, 'path');
  const tip = document.createElementNS(svgNamespace, 'circle');
  tip.setAttribute('class', 'scroll-line__tip');
  tip.setAttribute('r', '6');
  svg.append(background, line, tip);
  document.body.append(svg);

  if (!reduceMotion) {
    track.classList.add('is-animated');
  }

  // Lookup table: line length per height, so the tip can follow the scroll position
  let samples: { length: number; y: number }[] = [];
  let totalLength = 0;
  let stationHeights: number[] = [];

  const update = (): void => {
    if (totalLength === 0) return; // layout() has not run yet

    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const atEnd = reduceMotion || maxScroll - window.scrollY < 4;
    const targetY = atEnd ? Infinity : window.scrollY + window.innerHeight * 0.65;

    let drawn = 0;
    for (const sample of samples) {
      if (sample.y > targetY) break;
      drawn = sample.length;
    }

    line.style.strokeDasharray = `${totalLength}`;
    line.style.strokeDashoffset = `${totalLength - drawn}`;
    const end = line.getPointAtLength(drawn);
    tip.setAttribute('cx', String(end.x));
    tip.setAttribute('cy', String(end.y));
    tip.style.display = reduceMotion || drawn === 0 ? 'none' : '';

    stations.forEach((station, index) => {
      station.classList.toggle('is-reached', targetY >= (stationHeights[index] ?? 0));
    });
  };

  const layout = (): void => {
    const pageWidth = document.documentElement.clientWidth;
    const isNarrow = pageWidth <= 768;
    // Desktop: gentle wave around the page center. Phone: small wave in the left margin.
    const axis = isNarrow ? 11 : pageWidth / 2;
    const amplitude = isNarrow ? 6 : Math.min(pageWidth * 0.17, 220);
    const waveLength = isNarrow ? 420 : 650;

    const heroBottom = getPosition(hero).y + hero.offsetHeight;
    const points: Point[] = [{ x: axis + amplitude, y: heroBottom - 40 }];

    // The station dots are turning points of the wave
    stationHeights = stations.map((station, index) => {
      const position = getPosition(station);
      const isEven = index % 2 === 1;
      const dot = station.querySelector<HTMLElement>('.flow__dot');
      const dotPosition = dot ? getPosition(dot) : position;
      const y = dotPosition.y + (dot?.offsetHeight ?? 0) / 2;
      const x = dot ? dotPosition.x + dot.offsetWidth / 2 : position.x + (isEven ? station.offsetWidth : 0);
      points.push({ x, y });
      return y;
    });

    // Spread even waves between the last station and the send button
    const buttonPosition = getPosition(button);
    const buttonY = buttonPosition.y + button.offsetHeight / 2;
    const waveStart = points[points.length - 1]?.y ?? heroBottom;
    const waveEnd = buttonY - (isNarrow ? 120 : 300);
    const waves = Math.max(1, Math.round((waveEnd - waveStart) / waveLength));
    for (let wave = 1; wave <= waves; wave += 1) {
      const direction = wave % 2 === 1 ? -1 : 1;
      points.push({ x: axis + direction * amplitude, y: waveStart + ((waveEnd - waveStart) * wave) / waves });
    }

    // Final soft bend into the send button
    const last = points[points.length - 1] ?? { x: axis, y: waveEnd };
    const targetX = isNarrow ? buttonPosition.x - 2 : buttonPosition.x + button.offsetWidth + 16;
    const path = `${buildPath(points)} C ${last.x} ${buttonY - (buttonY - last.y) * 0.3}, ${last.x} ${buttonY}, ${targetX} ${buttonY}`;

    svg.setAttribute('height', String(buttonY + 20));
    background.setAttribute('d', path);
    line.setAttribute('d', path);

    totalLength = line.getTotalLength();
    const steps = 800;
    samples = Array.from({ length: steps + 1 }, (_, step) => {
      const length = (totalLength * step) / steps;
      return { length, y: line.getPointAtLength(length).y };
    });
    update();
  };

  // Recalculate when the page height or width changes (fonts, images, rotation)
  new ResizeObserver(layout).observe(document.body);

  return { update };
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
