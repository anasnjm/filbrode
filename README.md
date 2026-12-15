# Filbrodé · site filbrode.eu

## Modifier les produits (sans toucher au code)

Aller sur **https://filbrode.eu/admin/** et se connecter.

- **Produits** : ajouter, modifier, cacher (« Visible sur le site ») ou supprimer un produit, changer prix, photos, catégorie, promo…
- **Réglages du site** : coordonnées, catégories et collections, sélection de Noël, simulateur de prénom.

Chaque « Enregistrer » met le site à jour tout seul en 1 à 2 minutes.
Les photos envoyées sont converties et allégées automatiquement.

## Comment ça marche (pour Anas)

| Dossier | Contenu |
|---|---|
| `site/` | pages HTML, styles, scripts, photos (`site/img/`), admin (`site/admin/`) |
| `contenu/` | produits (`contenu/produits/*.json`) et réglages (`contenu/reglages/*.json`) : c'est ce que l'admin modifie |
| `outils/build.mjs` | construit le site final dans `_site/` : génère `data.js`, les pages de catégories, les photos .webp/.jpg manquantes, le pré-rendu SEO et le plan du site |
| `.github/workflows/publier.yml` | à chaque modification, construit et publie sur GitHub Pages |

Essai en local : `npm install` puis `npm run build`, et ouvrir `_site/index.html`.

L'admin est [Sveltia CMS](https://github.com/sveltia/sveltia-cms) (gratuit, sans serveur). Configuration : `site/admin/config.yml`.

Connexion à l'admin : bouton « Se connecter avec un jeton d'accès », avec un jeton GitHub
(Settings → Developer settings → Fine-grained tokens) limité à ce dépôt, permission **Contents : Read and write**.
Le jeton est mémorisé dans le navigateur : à faire une fois par appareil.
