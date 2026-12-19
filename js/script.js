// Shared JavaScript for all CÃ©leste Amour CafÃ© pages.
// Remembers the visitor's music choice for the current browser tab.

(() => {
  'use strict';

  const MUSIC_CHOICE_KEY = 'celesteAmourMusicChoice';
  const gate = document.getElementById('musicGate');
  const site = document.getElementById('siteContent');

  function readMusicChoice() {
    try {
      return sessionStorage.getItem(MUSIC_CHOICE_KEY);
    } catch (error) {
      // The site remains usable if browser storage is unavailable.
      return null;
    }
  }

  function saveMusicChoice(choice) {
    try {
      sessionStorage.setItem(MUSIC_CHOICE_KEY, choice);
    } catch (error) {
      // The choice cannot persist in browsers that block session storage.
    }
  }

  function showSite() {
    if (gate) gate.style.display = 'none';
    if (site) site.style.display = 'block';
    document.body.classList.remove('gate-active');
  }

  function showGate() {
    if (gate) gate.style.display = 'flex';
    if (site) site.style.display = 'none';
    document.body.classList.add('gate-active');
  }

  function tryPlayMusic() {
    const audio = document.getElementById('bgAudio');
    if (!audio) return;

    // Browsers may block playback after a page navigation. The site still works.
    const playback = audio.play();
    if (playback && typeof playback.catch === 'function') {
      playback.catch(() => {
        // Autoplay restrictions are controlled by the browser.
      });
    }
  }

  // Called by the Yes / No buttons in the music welcome screen.
  function enterSite(playMusic) {
    const choice = playMusic ? 'yes' : 'no';
    saveMusicChoice(choice);
    showSite();

    if (playMusic) tryPlayMusic();
  }

  // Keep inline onclick="enterSite(true/false)" buttons working.
  window.enterSite = enterSite;

  // Do not reopen the welcome screen after the visitor has chosen.
  // This check runs on every page because the shared script is used site-wide.
  const savedMusicChoice = readMusicChoice();
  if (savedMusicChoice === 'yes' || savedMusicChoice === 'no') {
    showSite();
    if (savedMusicChoice === 'yes') tryPlayMusic();
  } else if (gate && site) {
    showGate();
  } else {
    // Pages without a music gate should display normally.
    document.body.classList.remove('gate-active');
  }

  // Gallery filters (only have an effect on gallery.html).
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

  // Decorative cherry-blossom animation. Stops after 40 seconds per page.
  const blossomSymbols = ['ðŸŒ¸', 'ðŸŒ¸', 'âœ¿'];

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
})();
