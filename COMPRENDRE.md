# Comprendre mon site

Ce fichier explique comment fonctionne mon site, fichier par fichier. Il est fait pour être lu avec le code ouvert à côté, et complété par mes propres notes (section finale).

**Méthode de lecture** : pour chaque fichier, lire d'abord "À quoi il sert", puis suivre la visite guidée en regardant le vrai code. Avant de tester une modification, essayer de **prédire** ce qui va se passer.

---

## 1. Vue d'ensemble

### L'arborescence

```
mon-site/
├── index.html          Page d'accueil (chat, paliers, grille d'articles)
├── page.html           Modèle unique de page d'article (photos + texte)
├── admin.html          Outil PRIVÉ pour publier un article (utilisé en local)
├── css/
│   ├── style.css       Apparence de tout le site
│   └── page.css        Apparence supplémentaire des pages d'article
├── data/
│   └── posts.json      La liste de tous les articles (titre, texte, photos)
├── images/
│   ├── A.gif, ...      Images du chat et des paliers
│   └── posts/          Photos des articles (créé par admin.html)
├── videos/
│   └── chat.mp4        Vidéo du palier 75
└── .gitignore          Liste de fichiers que Git doit ignorer
```

### Le rôle de chaque langage (l'image de la maison)

| Langage | Rôle | Question à laquelle il répond |
|---|---|---|
| **HTML** | La structure : les murs et les pièces | *Qu'est-ce qui existe sur la page ?* |
| **CSS** | La décoration et la disposition | *À quoi ça ressemble, et où c'est placé ?* |
| **JavaScript** | L'électricité : le comportement | *Que se passe-t-il quand on fait quelque chose ?* |
| **JSON** | Un format pour ranger des données (pas un langage de programmation) | *Quelles sont les informations ?* |

### Le principe le plus important : le pont `id` / `class`

Le HTML, le CSS et le JavaScript ne se connaissent pas directement. Ils se retrouvent grâce aux **`id`** et aux **`class`** écrits dans le HTML.

```html
<img src="images/A.gif" id="cat" onclick="petCat()">
```
```css
#cat { width: 150px; }            /* CSS : "#" cible un id */
```
```javascript
document.getElementById('cat')    // JS : retrouve l'élément par son id
```

- `id` = un nom **unique** (un seul élément dans la page). Dans le CSS : `#nom`.
- `class` = un nom **partagé** (plusieurs éléments possibles). Dans le CSS : `.nom`.

### Le schéma à retenir : "JS change la classe, CSS fait l'apparence"

Utilisé pour le mode nuit, les paliers du chat et le viewer d'images :

1. Le **CSS** prépare deux états, par exemple `#cat-mood { display: none; }` et `#cat-mood.visible { display: block; }`.
2. Le **JavaScript** ne dessine rien : il ajoute ou retire seulement une classe (`classList.add('visible')`).
3. Le **navigateur** applique alors le CSS correspondant.

Avantage : le style reste dans le CSS, le comportement dans le JS. Chacun son métier.

---

## 2. Visite guidée : `index.html`

### À quoi il sert
La page d'accueil. Elle affiche une salutation, un bouton jour/nuit, le chat à caresser (avec ses paliers), la grille des articles et la date.

### Structure

**`<head>`** : informations invisibles.
- `<meta charset="UTF-8">` : permet d'afficher les accents.
- `<meta name="viewport" ...>` : adapte la page aux téléphones.
- `<title>` : le texte de l'onglet du navigateur.
- `<link rel="stylesheet" href="css/style.css">` : charge le CSS. Sans cette ligne, la page est sans style.

**`<body>`** : tout ce qui s'affiche, de haut en bas.
- `<h1>`, `<h2>`, `<h3>` : titres de niveaux différents.
- `<p id="greeting"></p>` : un paragraphe **vide**. Le JavaScript y écrit la salutation.
- `<button onclick="changeSky()">` : au clic, exécute la fonction `changeSky()`.
- `<div class="intro">` : une boîte (`div`) qui sert à regrouper. La classe `intro` permet au CSS de la décorer.
- `<div class="chat-row">` : la boîte qui contient `chat-zone`, `chat-extra` et `chat-side`, placés en colonnes par le CSS.
- `<div id="cat-mood">` : la boîte des paliers, **cachée par le CSS** jusqu'au premier palier. Elle contient une `<img>` et une `<video>`.
- `<div class="grid" id="grid"></div>` : la grille, **vide**. Le JavaScript y crée une image cliquable par article.

**`<script>`** : tout en bas du body, **volontairement**. Le script cherche des éléments (`getElementById`) : ils doivent exister avant qu'il s'exécute.

### Le script, bloc par bloc

**1. Salutation aléatoire**
```javascript
var greeting = greetings[Math.floor(Math.random() * greetings.length)];
```
- `Math.random()` : nombre entre 0 et 1.
- `* greetings.length` : on l'étend à la taille de la liste.
- `Math.floor()` : arrondi vers le bas, ce qui donne un numéro valide (0, 1, 2, 3).
- `greetings[numéro]` : on prend la salutation correspondante. **On compte à partir de 0.**

**2. L'horloge**
```javascript
updateClock();
setInterval(updateClock, 1000);
```
`setInterval` relance la fonction toutes les 1000 ms. Le premier appel direct évite d'attendre 1 seconde avant le premier affichage.

**3. Jour / nuit**
```javascript
document.body.classList.toggle('night');
```
`toggle` = "ajoute la classe si elle n'y est pas, retire-la si elle y est". Le CSS (`body.night`) fait le reste.

**4. La grille des articles** (la partie la plus riche)
```javascript
fetch('data/posts.json', { cache: 'no-store' })
  .then(function (response) { return response.json(); })
  .then(function (posts) { ... })
  .catch(function () { ... });
```
- `fetch` va chercher un fichier. Ça prend du temps, donc le script **n'attend pas** : il continue.
- `.then(...)` = "**quand** la réponse est arrivée, fais ceci". On peut en enchaîner plusieurs.
- `.catch(...)` = "si quelque chose a échoué, fais ceci".
- Dans la boucle : `document.createElement('a')` crée un lien, `appendChild` l'ajoute à la page.
- `'page.html?id=' + post.id` : le `?id=3` est un message qu'on passe à `page.html`.

**5. Les paliers du chat**
- `moods` est un **tableau** (`[ ... ]`) d'**objets** (`{ ... }`). Chaque objet = un palier.
- Dans `petCat()`, une boucle `for` parcourt les paliers. Comme ils sont dans l'ordre croissant, le dernier atteint est gardé dans `current`.
- Si `current.video` existe, on montre la vidéo ; sinon on montre l'image.

### Notions à retenir dans ce fichier
- Variables, fonctions, conditions, boucles, tableaux, objets.
- Événements : `onclick`.
- DOM : `getElementById`, `textContent`, `classList`, `createElement`, `appendChild`.
- Asynchrone : `fetch`, `.then`, `setInterval`.

---

## 3. Visite guidée : `page.html`

### À quoi il sert
**Un seul fichier pour tous les articles.** Avant, il fallait une page HTML par article (copier-coller). Maintenant, la page est un **modèle** vide, rempli selon l'article demandé.

### Comment elle sait quel article afficher
L'adresse est `page.html?id=3`. Le script la lit :
```javascript
var params = new URLSearchParams(window.location.search);
var postId = Number(params.get('id'));
```
- `window.location.search` = la partie `?id=3` de l'adresse.
- `params.get('id')` renvoie `"3"` (du **texte**), `Number(...)` le transforme en nombre `3`. C'est nécessaire pour la comparaison `p.id === postId` (qui distingue le texte du nombre).

### Les étapes
1. Charger `data/posts.json` avec `fetch`.
2. `posts.find(...)` cherche l'article dont l'`id` correspond.
3. Si absent : message "Cet article n'existe pas."
4. Sinon `showPost(post)` crée les `<img>` de la galerie et les `<p>` du texte.
5. **Puis** `setupViewer()` : c'est important de l'appeler **après** la création des images, sinon `querySelectorAll('.gallery img')` ne trouverait rien (elles n'existent pas encore).

### Le viewer (lightbox)
- Une boîte `#lightbox`, cachée par le CSS, qui recouvre tout l'écran (`position: fixed`).
- Clic sur une photo → `showImage(i)` copie l'image dans le viewer et ajoute la classe `visible`.
- `current = (index + images.length) % images.length;` : le `%` (modulo) fait "tourner en boucle". Après la dernière photo, on revient à la première ; avant la première, on va à la dernière.
- `e.target === lightbox` : on ne ferme que si on a cliqué **sur le fond**, pas sur l'image.
- `keydown` : Échap ferme, flèches changent d'image.

### Sécurité : `textContent` plutôt que `innerHTML`
Le texte des articles est écrit avec `textContent`. Si quelqu'un mettait `<script>...</script>` dans un texte, il s'afficherait comme du texte au lieu de s'exécuter. `innerHTML` interpréterait le HTML : à éviter avec des données qu'on n'a pas écrites soi-même.

### Notions à retenir
- Passer une information par l'adresse (`?id=`).
- Une page-modèle remplie par JavaScript à partir de données.
- L'ordre d'exécution compte (créer les images **avant** de les chercher).

---

## 4. Visite guidée : `admin.html`

### À quoi il sert
Un outil **pour moi seul**, utilisé en local avec Live Server dans Chrome ou Edge. Il permet de publier un article : il réduit les photos, les enregistre dans `images/posts/`, et met à jour `data/posts.json`.

### Pourquoi les visiteurs ne peuvent pas publier
Le site publié est **statique** : il n'a ni serveur ni base de données. `admin.html` n'écrit que dans le dossier que **mon** navigateur a autorisé. Pour qu'un changement arrive en ligne, il faut un `commit` + `push` Git, ce que seul le propriétaire du dépôt peut faire.

### Les idées clés

**L'accès au dossier : File System Access API**
```javascript
root = await window.showDirectoryPicker({ mode: 'readwrite' });
```
Le navigateur demande l'autorisation, puis donne un accès au dossier choisi. Fonctionne seulement sur Chrome et Edge.

**`async` / `await`**
Lire ou écrire un fichier est lent. `await` signifie "attends la fin de cette opération avant de passer à la ligne suivante". Une fonction qui utilise `await` doit être déclarée `async`.

**La compression des photos**
1. `createImageBitmap(file)` charge la photo en mémoire.
2. On calcule un facteur `scale` pour que le côté le plus long fasse 1600 px maximum.
3. On dessine la photo réduite sur un `<canvas>` (une zone de dessin invisible).
4. `canvas.toBlob(..., 'image/jpeg', 0.85)` en tire un fichier JPEG de qualité 0,85.

**Le calcul du nouvel id**
```javascript
posts.reduce(function (max, p) { return Math.max(max, p.id); }, 0) + 1
```
`reduce` parcourt la liste en gardant une valeur (ici le plus grand `id` vu). On ajoute 1 pour obtenir un `id` inédit.

**`try { ... } catch (error) { ... }`**
"Essaie ceci ; si ça plante, fais cela au lieu de tout casser." Utilisé pour afficher un message d'erreur lisible.

### Notions à retenir
- Un formulaire (`<form>`) + `e.preventDefault()` (empêche le rechargement de la page).
- Lire les fichiers choisis : `input.files`.
- `JSON.stringify(posts, null, 2)` : transforme la liste en texte JSON bien indenté.
- `JSON.parse(text)` : l'inverse, du texte vers des données utilisables.

---

## 5. Visite guidée : `css/style.css`

### À quoi il sert
L'apparence de tout le site. Il est chargé par `index.html`, `page.html` et `admin.html`.

### Anatomie d'une règle
```css
.intro {                       /* sélecteur : à quoi s'applique la règle */
  background-color: white;     /* propriété : valeur; */
  border-radius: 12px;
}
```

### Les sélecteurs
| Écriture | Cible |
|---|---|
| `h1` | toutes les balises `<h1>` |
| `.intro` | tout élément avec `class="intro"` |
| `#cat` | l'élément avec `id="cat"` |
| `body.night` | un `body` **qui a aussi** la classe `night` |
| `.grid img` | les `<img>` **situées dans** un élément `.grid` |
| `a:hover` | un lien **quand la souris passe dessus** |

### Les blocs importants
- **`body`** : dégradé de fond (`linear-gradient`), `max-width: 600px` + `margin: 0 auto` pour centrer la page.
- **`body.night`** : redéfinit le fond et la couleur du texte. Activé quand le JS ajoute la classe `night`.
- **`.chat-row`** : `display: grid` + `grid-template-columns: repeat(4, 1fr)` crée 4 colonnes égales (`1fr` = une part de l'espace). `grid-column: 1` ou `4` place chaque bloc dans une colonne.
- **`#cat-mood`** : `display: none` (caché) puis `#cat-mood.visible { display: block; }`.
- **`.grid`** : 3 colonnes. `.grid img` : `aspect-ratio: 1 / 1` (carré) + `object-fit: cover` (recadre sans déformer) + `transition` (animation douce).

### Qui gagne quand deux règles se contredisent ?
1. La règle la plus **précise** (un `#id` bat une `.classe`, qui bat une `balise`).
2. À précision égale, **la plus basse** dans le fichier.

C'est pour ça que `body.night` (plus précis que `body`) remplace les couleurs de `body`.

### Notions à retenir
- Les unités : `px` (pixels), `%` (pourcentage du parent), `vh`/`vw` (pourcentage de l'écran), `rem`.
- `display` : `none` (caché), `block`, `flex`, `grid`.
- `position` : `relative` (décaler depuis sa place), `absolute` (placé par rapport au parent positionné), `fixed` (collé à la fenêtre), `sticky` (reste visible en défilant).

---

## 6. Visite guidée : `css/page.css`

### À quoi il sert
Il ajoute ce qui est propre aux pages d'article. Il est chargé **après** `style.css` dans `page.html`.

### L'ordre de chargement compte
```html
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/page.css">
```
Si les deux définissent `body { max-width }`, c'est celui du **dernier chargé** qui gagne. C'est exactement ce qu'on utilise : 600 px sur l'accueil, 1000 px sur les articles.

### Les blocs importants
- **`.page-layout`** : `grid-template-columns: 1fr 1fr` = deux colonnes égales (photos à gauche, texte à droite). `align-items: start` est nécessaire pour que `sticky` fonctionne.
- **`.gallery`** : `display: flex` + `flex-direction: column` empile les photos.
- **`.description`** : `position: sticky; top: 20px` garde le texte visible pendant qu'on défile les photos.
- **`#lightbox`** : `position: fixed` + `width/height: 100%` recouvre la fenêtre ; `z-index: 1000` le place au-dessus de tout ; `rgba(0, 0, 0, 0.85)` = noir à 85 % d'opacité.
- **`@media (max-width: 700px)`** : règles appliquées **seulement** sur petit écran. Ici : une seule colonne.

### Flexbox vs Grid
- **Flexbox** : disposer des éléments sur **une ligne ou une colonne**.
- **Grid** : disposer des éléments sur **des lignes et des colonnes** (un tableau).

---

## 7. Visite guidée : `data/posts.json`

### À quoi il sert
C'est la "base de données" du site : la liste de tous les articles. Les pages le lisent avec `fetch`, et `admin.html` le réécrit.

### Structure
```json
[
  {
    "id": 1,
    "title": "Titre",
    "text": ["Premier paragraphe", "Deuxième paragraphe"],
    "photos": [
      { "src": "images/posts/post-1/photo-1.jpg", "alt": "Titre - photo 1" }
    ]
  }
]
```
- `[ ]` = liste. `{ }` = objet (un ensemble de paires `"clé": valeur`).
- `"text"` est une liste de textes : un élément = un paragraphe.
- `"photos"` est une liste d'objets : `src` = chemin du fichier, `alt` = description (légende du viewer, lue par les lecteurs d'écran).

### Règles strictes (sinon le site ne charge rien)
1. Guillemets **doubles** uniquement : `"clé"`, jamais `'clé'`.
2. **Pas de virgule** après le dernier élément d'une liste ou d'un objet.
3. Pas de commentaires.
4. Un fichier vide ou invalide provoque une erreur `JSON.parse` dans la console.

`[]` = liste vide = aucun article.

---

## 8. Les fichiers qu'on oublie

### `.gitignore`
Liste des fichiers que Git ne doit pas envoyer sur GitHub. Une ligne par fichier ou dossier. Exemple : `admin.html`. Attention : un fichier ignoré n'est plus sauvegardé sur GitHub.

### Les dossiers `images/`, `videos/`, `data/`
Ranger par type évite le désordre. Le chemin dans le code doit refléter le dossier : `images/A.gif`.

### Les chemins : la règle d'or
- `images/A.gif` : à partir du **fichier qui contient cette ligne**, entrer dans `images`.
- `../images/A.gif` : d'abord remonter d'un dossier (`../`), puis entrer dans `images`.
- Un chemin qui commence par `/` part de la racine du domaine : à **éviter** sur GitHub Pages en dépôt de projet.
- **Les majuscules comptent** en ligne : `A1.JPG` n'est pas `A1.jpg`.
- Dans `posts.json`, les chemins sont écrits depuis la **racine du site** (`images/posts/...`), car ils sont utilisés par `index.html` et `page.html`, qui sont tous deux à la racine.

---

## 9. Comment tout s'enchaîne

### Quand je publie un article (admin)
1. J'ouvre `admin.html` avec Live Server et je choisis le dossier du site.
2. Je remplis le formulaire et je clique sur **Publier**.
3. Le JavaScript réduit chaque photo et l'enregistre dans `images/posts/post-N/`.
4. Il ajoute l'article à la liste lue dans `posts.json` et réécrit le fichier.
5. Je fais un `commit` + `push` : GitHub Pages met le site à jour en 1 à 2 minutes.

### Quand un visiteur ouvre le site
1. Son navigateur télécharge `index.html` et `style.css`.
2. Le script de `index.html` s'exécute et fait `fetch('data/posts.json')`.
3. Pour chaque article, il crée un lien + une image dans la grille.
4. Le visiteur clique sur une image : le navigateur ouvre `page.html?id=3`.
5. `page.html` relit `posts.json`, trouve l'article 3 et construit la page.

**Tout se passe dans le navigateur du visiteur.** Aucun serveur ne calcule quoi que ce soit : c'est ce qui rend le site "statique".

---

## 10. Les outils

- **Live Server** (VS Code) : ouvre le site sur `http://127.0.0.1:5500` et le recharge à chaque enregistrement. Nécessaire car `fetch` ne peut pas lire de fichiers quand la page est ouverte directement depuis le disque (`file://`).
- **Console du navigateur (F12)** : l'onglet **Console** affiche les erreurs en rouge (avec le fichier et la ligne). L'onglet **Réseau** montre quels fichiers n'ont pas été trouvés (erreur 404).
- **Ctrl + F5** : recharge en ignorant le cache. À utiliser quand une modification ne semble pas prise en compte.
- **Git** : `git add .` (préparer), `git commit -m "message"` (enregistrer une version), `git push` (envoyer sur GitHub).
- **GitHub Pages** : héberge les fichiers statiques du dépôt. Pas de PHP, pas de base de données, pas de code serveur.

---

## 11. Quand ça ne marche pas : méthode de diagnostic

| Symptôme | Cause la plus probable | Où regarder |
|---|---|---|
| Page sans style | `<link>` vers le CSS faux | Onglet Réseau (404 sur le .css) |
| Image absente (texte alt visible) | Mauvais nom, mauvais dossier, majuscule | Onglet Réseau |
| Rien ne se passe au clic | Erreur JS plus haut dans le script | Console |
| "Impossible de charger les articles" | Page ouverte sans Live Server, ou `posts.json` invalide | Console |
| `JSON.parse` dans la console | Virgule en trop, guillemets simples, texte parasite | `posts.json` |
| `X is not defined` | Faute de frappe, ou fonction/variable déclarée plus bas ou ailleurs | Console |
| `Cannot read properties of null` | `getElementById` n'a rien trouvé (mauvais `id`, ou script avant l'élément) | Console |
| Modification invisible en ligne | Cache du navigateur, ou push pas encore déployé | Ctrl + F5, onglet Actions de GitHub |
| Marche chez moi, pas en ligne | Majuscules dans un nom de fichier | Chemins dans le code |

**Méthode** : lire le message d'erreur en entier, repérer le fichier et le numéro de ligne, vérifier ce qui précède cette ligne. Une erreur n'est pas un échec, c'est une indication.

---

## 12. Glossaire

- **Balise / élément** : `<p>...</p>` est un élément paragraphe.
- **Attribut** : une information dans la balise : `src="..."`, `class="..."`, `id="..."`.
- **DOM** : la représentation de la page en mémoire, que le JavaScript peut modifier.
- **Événement** : quelque chose qui se produit (clic, touche, chargement).
- **Fonction** : un bloc de code réutilisable, avec un nom.
- **Variable** : une boîte avec un nom, qui contient une valeur.
- **Tableau** : une liste ordonnée `[a, b, c]`. On compte à partir de 0.
- **Objet** : un ensemble de paires clé/valeur `{ a: 1, b: 2 }`.
- **Asynchrone** : une opération lente dont on attend le résultat sans bloquer la page.
- **Promise** : l'objet qui représente un résultat futur (`fetch` en renvoie une).
- **Statique** : site fait de fichiers déjà prêts, sans calcul côté serveur.
- **Dépôt (repository)** : le dossier du projet suivi par Git.
- **Commit** : un instantané enregistré de ton projet.
- **Push** : envoyer tes commits sur GitHub.

---

## 13. Défis pour apprendre en faisant

Faire d'abord **sans aide**, puis comparer.

1. Passer la grille de 3 à 4 colonnes.
2. Ajouter un 6e palier au chat.
3. Faire en sorte que le compteur de caresses devienne rouge à partir de 50.
4. Ajouter un bouton "Réinitialiser" qui remet les caresses à 0.
5. Afficher le nombre d'articles au-dessus de la grille (indice : `posts.length`).
6. Inverser les colonnes de `page.html` (texte à gauche, photos à droite).
7. Afficher la date de publication dans chaque article (il faudra la stocker dans `posts.json`).
8. Retenir le mode nuit entre deux visites (indice : `localStorage`).

### Trois habitudes qui font vraiment progresser
1. **Prédire avant de tester** : "si je change ça, je devrais voir…".
2. **Casser volontairement** : supprimer une accolade, changer un `id`, et lire l'erreur.
3. **Demander une explication plutôt qu'une solution** : "explique cette ligne, ne la réécris pas".

---

## 14. Mes notes

*(À compléter au fil du temps : ce que j'ai compris, ce qui reste flou, mes questions.)*

**Ce que j'ai compris :**
-

**Ce qui reste flou :**
-

**Questions à poser :**
-
