
// Shared JavaScript for all Céleste Amour Café pages.

// Remember the visitor's music choice during this browsing session.
const MUSIC_CHOICE_KEY = 'celesteAmourMusicChoice';

let savedMusicChoice = null;

try {
  savedMusicChoice = sessionStorage.getItem(MUSIC_CHOICE_KEY);
} catch (error) {
  // Continue normally if session storage is unavailable.
}

// Show the welcome screen only if the visitor has not chosen yet.
if (savedMusicChoice === 'yes' || savedMusicChoice === 'no') {
  const gate = document.getElementById('musicGate');
  const site = document.getElementById('siteContent');

  if (gate) gate.style.display = 'none';
  if (site) site.style.display = 'block';

  document.body.classList.remove('gate-active');

  // Try to resume music if the visitor previously chose Yes.
  if (savedMusicChoice === 'yes') {
    const audio = document.getElementById('bgAudio');

    if (audio) {
      audio.play().catch(() => {
        // Browser autoplay restrictions may prevent playback.
      });
    }
  }
} else {
  document.body.classList.add('gate-active');
}

// Handle the visitor's first music choice.
function enterSite(playMusic) {
  const gate = document.getElementById('musicGate');
  const site = document.getElementById('siteContent');

  try {
    sessionStorage.setItem(
      MUSIC_CHOICE_KEY,
      playMusic ? 'yes' : 'no'
    );
  } catch (error) {
    // The website can still work if storage is unavailable.
  }

  if (gate) gate.style.display = 'none';
  if (site) site.style.display = 'block';

  document.body.classList.remove('gate-active');

  if (playMusic) {
    const audio = document.getElementById('bgAudio');

    if (audio) {
      audio.play().catch(() => {
        // Some browsers may block playback.
      });
    }
  }
}

// Gallery filters.
const galleryFilters = document.querySelectorAll('.gallery-filter');
const galleryCards = document.querySelectorAll('.gallery-card');

galleryFilters.forEach((button) => {
  button.addEventListener('click', () => {
    galleryFilters.forEach((item) => item.classList.remove('active'));
    button.classList.add('active');

    const filter = button.dataset.filter;

    galleryCards.forEach((card) => {
      const visible =
        filter === 'all' || card.dataset.category === filter;

      card.classList.toggle('hidden', !visible);
    });
  });
});

// Decorative cherry-blossom animation.
const blossomSymbols = ['🌸', '🌸', '✿'];

function createBlossom() {
  const blossom = document.createElement('div');

  blossom.classList.add('cherry-blossom');
  blossom.textContent =
    blossomSymbols[Math.floor(Math.random() * blossomSymbols.length)];

  blossom.style.left = Math.random() * 100 + 'vw';

  const duration = Math.random() * 4 + 5;

  blossom.style.fontSize = (Math.random() * 12 + 14) + 'px';
  blossom.style.animationDuration = duration + 's';

  document.body.appendChild(blossom);

  window.setTimeout(() => blossom.remove(), (duration + 1) * 1000);
}

const blossomInterval = window.setInterval(createBlossom, 220);

window.setTimeout(() => {
  window.clearInterval(blossomInterval);
}, 40000);
