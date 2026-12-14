# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projet

JobFlux : application React + Vite + TypeScript pour suivre des candidatures. Les données sont stockées dans le `localStorage` du navigateur.

## Outils

- Tests : Vitest
- Qualité : ESLint et Prettier

## Commandes

- `npm run dev` : serveur de développement
- `npm run lint` : ESLint, puis vérification du formatage Prettier
- `npm run format` : corrige le formatage avec Prettier
- `npm test` : lance tous les tests une fois (sans mode watch)
- `npm test -- src/App.test.tsx` : un seul fichier ; `npm test -- -t "nom du test"` : un seul test
- `npm run build` : vérification des types, puis build dans `dist/`

Versions à ne pas monter sans vérifier la compatibilité : TypeScript reste en 6.0 (typescript-eslint 8 exige `<6.1`) et jsdom en 29 (jsdom 30+ exige Node ≥ 24.15 sur la branche 24).

## Règles de travail

- Une branche par issue. Ne jamais travailler directement sur `main`.
- Commits au format Conventional Commits avec le numéro de l'issue, par exemple : `feat: ajouter le filtre par statut (#12)`.
- Avant chaque commit, le lint, les tests et le build doivent tous passer.

## Secrets

- Jamais de secrets dans le code : ils vont dans `.env`, ignoré par Git.
- `.env.example` sert de modèle : y ajouter chaque nouvelle variable, sans sa vraie valeur.
- Vite intègre les variables `VITE_*` au bundle envoyé au navigateur : ne jamais y mettre un secret.
