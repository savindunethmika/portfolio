/**
 * Card carousels for skills, certificates and projects.
 *
 *  - Phones (<= 600px): the row is a swipeable carousel, one dot per card.
 *  - Larger screens:    cards are split into pages of `perPage` cards,
 *                       with prev/next buttons and one dot per page
 *                       (a mouse can't swipe, so the buttons do that job).
 *
 * Add as many cards as you like in scripts/data/*.js — pages and dots are
 * created automatically. No controls appear if everything fits on one page.
 */

const DESKTOP_QUERY = window.matchMedia('(min-width: 601px)');

const CAROUSELS = [
  { selector: '.js-skills-container', perPage: 10 },
  { selector: '.js-certificate-container', perPage: 6 },
  { selector: '.js-projects-container', perPage: 6 }
];

function createArrow(direction) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `carousel-arrow carousel-${direction}`;
  button.setAttribute('aria-label', direction === 'prev' ? 'Previous cards' : 'Next cards');
  button.innerHTML = `<i class="fa-solid fa-chevron-${direction === 'prev' ? 'left' : 'right'}"></i>`;
  return button;
}

function setupCarousel({ selector, perPage }) {
  const container = document.querySelector(selector);
  if (!container) return;

  const cards = Array.from(container.children);
  if (cards.length <= 1) return;

  const pageCount = Math.ceil(cards.length / perPage);

  // ---------- Controls: [ < ]  • • •  [ > ] ----------
  const controls = document.createElement('div');
  controls.className = 'carousel-controls';

  const prevButton = createArrow('prev');
  const nextButton = createArrow('next');
  const dotsContainer = document.createElement('div');
  dotsContainer.className = 'carousel-dots';

  controls.append(prevButton, dotsContainer, nextButton);
  container.after(controls);

  let dots = [];
  let page = 0;

  const buildDots = (count, label, onClick) => {
    dotsContainer.replaceChildren();
    dots = Array.from({ length: count }, (_, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel-dot';
      dot.setAttribute('aria-label', `${label} ${index + 1}`);
      dot.addEventListener('click', () => onClick(index));
      dotsContainer.appendChild(dot);
      return dot;
    });
  };

  // ---------- Phone mode: swipe ----------

  // Highlight the dot of the card closest to the carousel's centre.
  const updateActiveDot = () => {
    const centre = container.scrollLeft + container.clientWidth / 2;
    let closest = 0;
    let closestDistance = Infinity;

    cards.forEach((card, index) => {
      const distance = Math.abs(centre - (card.offsetLeft + card.offsetWidth / 2));
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = index;
      }
    });

    dots.forEach((dot, index) => dot.classList.toggle('active', index === closest));
  };

  // ---------- Desktop mode: pages ----------

  const setVisiblePage = (target) => {
    cards.forEach((card, index) => {
      card.classList.toggle('is-off-page', Math.floor(index / perPage) !== target);
    });
  };

  // Keep the section the same height on every page, so the content below
  // (and the controls) doesn't jump when the last page has fewer cards.
  const lockHeight = () => {
    container.style.minHeight = '';
    let tallest = 0;

    for (let target = 0; target < pageCount; target++) {
      setVisiblePage(target);
      tallest = Math.max(tallest, container.offsetHeight);
    }

    setVisiblePage(page);
    container.style.minHeight = `${tallest}px`;
  };

  const goToPage = (target, animate = true) => {
    page = Math.min(Math.max(target, 0), pageCount - 1);
    setVisiblePage(page);

    dots.forEach((dot, index) => dot.classList.toggle('active', index === page));
    prevButton.disabled = page === 0;
    nextButton.disabled = page === pageCount - 1;

    if (!animate) return;

    // Replay the entrance animation for cards that were already revealed.
    cards.forEach((card, index) => {
      if (Math.floor(index / perPage) !== page || !card.classList.contains('show')) return;
      card.classList.remove('page-in');
      void card.offsetWidth; // restart the animation
      card.classList.add('page-in');
      card.addEventListener('animationend', () => card.classList.remove('page-in'), { once: true });
    });
  };

  prevButton.addEventListener('click', () => goToPage(page - 1));
  nextButton.addEventListener('click', () => goToPage(page + 1));

  // ---------- Switch between the two modes ----------

  const applyMode = () => {
    container.removeEventListener('scroll', updateActiveDot);
    container.style.minHeight = '';

    if (DESKTOP_QUERY.matches) {
      controls.hidden = pageCount <= 1;
      buildDots(pageCount, 'Go to page', (index) => goToPage(index));
      page = Math.min(page, pageCount - 1);
      lockHeight();
      goToPage(page, false);
    } else {
      cards.forEach((card) => card.classList.remove('is-off-page', 'page-in'));
      controls.hidden = false;
      buildDots(cards.length, 'Go to card', (index) => {
        cards[index].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      });
      container.addEventListener('scroll', updateActiveDot, { passive: true });
      updateActiveDot();
    }
  };

  DESKTOP_QUERY.addEventListener('change', applyMode);
  applyMode();

  // Card heights change with the window width / once web fonts have loaded.
  let resizeTimer;
  const refreshHeight = () => {
    if (!DESKTOP_QUERY.matches) return;
    lockHeight();
  };

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refreshHeight, 150);
  });
  window.addEventListener('load', refreshHeight);
}

export function setupCarousels() {
  CAROUSELS.forEach(setupCarousel);
}
