// Shared JavaScript for all Céleste Amour Café pages.
// Keeps the audio element alive while visitors move between the HTML pages.

(() => {
  'use strict';

  const MUSIC_CHOICE_KEY = 'celesteAmourMusicChoice';
  const gate = document.getElementById('musicGate');
  const site = document.getElementById('siteContent');
  const audio = document.getElementById('bgAudio');

  function readMusicChoice() {
    try {
      return sessionStorage.getItem(MUSIC_CHOICE_KEY);
    } catch (error) {
      return null;
    }
  }

  function saveMusicChoice(choice) {
    try {
      sessionStorage.setItem(MUSIC_CHOICE_KEY, choice);
    } catch (error) {
      // The website still works if storage is unavailable.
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

  function playBackgroundMusic() {
    if (!audio) return;

    const result = audio.play();
    if (result && typeof result.catch === 'function') {
      result.catch(() => {
        // Playback may be blocked after a full browser refresh.
        // In-page navigation below avoids that reload and keeps audio playing.
      });
    }
  }

  // Called directly by the welcome-screen buttons.
  function enterSite(playMusic) {
    saveMusicChoice(playMusic ? 'yes' : 'no');
    showSite();

    if (playMusic) {
      playBackgroundMusic();
    } else if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }

  // Keep the existing inline button handlers working.
  window.enterSite = enterSite;

  const savedChoice = readMusicChoice();
  if (savedChoice === 'yes' || savedChoice === 'no') {
    showSite();
    if (savedChoice === 'yes') playBackgroundMusic();
  } else if (gate && site) {
    showGate();
  } else {
    document.body.classList.remove('gate-active');
  }

  // Set up gallery filters whenever the Gallery page is displayed.
  function initialiseGalleryFilters() {
    const filters = document.querySelectorAll('.gallery-filter');
    const cards = document.querySelectorAll('.gallery-card');

    filters.forEach((button) => {
      if (button.dataset.filterReady === 'true') return;
      button.dataset.filterReady = 'true';

      button.addEventListener('click', () => {
        filters.forEach((item) => item.classList.remove('active'));
        button.classList.add('active');

        const selectedFilter = button.dataset.filter;
        cards.forEach((card) => {
          const visible =
            selectedFilter === 'all' ||
            card.dataset.category === selectedFilter;
          card.classList.toggle('hidden', !visible);
        });
      });
    });
  }

  initialiseGalleryFilters();

  // Load another local HTML page into the existing site wrapper.
  // The audio element is outside #siteContent, so it is never replaced.
  let navigationNumber = 0;

  async function loadPage(url, addHistoryEntry = true) {
    const thisNavigation = ++navigationNumber;

    try {
      const response = await fetch(url.href, {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-cache'
      });

      if (!response.ok) {
        throw new Error(`Page request failed: ${response.status}`);
      }

      const html = await response.text();
      const nextDocument = new DOMParser().parseFromString(html, 'text/html');
      const nextSite = nextDocument.getElementById('siteContent');

      // If the requested page is not part of this site's page structure,
      // let the browser handle it normally.
      if (!nextSite || thisNavigation !== navigationNumber) {
        if (thisNavigation === navigationNumber) {
          window.location.href = url.href;
        }
        return;
      }

      const currentSite = document.getElementById('siteContent');
      if (!currentSite) {
        window.location.href = url.href;
        return;
      }

      currentSite.innerHTML = nextSite.innerHTML;
      document.title = nextDocument.title || 'Céleste Amour Café';

      if (addHistoryEntry) {
        window.history.pushState({ cafePage: true }, '', url.href);
      }

      // Re-attach page-specific behaviour after replacing the page content.
      initialiseGalleryFilters();
      showSite();

      // Keep the existing audio element and its playback untouched.
      if (readMusicChoice() === 'yes' && audio && audio.paused) {
        playBackgroundMusic();
      }

      requestAnimationFrame(() => {
        if (url.hash) {
          const targetId = decodeURIComponent(url.hash.slice(1));
          const target = document.getElementById(targetId);
          if (target) {
            target.scrollIntoView();
          } else {
            window.scrollTo(0, 0);
          }
        } else {
          window.scrollTo(0, 0);
        }
      });
    } catch (error) {
      // If fetching the page fails, use ordinary navigation as a fallback.
      window.location.href = url.href;
    }
  }

  // Intercept links to this site's own .html pages. External links,
  // downloads, new tabs and modified clicks retain normal browser behaviour.
  document.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const link = event.target.closest('a[href]');
    if (!link || link.hasAttribute('download')) return;
    if (link.target && link.target !== '_self') return;
    if (link.relList.contains('external')) return;

    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin) return;
    if (!/\.html$/i.test(destination.pathname)) return;

    // Let same-page anchor links behave normally.
    if (
      destination.pathname === window.location.pathname &&
      destination.search === window.location.search
    ) {
      return;
    }

    event.preventDefault();
    loadPage(destination, true);
  });

  // Browser Back and Forward should also swap page content without
  // destroying the currently playing audio element.
  window.addEventListener('popstate', () => {
    loadPage(new URL(window.location.href), false);
  });

  // Decorative cherry-blossom animation, limited to 40 seconds.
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
  window.setTimeout(() => window.clearInterval(blossomInterval), 40000);
})();
