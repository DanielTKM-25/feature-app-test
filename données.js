/* ================================================================
     2. DONNÉES — modèle des publications et données de départ
     ================================================================ */
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function getSeedPosts() {
    const demoPosts = [
      { author: 'Aïcha Koné', avatar: 'image/08.jpeg', text: 'Belle matinée pour découvrir les idées qui font avancer notre communauté. #Abidjan #Innovation' },
      { author: 'David Yao', avatar: 'image/05.jpeg', text: 'Petit conseil du jour : avancer un peu chaque jour finit par faire une grande différence. #Motivation #Kadea' },
      { author: 'Mariam Diallo', avatar: 'image/09.jpeg', text: 'J’ai testé un nouveau café au Plateau, ambiance parfaite pour travailler ☕ #Cocody #Food' },
      { author: 'Joël N’Guessan', avatar: 'image/06.jpeg', text: 'Atelier photo ce week-end, merci à toutes les personnes venues partager leur passion ! #Photo #Culture' },
      { author: 'Fatou Bamba', avatar: 'image/10.jpeg', text: 'On prépare de belles choses pour les entrepreneurs locaux. Vos idées sont les bienvenues. #Entrepreneuriat #Abidjan' },
      { author: 'Kevin Traoré', avatar: 'image/07.jpeg', text: 'Une balade à Grand-Bassam pour recharger les batteries 🌊 #Voyage #CotedIvoire' },
      { author: 'Nadia Kouassi', avatar: 'image/01.jpeg', text: 'Ravie de rejoindre cette communauté et de découvrir vos projets ! #Communauté #Kadea' },
      { author: 'Serge Aka', avatar: 'image/02.jpeg', text: 'La tech devient plus accessible quand on apprend ensemble. Prochaine session bientôt ! #Tech #Innovation' }
    ];

    return demoPosts.map((post, index) => ({
      id: `demo-${index + 1}`,
      ...post,
      images: [],
      likes: [8, 14, 6, 11, 19, 5, 9, 12][index],
      comments: 0,
      shares: 0,
      liked: false,
      mine: false,
      createdAt: Date.now() - (index + 1) * 28 * 60000,
      commentsList: []
    }));
  }
  

  let posts;

