# JobFlux

[![CI](https://github.com/Mafifame/jobflux/actions/workflows/ci.yml/badge.svg)](https://github.com/Mafifame/jobflux/actions/workflows/ci.yml)
[![Déploiement](https://github.com/Mafifame/jobflux/actions/workflows/deploy.yml/badge.svg)](https://github.com/Mafifame/jobflux/actions/workflows/deploy.yml)

Tableau de bord pour suivre ses candidatures : indicateurs, statuts colorés, recherche, filtre et import de son fichier Excel. Les données restent dans le navigateur (`localStorage`) : pas de compte, pas de serveur.

**Démo : https://mafifame.github.io/jobflux/** — elle s'ouvre avec des données de démonstration fictives.

![Tableau de bord JobFlux : quatre indicateurs (11 candidatures, 3 entretiens, 3 refus, 1 acceptée), une barre de recherche, un filtre par statut et un tableau de candidatures fictives avec des badges de statut colorés](docs/screenshots/tableau-de-bord.webp)

<table>
  <tr>
    <td width="34%">
      <img src="docs/screenshots/mobile.webp" alt="Vue mobile : boutons d'import et d'ajout en pleine largeur, bandeau de démonstration, indicateurs sur deux colonnes et candidatures présentées en cartes">
    </td>
    <td>
      <img src="docs/screenshots/import-excel.webp" alt="Aperçu d'un import Excel fictif : 4 candidatures valides, 2 lignes ignorées et signalées (statut inconnu, entreprise manquante), avec les boutons Remplacer et Annuler">
    </td>
  </tr>
</table>

## Fonctionnalités

- **Tableau de bord** : total, entretiens, refus et candidatures acceptées, mis à jour en direct.
- **Tableau lisible** trié de la plus récente à la plus ancienne, avec un badge de couleur par statut (Envoyée, Entretien, Acceptée, Refusée) qui sert aussi à changer le statut. Le libellé reste toujours écrit.
- **Recherche** par entreprise ou poste, insensible à la casse et aux accents, combinable avec le **filtre par statut**.
- **Ajout** d'une candidature depuis l'en-tête : entreprise, poste et date (aujourd'hui par défaut), avec validation.
- **Données de démonstration** fictives à la première visite, et bouton « Réinitialiser la démo ».
- **Import Excel** depuis le navigateur, avec aperçu et confirmation, et **modèle vide** à télécharger (voir ci-dessous).
- **Mobile** : sous 640 px, le tableau devient une liste de cartes.
- **Accessibilité** : libellés sur tous les contrôles, contrastes WCAG AA, messages annoncés aux lecteurs d'écran, navigation au clavier.

## Importer son fichier Excel

1. Préparez un fichier `.xlsx` (5 Mo au maximum) avec une feuille nommée **« Candidatures »**, ou partez du modèle : bouton **« Télécharger le modèle Excel »** en bas de page (ou dans le panneau d'import en cas d'erreur).
2. Ligne 1 = en-têtes, puis une candidature par ligne :

   | Colonne      | Obligatoire | Contenu                                                               |
   | ------------ | ----------- | --------------------------------------------------------------------- |
   | `Entreprise` | oui         | texte                                                                 |
   | `Poste`      | oui         | texte                                                                 |
   | `Date`       | oui         | date Excel, ou texte `JJ/MM/AAAA` (ou avec `.` / `-`) ou `AAAA-MM-JJ` |
   | `Statut`     | oui         | voir les statuts reconnus ci-dessous                                  |
   | `Lien`       | non         | adresse `http(s)://…` de l'offre (ou `www.…`)                         |

   Les en-têtes sont reconnus sans tenir compte de la casse ni des accents, avec quelques synonymes : `Société` ou `Company` (entreprise), `Intitulé`, `Intitulé du poste` ou `Position` (poste), `Date de candidature`, `État` ou `Status` (statut), `URL`, `Lien de l'offre` ou `Link` (lien). Les autres colonnes (par exemple `Lieu`, `Notes`) et les autres feuilles sont ignorées.

3. Cliquez sur **« Importer un fichier Excel »** : un aperçu indique le nombre de candidatures valides et liste les lignes ignorées avec leur numéro (ligne incomplète, date invalide, statut inconnu). Rien n'est remplacé avant que vous cliquiez sur **« Remplacer par ces N candidatures »** ; « Annuler » ne change rien.

**Statuts reconnus** (casse et accents ignorés) :

| Dans JobFlux | Valeurs acceptées dans Excel                         |
| ------------ | ---------------------------------------------------- |
| Envoyée      | Envoyée, Envoyé, Candidature envoyée, Postulé(e)     |
| Entretien    | Entretien, Entretiens, Entretien prévu, En entretien |
| Acceptée     | Acceptée, Accepté, Offre, Offre reçue, Embauche      |
| Refusée      | Refusée, Refusé, Refus, Rejeté(e), Non retenu(e)     |

Pour un lien hypertexte Excel, c'est le **texte affiché** qui est lu : écrivez l'adresse complète dans la cellule.

**Confidentialité** : le fichier est lu entièrement dans votre navigateur et les candidatures sont enregistrées dans son `localStorage`. Rien n'est envoyé sur un serveur ; le site public ne contient aucune donnée personnelle. Vider les données du site dans le navigateur efface les candidatures : gardez votre fichier Excel comme sauvegarde.

## Stack

| Domaine          | Outils                                                           |
| ---------------- | ---------------------------------------------------------------- |
| Interface        | React 19, TypeScript 6.0, CSS maison, police Inter auto-hébergée |
| Excel            | `read-excel-file` et `write-excel-file`, chargés à la demande    |
| Build            | Vite 8                                                           |
| Tests            | Vitest 5, Testing Library, jsdom 29                              |
| Qualité          | ESLint 10 (typescript-eslint, règles React Hooks), Prettier 3    |
| CI / Hébergement | GitHub Actions, GitHub Pages                                     |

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
├── applications/            # Domaine
│   ├── model.ts             # Type Application, statuts et libellés, validation
│   ├── storage.ts           # Lecture/écriture localStorage (clé jobflux:applications:v1)
│   ├── demo.ts              # Données de démonstration fictives
│   ├── search.ts, stats.ts  # Recherche normalisée, indicateurs
│   ├── date.ts, id.ts       # Dates locales et format français, identifiants
│   └── useApplications.ts   # Hook : chargement, ajout, statut, remplacement, persistance
├── import/
│   ├── parseWorkbook.ts     # Analyse de la feuille « Candidatures » (sans dépendance)
│   ├── excel.ts             # Lecture du fichier et génération du modèle
│   └── useExcelImport.ts    # Choix du fichier, aperçu, confirmation
├── components/              # Dashboard, ApplicationList, ApplicationForm,
│                            # ImportPanel, DemoBanner, DataSection
├── test/workbook.ts         # Fabrique des classeurs fictifs pour les tests
├── App.tsx
└── main.tsx
docs/screenshots/            # Captures du README (données fictives)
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
