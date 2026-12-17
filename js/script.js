// Shared JavaScript for all Céleste Amour Café pages.

// Music welcome screen: the site is revealed after the visitor chooses.
document.body.classList.add('gate-active');

function enterSite(playMusic) {
  const gate = document.getElementById('musicGate');
  const site = document.getElementById('siteContent');
  if (gate) gate.style.display = 'none';
  if (site) site.style.display = 'block';
  document.body.classList.remove('gate-active');

  if (playMusic) {
    const audio = document.getElementById('bgAudio');
    if (audio) audio.play().catch(() => {
      // Some browsers may block playback; the rest of the site still works.
    });
  }
}

// Gallery filters (runs only on gallery.html, where these elements exist).
const galleryFilters = document.querySelectorAll('.gallery-filter');
const galleryCards = document.querySelectorAll('.gallery-card');

galleryFilters.forEach((button) => {
  button.addEventListener('click', () => {
    galleryFilters.forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    galleryCards.forEach((card) => {
      const visible = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !visible);
    });
  });
});

// Decorative cherry-blossom animation.
const blossomSymbols = ['🌸', '🌸', '✿'];
function createBlossom() {
  const blossom = document.createElement('div');
  blossom.classList.add('cherry-blossom');
  blossom.textContent = blossomSymbols[Math.floor(Math.random() * blossomSymbols.length)];
  blossom.style.left = Math.random() * 100 + 'vw';
  const duration = Math.random() * 4 + 5;
  blossom.style.fontSize = (Math.random() * 12 + 14) + 'px';
  blossom.style.animationDuration = duration + 's';
  document.body.appendChild(blossom);
  window.setTimeout(() => blossom.remove(), (duration + 1) * 1000);
}
const blossomInterval = window.setInterval(createBlossom, 220);
window.setTimeout(() => window.clearInterval(blossomInterval), 40000);
