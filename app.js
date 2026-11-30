/* ================================================================
     1. APP — démarrage, connexion et événements de l’interface
     ================================================================ */
  const feed = document.querySelector('#feed');
  const form = document.querySelector('#postForm');
  const textInput = document.querySelector('#postText');
  const counter = document.querySelector('#charCount');
  const search = document.querySelector('#search');
  const emptyMessage = document.querySelector('#emptyMessage');
  let currentUser = { name: 'Daniel', email: '', avatar: 'image/_ (10).jpeg' };
  const identityModal = document.querySelector('#identityModal');
  const identityForm = document.querySelector('#identityForm');

  function setCurrentUser(user) {
    currentUser = {
      name: user.name,
      email: user.email || '',
      avatar: 'image/_ (10).jpeg'
    };
    const composerAvatar = document.querySelector('#postForm > img');
    if (composerAvatar) composerAvatar.alt = `Profil de ${currentUser.name}`;
    const musicUser = document.querySelector('.music-user span');
    if (musicUser) {
      musicUser.textContent = '';
      musicUser.append(document.createTextNode(currentUser.name));
      const status = document.createElement('small');
      status.textContent = 'connecté';
      musicUser.append(status);
    }
  }

  function closeLoginBox() {
    if (!identityModal) return;
    identityModal.classList.add('is-hidden');
    identityModal.hidden = true;
    identityModal.style.display = 'none';
    identityModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('login-open');
  }

  function openLoginBox() {
    if (!identityModal) return;
    identityModal.classList.remove('is-hidden');
    identityModal.hidden = false;
    identityModal.style.display = 'grid';
    identityModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('login-open');
    document.querySelector('#userName')?.focus();
  }

  try {
    const activeIdentity = loadSession();
    if (activeIdentity?.name && activeIdentity?.email) {
      setCurrentUser(activeIdentity);
      closeLoginBox();
    } else {
      openLoginBox();
    }
  } catch {
    openLoginBox();
  }

  identityForm?.addEventListener('submit', event => {
    event.preventDefault();
    if (!identityForm.checkValidity()) {
      identityForm.reportValidity();
      return;
    }
    const identity = {
      name: document.querySelector('#userName').value.trim(),
      email: document.querySelector('#userEmail').value.trim()
    };
    if (!identity.name || !identity.email) return;
    saveSession(identity);
    setCurrentUser(identity);
    closeLoginBox();
  });

  // Déconnexion disponible depuis le lecteur, sans ajouter de dépendance serveur.
  const logoutButton = document.createElement('button');
  logoutButton.type = 'button';
  logoutButton.className = 'logout-button';
  logoutButton.textContent = 'Se déconnecter';
  logoutButton.addEventListener('click', () => {
    clearSession();
    openLoginBox();
  });

  document.querySelector('.music-user')?.append(logoutButton);
  let selectedTab = 'Posts';
