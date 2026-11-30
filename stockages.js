/* ================================================================
     4. STOCKAGE — chargement et sauvegarde des publications/session
     ================================================================ */
  const STORAGE_KEY = 'kadea-social';

  function loadPosts() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(stored) ? stored : getSeedPosts();
    } catch {
      return getSeedPosts();
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch (error) {
      console.warn('Sauvegarde indisponible', error);
    }
  }

  function loadSession() {
    try { return JSON.parse(sessionStorage.getItem('connect-session') || 'null'); }
    catch { return null; }
  }

  function saveSession(identity) {
    try { sessionStorage.setItem('connect-session', JSON.stringify(identity)); }
    catch { /* La session reste active pour cet onglet. */ }
  }

  function clearSession() {
    try { sessionStorage.removeItem('connect-session'); }
    catch { /* Rien à effacer. */ }
  }

  posts = loadPosts();

  /* APP — branchement des interactions de l’interface */
  search?.addEventListener('input', render);
  document.querySelector('#clearSearch')?.addEventListener('click', () => { search.value = ''; render(); search.focus(); });

  document.querySelectorAll('.top-menu a').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    document.querySelectorAll('.top-menu a').forEach(item => item.classList.remove('active'));
    link.classList.add('active');
    selectedTab = link.textContent.trim();
    render();
  }));

  document.querySelectorAll('.sidebar nav a').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    document.querySelectorAll('.sidebar nav a').forEach(item => item.classList.remove('active'));
    link.classList.add('active');
    const label = link.textContent.trim();
    if (label === 'Newsfeed') { selectedTab = 'Posts'; render(); }
    else alert(`${label} : cette section est prête à être connectée à une fonctionnalité dédiée.`);
  }));

  document.querySelectorAll('.request').forEach(request => {
    request.querySelectorAll('button').forEach((button, index) => button.addEventListener('click', () => {
      const name = request.querySelector('span')?.textContent || 'Cette personne';
      request.remove();
      if (index === 0) alert(`${name} a été ajouté(e) à vos amis.`);
      else alert(`Demande de ${name} refusée.`);
    }));
  });

  // Barre latérale gauche : ouverture/fermeture du menu.
  const SidebarMenu = (() => {
    const panel = document.querySelector('#sidebar');
    const toggleButton = document.querySelector('#menuBtn');
    const logoButton = panel?.querySelector('.logo');
    if (!panel || !toggleButton) return { close() {} };

    const overlay = document.createElement('button');
    overlay.type = 'button';
    overlay.className = 'sidebar-overlay';
    overlay.setAttribute('aria-label', 'Fermer le menu latéral');
    document.body.append(overlay);

    function setOpen(open) {
      panel.classList.toggle('is-open', open);
      document.querySelector('.container')?.classList.toggle('sidebar-hidden', !open);
      overlay.classList.toggle('is-visible', open && window.matchMedia('(max-width: 1279px)').matches);
      toggleButton.setAttribute('aria-expanded', String(open));
      toggleButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    }

    logoButton?.setAttribute('role', 'button');
    logoButton?.setAttribute('tabindex', '0');
    logoButton?.setAttribute('aria-label', 'Afficher ou masquer le menu latéral');
    logoButton?.setAttribute('title', 'Afficher ou masquer le menu');
    logoButton?.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));
    logoButton?.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setOpen(!panel.classList.contains('is-open'));
      }
    });

    toggleButton.setAttribute('aria-controls', 'sidebar');
    const desktop = window.matchMedia('(min-width: 1280px)').matches;
    setOpen(desktop);
    toggleButton.addEventListener('click', () => setOpen(!panel.classList.contains('is-open')));
    overlay.addEventListener('click', () => setOpen(false));
    panel.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') setOpen(false);
    });

    return { close: () => setOpen(false) };
  })();

  const audio = document.querySelector('.music-controls audio');
  const musicButtons = document.querySelectorAll('.music-controls button');
  musicButtons[0]?.addEventListener('click', () => { if (audio) audio.currentTime = 0; });
  musicButtons[1]?.addEventListener('click', () => {
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => alert('Le fichier audio est introuvable ou ne peut pas être lu.'));
    else audio.pause();
  });
  musicButtons[2]?.addEventListener('click', () => { if (audio) audio.currentTime = audio.duration || 0; });

  document.querySelectorAll('.stories img, .recent img, .post img').forEach(image => {
    image.tabIndex = 0;
    image.style.cursor = 'zoom-in';
    image.addEventListener('click', () => {
      const overlay = document.createElement('div');
      overlay.className = 'image-preview';
      overlay.innerHTML = `<button type="button" aria-label="Fermer">×</button><img src="${escapeHTML(image.src)}" alt="${escapeHTML(image.alt)}">`;
      document.body.append(overlay);
      overlay.addEventListener('click', event => { if (event.target === overlay || event.target.tagName === 'BUTTON') overlay.remove(); });
      document.addEventListener('keydown', function closeOnEscape(keyEvent) {
        if (keyEvent.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', closeOnEscape); }
      }, { once: true });
    });
  });


  
  render();