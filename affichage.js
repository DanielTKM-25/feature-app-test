 /* ================================================================
     3. AFFICHAGE — dates, cartes de publication et rendu du fil
     ================================================================ */
  function relativeDate(timestamp) {
    const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
    if (minutes < 1) return 'à l’instant';
    if (minutes < 60) return `il y a ${minutes} min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `il y a ${hours} h`;
    return `il y a ${Math.floor(hours / 24)} j`;
  }

  function renderPost(post) {
    const images = post.images?.length ? `<div class="post-images">${post.images.map(src => `<img src="${escapeHTML(src)}" alt="Image de la publication">`).join('')}</div>` : '';
    const comments = post.commentsList?.length ? `<div class="comments-list">${post.commentsList.map(comment => `<p><strong>${escapeHTML(comment.author)} :</strong> ${escapeHTML(comment.text)}</p>`).join('')}</div>` : '';
    return `<article class="post ${post.mine ? 'my-post' : ''}" data-post-id="${escapeHTML(post.id)}">
      <div class="post-header"><img class="avatar" src="${escapeHTML(post.avatar)}" alt="Profil de ${escapeHTML(post.author)}"><div class="author"><h3>${escapeHTML(post.author)}${post.mine ? ' <small>(vous)</small>' : ''}</h3><small>${relativeDate(post.createdAt)}</small></div><button class="dots" type="button" data-action="options" aria-label="Options de la publication">•••</button></div>
      <p>${escapeHTML(post.text).replace(/\n/g, '<br>')}</p>${images}${comments}
      <div class="actions"><button class="like ${post.liked ? 'is-liked' : ''}" type="button" data-action="like" aria-pressed="${post.liked}">${post.liked ? '♥️' : '♡'} <span>${post.likes}</span></button><button class="comment" type="button" data-action="comment">▢ <span>${post.comments}</span></button><button class="share" type="button" data-action="share">➦ <span>${post.shares}</span></button></div>
    </article>`;
  }

  function render() {
    const query = search.value.trim().toLocaleLowerCase('fr');
    const visible = posts.filter(post => {
      const matchesText = `${post.author} ${post.text}`.toLocaleLowerCase('fr').includes(query);
      const matchesTab = selectedTab === 'Posts' || (selectedTab === 'Photos' && post.images?.length) || (selectedTab === 'Video' && post.video);
      return matchesText && matchesTab;
    }).sort((a, b) => b.createdAt - a.createdAt);
    feed.querySelectorAll(':scope > article.post').forEach(article => article.remove());
    emptyMessage.hidden = visible.length > 0;
    visible.forEach(post => emptyMessage.insertAdjacentHTML('beforebegin', renderPost(post)));
  }

  textInput?.addEventListener('input', () => {
    counter.textContent = `${textInput.value.length}/280`;
    counter.classList.toggle('limit-reached', textInput.value.length >= 260);
  });

  form?.addEventListener('submit', event => {
    event.preventDefault();
    const text = textInput.value.trim();
    if (!text || text.length > 280) return;
    posts.unshift({ id: `post-${Date.now()}`, author: currentUser.name, avatar: currentUser.avatar, text, images: [], likes: 0, comments: 0, shares: 0, liked: false, mine: true, createdAt: Date.now(), commentsList: [] });
    save(); form.reset(); counter.textContent = '0/280'; render(); textInput.focus();
  });

  feed.addEventListener('click', async event => {
    const clickedImage = event.target.closest('article.post img');
    if (clickedImage) {
      openImagePreview(clickedImage);
      return;
    }
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const article = button.closest('[data-post-id]');
    const post = posts.find(item => item.id === article?.dataset.postId);
    if (!post) return;

    if (button.dataset.action === 'like') {
      post.liked = !post.liked;
      post.likes = Math.max(0, post.likes + (post.liked ? 1 : -1));
    } else if (button.dataset.action === 'comment') {
      const comment = prompt('Écrire un commentaire :');
      if (comment?.trim()) {
        post.commentsList ||= [];
        post.commentsList.push({ author: currentUser.name, text: comment.trim() });
        post.comments++;
      }
    } else if (button.dataset.action === 'share') {
      post.shares++;
      const shareText = `${post.author} : ${post.text}`;
      try {
        if (navigator.share) await navigator.share({ title: 'Publication Connect', text: shareText });
        else if (navigator.clipboard) await navigator.clipboard.writeText(shareText);
        else window.prompt('Copiez cette publication :', shareText);
      } catch (error) {
        if (error.name !== 'AbortError') console.warn('Partage non effectué', error);
      }
    } else if (button.dataset.action === 'options') {
      if (!post.mine) {
        alert('Vous pouvez modifier ou supprimer uniquement vos propres publications.');
        return;
      }
      const action = prompt('Tapez « modifier » ou « supprimer » :');
      if (action?.toLocaleLowerCase('fr') === 'supprimer') {
        if (confirm('Supprimer cette publication ?')) posts = posts.filter(item => item.id !== post.id);
      } else if (action?.toLocaleLowerCase('fr') === 'modifier') {
        const updated = prompt('Modifier votre publication :', post.text);
        if (updated?.trim() && updated.trim().length <= 280) post.text = updated.trim();
        else if (updated?.trim().length > 280) alert('La publication doit contenir 280 caractères maximum.');
      }
    }
    save(); render();
  });

  function openImagePreview(image) {
    const overlay = document.createElement('div');
    overlay.className = 'image-preview';
    overlay.innerHTML = `<button type="button" aria-label="Fermer">×</button><img src="${escapeHTML(image.src)}" alt="${escapeHTML(image.alt)}">`;
    document.body.append(overlay);
    overlay.addEventListener('click', event => {
      if (event.target === overlay || event.target.tagName === 'BUTTON') overlay.remove();
    });
  }
