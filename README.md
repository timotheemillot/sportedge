# SportEdge MVP

SportEdge est une application web locale de coaching sportif doux, construite en mode MVP autour de la regularite, de la motivation et d'une relation saine avec l'effort. L'interface est mobile first, en francais, et son identite visuelle est derivee du logo SportEdge fourni a la racine du projet.

## Installation

```bash
npm install
```

## Lancement

```bash
npm run dev
```

Application web:

- Frontend Vite: [http://localhost:5173](http://localhost:5173)
- API Express: [http://localhost:3001](http://localhost:3001)

## Fonctionnalites

- onboarding local en 2 etapes avec questionnaire, profil et opt-in notifications
- tableau de bord avec message motivant, regularite hebdomadaire, total de seances et minutes actives
- recommandation du jour adaptee selon energie, temps disponible, objectif et historique
- coach local base sur des regles backend, sans API externe
- journal d'entrainement avec ajout, historique et suppression
- mini session adaptee avec check-in d'humeur, timer, repos, skip / validation, puis enregistrement
- navigation mobile first: `Planning`, `Training`, `Profil`, `Parametres`

## Stack

- `client/`: React + Vite + JavaScript
- `server/`: Node.js + Express + SQLite
- communication REST JSON

## Structure

```text
sportedge/
  client/
    src/
  server/
    src/
    data/
  package.json
  README.md
```

## Notes Mobile First

- design pense d'abord pour smartphone
- gros boutons tactiles et navigation basse
- cartes lisibles, peu de friction, interaction a une main
- desktop supporte pour demo, sans casser l'experience mobile

## Base de donnees

La base SQLite est creee automatiquement au demarrage dans `server/data/sportedge.sqlite`.

Tables MVP:

- `profile`
- `workouts`

## Ameliorations futures

- passage en PWA installable
- vraies notifications web push
- bibliotheque de demonstrations d'exercices plus riche
- profils persistants plus complets
- planification plus fine des seances

## Vision produit

SportEdge ne cherche pas la comparaison ou la pression. Le ton reste humain, positif, simple, et oriente constance plutot que performance.
