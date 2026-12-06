const DIRECTIONS_IMAGE = new URL('assets/mascots/knight-directions.webp', document.baseURI).href;
const REACTIONS_IMAGE = new URL('assets/mascots/knight-reactions.webp', document.baseURI).href;
const REACTION_MS = 500;
const CENTRE_DEADZONE_PX = 30;

/**
 * Hero mascot (same sprite sheets as the 404 page).
 *  - Mouse users: the knight looks toward the cursor (3x3 "directions" sheet).
 *  - Click / Enter / Space: plays a random reaction (3x3 "reactions" sheet).
 */
export function setupMascot() {
  const mascot = document.getElementById('heroMascot');
  if (!mascot) return;

  let isReacting = false;
  let reactionTimeout;

  const showDirection = (column, row) => {
    const positions = [0, 50, 100];
    mascot.style.backgroundImage = `url("${DIRECTIONS_IMAGE}")`;
    mascot.style.backgroundPosition = `${positions[column]}% ${positions[row]}%`;
  };

  if (window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('pointermove', (event) => {
      if (isReacting || event.pointerType === 'touch') return;

      const rect = mascot.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);

      if (Math.hypot(dx, dy) < CENTRE_DEADZONE_PX) {
        showDirection(1, 1);
        return;
      }

      let column = 1;
      let row = 1;
      if (dx < -Math.abs(dy) * 0.4) column = 0;
      if (dx > Math.abs(dy) * 0.4) column = 2;
      if (dy < -Math.abs(dx) * 0.4) row = 0;
      if (dy > Math.abs(dx) * 0.4) row = 2;

      showDirection(column, row);
    });
  }

  const react = () => {
    isReacting = true;
    clearTimeout(reactionTimeout);

    const cell = Math.floor(Math.random() * 9);
    mascot.style.backgroundImage = `url("${REACTIONS_IMAGE}")`;
    mascot.style.backgroundPosition = `${(cell % 3) * 50}% ${Math.floor(cell / 3) * 50}%`;
    mascot.classList.add('is-reacting');

    reactionTimeout = setTimeout(() => {
      isReacting = false;
      mascot.classList.remove('is-reacting');
      showDirection(1, 1);
    }, REACTION_MS);
  };

  mascot.addEventListener('click', react);
  mascot.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      react();
    }
  });
}
