# Composer la page — site de présentation du cours

Site statique, sans framework ni étape de compilation. Ouvrir `index.html` dans un navigateur suffit.


## Plan du cours (huit parties)

1. **Intro** (`#intro`) : titre, à quoi sert la mise en page, huit questions devant une page, « Parler comme un maquettiste » (3 schémas).
2. **Typo** (`#typo`) : anatomie de la lettre, régler le texte, familles de caractères, assembler les polices.
3. **Couleur** (`#couleur`) : écran et papier (RVB, CMJN, tons directs), contrastes et harmonies, connotations (synthèse), puis **une page par couleur** (rouge, bleu, jaune, vert, orange, violet, noir, blanc, gris, beige : mosaïque de photos, ce qu’elle évoque, usages en mise en page), et lisibilité.
4. **Composition** (`#composition`) : fabrication (objet, format, reliure, imprimeur), marges, grille, hiérarchie, blanc et rythme, texte et image.
5. **Anatomie d’une publication** (`#publication`) : couverture, dos et 4ᵉ de couverture (schéma interactif), le chemin de fer d’un numéro (page de titre, ouverture de rubrique, double d’ouverture, pub…), sommaire, édito, ours, les pages d’ouverture, les formes (interview, portfolio, infographie), les repères (folio, index, achevé d’imprimer).
6. **Histoire** (`#histoire`) : ouverture, pourquoi l’histoire, frise, puis les douze courants.
7. **Exercices** (`#exercices`).
8. **Le Mook** (`#mook`).

Les pages couleur sont dans `couleurs_pages.py` (textes) et `couleurs_photos.py` (liste des photos) ; les photos sont dans `img/couleurs/`, avec leurs crédits dans `img/credits.json`. Chaque page couleur montre aussi des logos de marque (liste `LOGOS`, logos simples du domaine public). Un clic sur une photo ou un logo l’agrandit et affiche son crédit. La partie Publication est dans `anatomie.py`. Style : `css/style.css`, partie 25.

Chaque partie s’ouvre sur une diapo sombre « Partie n ». Ouvertures, plan, couleur et composition : `parties.py` ; style §24.

## Fichiers

- `index.html` : tout le contenu (155 diapos). Pour chaque courant : ouverture composée dans l’esthétique du courant (style.css, partie 15) et terminée par un bandeau sombre qui cite la police et l’image (partie 17), l’époque avec une mini-frise en images, figures avec ce qu’elles ont apporté (œuvre ou police), œuvres phares (2 diapos), signes distinctifs avec palette et polices, héritage, leçon de mise en page, exercice. Tous les courants sont traités de la même façon. Les exercices sont regroupés dans la partie « Exercices » (`#exercices`, chaque exercice a un id `exo-…`), avec un renvoi encadré depuis la leçon du courant concerné. Chaque `<article class="diapo">` est un bloc de la page de lecture **et** une diapositive en projection.
- `css/style.css` : la mise en forme, découpée en 14 parties numérotées (sommaire en tête de fichier). Couleurs, polices et grille sont des variables dans `:root` (partie 1).
- `js/projection.js` : numérotation des diapos, repères, mode projection, calculateur de calibrage.
- `img/` : les images téléchargées depuis Wikimedia Commons (domaine public ou licences libres). `img/credits.json` donne pour chacune l'auteur, la licence et la page source ; ces crédits sont aussi affichés sous chaque image.

## Raccourcis

| Touche | Action |
|---|---|
| P | Lancer ou quitter la projection (à partir de la diapo visible) |
| → ↓ Espace Page↓ | Diapo suivante |
| ← ↑ Page↑ | Diapo précédente |
| Début / Fin | Première / dernière diapo |
| Échap | Quitter la projection |
| G | Afficher ou masquer les repères (grille 12 colonnes) |

Cliquer sur le numéro d'une diapo (en haut à droite) lance la projection à partir de celle-ci.

## Modifier

- **Ajouter une diapo** : copier un `<article class="diapo" data-titre="…">`. La numérotation est automatique ; `data-titre` s'affiche dans le compteur de projection.
- **Masquer un élément en projection** : lui ajouter la classe `lecture-seule`.
- **Une diapo déborde en projection** : raccourcir le texte, ou augmenter le diviseur de `font-size: calc(var(--cadre) / 64)` dans la partie 13 du CSS.
- **Ajouter une image** dans une référence : remplacer `<div class="bloc-vide">…</div>` par `<img src="img/fichier.jpg" alt="Description">`. Les œuvres ne sont pas reproduites par défaut ; utilisez des images libres de droits ou du domaine public, avec leur crédit dans la légende.
- **Changer la police d'un courant** : partie 11 du CSS, et la ligne `courant__police` sous le titre dans le HTML. Penser à ajouter la police au lien Google Fonts dans le `<head>`.

## À vérifier

Chaque œuvre a un lien « Images sur Wikimedia Commons » (une recherche, donc toujours valide) et parfois un lien vers un article Wikipédia. Ces derniers n'ont pas pu être testés au moment de la création : cliquez-les une fois avant le cours.
Beaucoup d'œuvres anciennes sont dans le domaine public (Gutenberg, Morris, Mucha, Lissitzky, Schwitters…) : vous pouvez télécharger leurs images depuis Wikimedia Commons et les placer dans `img/`.
Les durées des exercices sont indicatives.

## Vocabulaire interactif

Le vocabulaire tient en trois diapos (double page, article, publication), suivies de quatre diapos « Fabrication » (l’objet, le format, la reliure, le dialogue avec l’imprimeur ; `css/style.css`, partie 20) avec un exemple de page composé en HTML (`css/style.css`, partie 19), chacune avec un schéma SVG au centre. Chaque terme (`.terme`) et chaque zone du schéma portent un attribut `data-zone` : survoler, toucher ou atteindre au clavier l’un allume les autres de même valeur (`js/projection.js`, partie 6 ; `css/style.css`, partie 18). Pour ajouter un terme, donner le même `data-zone` au terme et à une zone `<rect class="z">` du schéma.

## Partie « Le Mook »

La dernière partie (`<section id="mook">`, après les exercices finaux) présente le projet du semestre 4. Elle est prévue pour accueillir les consignes et les modalités : ajouter des `<article class="diapo" data-titre="Mook · …">` dans cette section.

## Déroulé d’un chapitre

Tous les chapitres suivent le même déroulé :

1. **Ouverture**.
2. **L’époque** : fiche d’identité (quand, où, contexte, sur la page, supports, idée) et une image ; le texte long est replié sous « Pour aller plus loin ».
3. **Trois objets clés** : une mise en page, une police, une méthode (image, schéma ou spécimen, auteur, date, ce qu’on y voit). Les noms des figures suivent, bio au clic.
4. **Les signes distinctifs** : 4 ou 5 vignettes illustrées, puis la bande couleurs. La vignette **Typographie** montre la vraie lettre en situation (recadrage d’une œuvre, `typo_signes.py`), suivie d’une ligne : police · famille · équivalent libre pour InDesign. Les recadrages sont dans `img/typo/` (domaine public) ou `img/oeuvres/typo-*.jpg` (œuvres protégées).
5. **Ce qu’il en reste** et **la leçon**.
6. **À regarder** : planche-contact ; un clic ouvre la visionneuse.

L’introduction contient aussi trois pages sur le vocabulaire de la lettre : **L’anatomie de la lettre** et **Régler le texte** (schémas interactifs, `typo_vocab.py`), puis **Les familles de caractères** (Vox-Atypi).

Contenus : `deroule.py` (Bauhaus), `deroule_tous.py` (autres chapitres), `objets.py` (époque, objets, familles), `typo_signes.py` (signe Typographie). Style : `style.css` §22 et §23. Visionneuse et bios : `projection.js` partie 7.

## Œuvres protégées et exception pédagogique

Les œuvres encore protégées (affiches, revues, magazines du XXᵉ siècle) ne sont pas sur Wikimedia Commons. Leurs images se déposent dans `img/oeuvres/`, sous le nom indiqué dans `img/oeuvres/A-DEPOSER.md`. Au moment de la génération, une image déposée remplace le schéma, le lien « voir sur Commons » ou l’œuvre de substitution. Son crédit porte la mention « Reproduction à usage pédagogique, réservée au cours », et le pied de page rappelle le cadre (art. L122-5, 12° du CPI). Les sources facultatives vont dans `img/oeuvres/sources.json` (clé : le nom du fichier sans extension).

Pour l’ENT : `site-cours-mise-en-page-ENT.zip` (à côté du dossier) contient le même site, avec les œuvres protégées réduites à 400 px, la limite prévue pour les arts visuels mis en ligne.

## Polices réelles

Les titres et spécimens appellent d’abord la vraie police (Futura PT, Neue Haas Grotesk, Didot, Garamond Premier Pro, Peignot, Mistral, Emperor…), puis l’équivalent libre de Google Fonts. Si la police est installée sur la machine (Adobe Fonts activée depuis Creative Cloud, polices de macOS comme Didot ou Helvetica Neue), le navigateur l’utilise ; sinon il prend l’équivalent libre. Les polices ne sont pas couvertes par l’exception pédagogique : elles ne sont donc pas embarquées dans le site. La correspondance est dans le générateur (`polices_reelles.py`).

## Surtitres

Le surtitre d’une diapo (ligne `.meta`) ne donne que le contexte : la partie ou le chapitre, sans rang. Il ne répète jamais le titre. La règle est appliquée après la génération, dans `titres.py` (tables de correspondance en tête de fichier).
