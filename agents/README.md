# Documentation IA du projet

Documentation vivante destinée aux agents IA et aux humains qui reprennent le projet.
Elle décrit l'**état réel** du code et les **décisions** prises, en restant alignée sur
`test-technique-candidat.pdf`.

## Ordre de lecture conseillé

0. `progress.md` puis `last-work.md` — où en est le projet, et le détail du dernier pas.
1. `context.md` — le sujet, le périmètre, ce qui est obligatoire et ce qui est bonus.
2. `roadmap.md` — quelles exigences du PDF sont couvertes.
3. `architecture.md` — les choix techniques et leurs raisons.
4. `db.md` — le modèle de données (Prisma).
5. `api.md` — les routes REST et leurs contrats.
6. `frontend.md` — l'organisation du front Next.js.
7. `state.md` — le store Zustand.
8. `conventions.md` — les conventions de code.
9. `commands.md` — installer, lancer, tester.
10. `testing.md` — la stratégie de tests et la couverture.

## Principe de priorité

```
Exigences obligatoires du PDF  >  qualité et propreté du socle  >  bonus
```

Un bonus ne commence jamais avant que la checklist obligatoire de `roadmap.md` soit cochée.

## Règle de mise à jour

Toute modification de code touchant un domaine documenté doit mettre à jour le fichier
correspondant **dans le même commit**, plus `progress.md` et `last-work.md` en fin de tâche.
Voir `AGENTS.md` à la racine pour le protocole complet.

## Format

- Markdown, titres `##`, tableaux pour les structures de données.
- Marqueurs d'état : `FAIT`, `EN COURS`, `À DÉCIDER`, `PROPOSÉ`, `BONUS`.
- Pas de section vide qui traîne : si une décision n'est pas prise, la marquer `À DÉCIDER`
  avec les options envisagées.

## Index

| Fichier | Rôle |
| --- | --- |
| `context.md` | Contexte et périmètre issus du PDF |
| `architecture.md` | Décisions techniques et justifications |
| `db.md` | Modèles Prisma, contraintes, seed |
| `api.md` | Routes REST, DTO, validation, codes HTTP |
| `frontend.md` | Structure Next.js, composants, responsive |
| `state.md` | Store Zustand, sélecteurs, actions, optimisme |
| `conventions.md` | Conventions de code et nommage |
| `commands.md` | Commandes d'installation, de lancement, de test |
| `testing.md` | Stratégie et inventaire des tests |
| `roadmap.md` | Checklist des exigences PDF |
| `progress.md` | Avancement global du projet |
| `last-work.md` | Détail de la dernière tâche réalisée |
