// Cely IA · interactions du site vitrine
(function () {
  'use strict';

  // Année du footer
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Toast
  var toastEl = document.getElementById('toast');
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  // Barre de navigation : fond au défilement
  var nav = document.getElementById('nav');
  function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 20); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu mobile
  var burger = document.getElementById('burger');
  var links = document.getElementById('nav-links');
  function setMenu(open) {
    links.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  }
  burger.addEventListener('click', function () { setMenu(!links.classList.contains('open')); });
  links.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });

  // Apparition au défilement
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  // Démo de génération de tenue
  var LOOKS = {
    travail: [
      { title: 'Look chic', sub: 'Parfait pour une journée au bureau.', items: [
        ['Blazer beige', '#D8C6A6'], ['Top noir ajusté', '#1B1714'], ['Pantalon crème', '#EFE6D6'], ['Mocassins noirs', '#231D18'], ['Sac cabas noir', '#2A231C']] },
      { title: 'Business minimal', sub: 'Sobre, net et confortable.', items: [
        ['Chemise blanche', '#F7F3EC'], ['Pantalon taille haute camel', '#B88A5A'], ['Ceinture cuir', '#5B3E2A'], ['Escarpins nude', '#D9B99B']] }
    ],
    soiree: [
      { title: 'Soirée élégante', sub: 'Pour un dîner ou un vernissage.', items: [
        ['Top noir satiné', '#16120F'], ['Pantalon large crème', '#EFE6D6'], ['Créoles dorées', '#C6A06B'], ['Sandales à talons', '#2A231C']] },
      { title: 'Noir absolu', sub: 'Intemporel, et toujours juste.', items: [
        ['Robe noire midi', '#141110'], ['Blazer oversize', '#2E2722'], ['Pochette dorée', '#C6A06B'], ['Escarpins noirs', '#1B1714']] }
    ],
    vacances: [
      { title: 'Escapade en ville', sub: 'Léger pour flâner au soleil.', items: [
        ['Combinaison lin blanche', '#F4EFE6'], ['Sandales camel', '#B88A5A'], ['Lunettes de soleil', '#2A231C'], ['Panier en osier', '#C9A97A']] },
      { title: 'Bord de mer', sub: 'Frais, simple, solaire.', items: [
        ['Chemise lin écrue', '#EDE3D1'], ['Short taille haute', '#D8C6A6'], ['Espadrilles', '#E3D3B6'], ['Chapeau de paille', '#CDB487']] }
    ],
    quotidien: [
      { title: 'Décontracté chic', sub: 'Naturel et intemporel.', items: [
        ['Blazer beige', '#D8C6A6'], ['Top blanc', '#F7F3EC'], ['Jean clair', '#9FB4C8'], ['Baskets blanches', '#F2EFEA']] },
      { title: 'Week-end cosy', sub: 'Le confort sans renoncer au style.', items: [
        ['Pull maille crème', '#EADFCC'], ['Jean droit brut', '#3E4C5E'], ['Mocassins', '#231D18'], ['Sac seau camel', '#B88A5A']] }
    ]
  };

  var chips = document.querySelectorAll('.chip');
  var lookEl = document.getElementById('demo-look');
  var titleEl = document.getElementById('look-title');
  var subEl = document.getElementById('look-sub');
  var itemsEl = document.getElementById('look-items');
  var genBtn = document.getElementById('demo-generate');
  var current = 'travail';
  var counters = { travail: 0, soiree: 0, vacances: 0, quotidien: 0 };

  function render(look) {
    titleEl.textContent = look.title;
    subEl.textContent = look.sub;
    itemsEl.innerHTML = '';
    look.items.forEach(function (it) {
      var li = document.createElement('li');
      var sw = document.createElement('span');
      sw.className = 'swatch';
      sw.style.background = it[1];
      li.appendChild(sw);
      li.appendChild(document.createTextNode(it[0]));
      itemsEl.appendChild(li);
    });
  }

  function generate(next) {
    var list = LOOKS[current];
    if (next) counters[current] = (counters[current] + 1) % list.length;
    lookEl.classList.add('loading');
    genBtn.disabled = true;
    setTimeout(function () {
      render(list[counters[current]]);
      lookEl.classList.remove('loading');
      genBtn.disabled = false;
    }, 350);
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      current = chip.dataset.occasion;
      generate(false);
    });
  });
  genBtn.addEventListener('click', function () { generate(true); });
  render(LOOKS.travail[0]);

  // Lightbox des écrans
  var lb = document.getElementById('lightbox');
  var zoomBtn = document.getElementById('zoom-btn');
  var lbClose = document.getElementById('lb-close');
  function openLb() { lb.hidden = false; document.body.style.overflow = 'hidden'; lbClose.focus(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; zoomBtn.focus(); }
  zoomBtn.addEventListener('click', openLb);
  lbClose.addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  // Formulaire liste d'attente
  // Aucun envoi serveur pour l'instant : à brancher sur un service d'emailing (voir README).
  var form = document.getElementById('signup-form');
  var email = document.getElementById('email');
  var consent = document.getElementById('consent');
  var msg = document.getElementById('form-msg');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.className = 'form-msg';
    var value = email.value.trim();
    if (!EMAIL_RE.test(value)) {
      msg.textContent = 'Merci de saisir une adresse email valide.';
      msg.classList.add('error');
      email.focus();
      return;
    }
    if (!consent.checked) {
      msg.textContent = 'Merci de cocher la case de consentement.';
      msg.classList.add('error');
      return;
    }
    msg.textContent = 'Merci ! Tu seras prévenue dès le lancement de Cely IA ✦';
    msg.classList.add('ok');
    form.reset();
    consent.checked = false;
    toast('Inscription enregistrée ✦');
  });
})();
