# Cely IA

Ton styliste personnel : application de dressing intelligent assistée par IA.

Ce dépôt contient le **site vitrine** de Cely IA : une page statique (HTML, CSS, JavaScript, sans dépendance ni étape de build) qui présente l'application et recueille les inscriptions à la liste d'attente.

## Lancer le site en local

Ouvre simplement `index.html` dans un navigateur, ou sers le dossier :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

## Structure

```
index.html            Page unique (sections : accueil, constat, fonctionnalités,
                      comment ça marche + démo, écrans, tarifs, bientôt,
                      confidentialité, FAQ, liste d'attente)
assets/css/style.css  Styles (palette et typographies de la maquette de l'app)
assets/js/main.js     Menu mobile, animations, démo de tenues, lightbox, formulaire
assets/img/           Captures de la maquette et favicon
```

## Mise en ligne

Le site est 100 % statique : il peut être publié tel quel sur GitHub Pages
(Settings → Pages → branche `main`, dossier `/`), Netlify, Vercel ou tout hébergeur.

## À faire avant la mise en ligne

- **Formulaire de liste d'attente** : il valide l'email et le consentement mais n'envoie
  encore rien. Le brancher sur un service d'emailing (Brevo, Mailchimp, Formspree…)
  dans `assets/js/main.js`, de préférence hébergé dans l'UE.
- Ajouter les mentions légales, la politique de confidentialité et la gestion des cookies.
- Remplacer les captures par les visuels définitifs et ajouter le logo officiel une fois fournis.
