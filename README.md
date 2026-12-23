# JobFlux

[![CI](https://github.com/Mafifame/jobflux/actions/workflows/ci.yml/badge.svg)](https://github.com/Mafifame/jobflux/actions/workflows/ci.yml)
[![Déploiement](https://github.com/Mafifame/jobflux/actions/workflows/deploy.yml/badge.svg)](https://github.com/Mafifame/jobflux/actions/workflows/deploy.yml)

Application web pour suivre ses candidatures : on enregistre chaque candidature, on fait évoluer son statut et on filtre la liste. Les données restent dans le navigateur (`localStorage`) : pas de compte, pas de serveur.

**Démo : https://mafifame.github.io/jobflux/**

## Fonctionnalités

- Ajout d'une candidature : entreprise, poste et date (aujourd'hui par défaut), avec validation des champs.
- Liste triée de la plus récente à la plus ancienne, dates au format français.
- Changement de statut directement dans la liste : Envoyée, Entretien, Acceptée, Refusée.
- Filtre par statut et compteur de candidatures affichées.
- Données conservées après rechargement ; une donnée enregistrée illisible ou mal formée est ignorée sans bloquer l'application.
- Interface accessible : libellés sur tous les champs, messages d'erreur et de confirmation annoncés aux lecteurs d'écran.

## Stack

| Domaine          | Outils                                                        |
| ---------------- | ------------------------------------------------------------- |
| Interface        | React 19, TypeScript 6.0                                      |
| Build            | Vite 8                                                        |
| Tests            | Vitest 5, Testing Library, jsdom 29                           |
| Qualité          | ESLint 10 (typescript-eslint, règles React Hooks), Prettier 3 |
| CI / Hébergement | GitHub Actions, GitHub Pages                                  |

## Prérequis

- Node.js 24 (version indiquée dans `.nvmrc` : `nvm use` ou `fnm use`)
- npm

## Installation

```bash
git clone https://github.com/Mafifame/jobflux.git
cd jobflux
npm ci
npm run dev
```

L'application est alors servie sur http://localhost:5173/.

## Scripts

| Commande                 | Rôle                                                          |
| ------------------------ | ------------------------------------------------------------- |
| `npm run dev`            | Serveur de développement avec rechargement à chaud            |
| `npm run lint`           | ESLint, puis vérification du formatage Prettier               |
| `npm run format`         | Corrige le formatage avec Prettier                            |
| `npm test`               | Lance tous les tests une fois                                 |
| `npm test -- <fichier>`  | Lance un seul fichier de tests                                |
| `npm test -- -t "<nom>"` | Lance un seul test                                            |
| `npm run build`          | Vérification des types, puis build de production dans `dist/` |
| `npm run preview`        | Sert le build localement sur http://localhost:4173/jobflux/   |

## Structure

```text
src/
├── applications/            # Domaine : modèle, stockage, dates, hook
│   ├── model.ts             # Type Application, statuts et libellés, validation
│   ├── storage.ts           # Lecture/écriture localStorage (clé jobflux:applications:v1)
│   ├── date.ts              # Date du jour locale, format français
│   └── useApplications.ts   # Hook : chargement, ajout, changement de statut, persistance
├── components/
│   ├── ApplicationForm.tsx  # Formulaire « Nouvelle candidature »
│   └── ApplicationList.tsx  # Tableau, sélecteurs de statut, filtre
├── App.tsx
└── main.tsx
```

Chaque module a son fichier de tests à côté (`*.test.ts(x)`).

## Workflow de développement

1. **Une issue par évolution**, avec ses critères d'acceptation.
2. **Une branche par issue**, créée depuis `main` à jour : `feature/<numéro>-<nom>`. On ne travaille jamais directement sur `main`.
3. **Commits [Conventional Commits](https://www.conventionalcommits.org/fr/)** avec le numéro de l'issue, par exemple `feat: ajouter le filtre par statut (#12)`.
4. **Avant chaque commit**, `npm run lint`, `npm test` et `npm run build` doivent passer.
5. **Pull request** vers `main` avec un résumé, la façon de tester et `closes #<numéro>`, puis relecture du diff.
6. **CI** ([`ci.yml`](.github/workflows/ci.yml)) : lint, tests et build sur chaque PR et chaque push sur `main`. On merge seulement quand elle est verte, en **squash**, puis on supprime la branche.
7. **Déploiement** ([`deploy.yml`](.github/workflows/deploy.yml)) : chaque push sur `main` est revérifié puis publié sur GitHub Pages. Un lancement manuel (« Run workflow ») est possible, mais seulement depuis `main` : l'environnement `github-pages` refuse les autres branches.

Les fins de ligne sont normalisées en LF (`.gitattributes`, `.editorconfig`), y compris sous Windows avec `core.autocrlf=true`.

## Configuration et secrets

L'application ne nécessite aucune variable d'environnement. Si une variable devient nécessaire, elle va dans `.env` (ignoré par Git) et son nom, sans valeur réelle, dans `.env.example`. Les variables `VITE_*` sont intégrées au code envoyé au navigateur : elles ne doivent jamais contenir de secret.

## Versions

Les versions suivent le [versionnage sémantique](https://semver.org/lang/fr/) ; voir les [releases](https://github.com/Mafifame/jobflux/releases).

## Licence

Aucune licence n'est définie pour l'instant : tous droits réservés.
