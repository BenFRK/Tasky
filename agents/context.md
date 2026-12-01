# Contexte du projet

## But

Construire un **mini tableau de tâches façon Kanban** pour un test technique :
une API **NestJS** et une interface **Next.js** dont l'état est géré par **Zustand**.

Ce qui est évalué : **la qualité du code, la structure du projet et les choix techniques**,
pas la quantité de fonctionnalités. Le sujet est volontairement petit.

- Durée visée : 4 à 6 heures
- Rendu : sous 2 jours
- Le plus vite sera le mieux

## Stack imposée

| Couche | Technologie |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript, Zustand |
| Backend | NestJS, TypeScript |
| Stockage | Base relationnelle (SQLite ou PostgreSQL via Prisma) |
| Style | Libre (Tailwind, CSS Modules…) |

## Périmètre fonctionnel

- Créer, modifier, supprimer des tâches.
- Assigner une tâche à un membre de l'équipe (ou personne).
- Déplacer une tâche entre trois colonnes : **À faire**, **En cours**, **Terminé**.

Chaque tâche a au minimum : **titre**, **statut** (parmi les trois colonnes), **priorité**.
Une description peut s'ajouter. Une tâche peut être assignée à un utilisateur ou à personne.

Les utilisateurs ont leur **propre table en base**, liée aux tâches. Il n'y a **ni
authentification ni écran de gestion des utilisateurs**, mais l'application doit contenir
**quelques utilisateurs dès son lancement** (seed) et l'interface doit pouvoir les récupérer.

La liste des tâches doit être **filtrée par statut** et **par personne assignée**, et
**recherchée par titre**.

## Hors périmètre

- Authentification, comptes, rôles.
- CRUD utilisateurs (lecture seule suffit).
- Multi-tableaux, sous-tâches, étiquettes, commentaires, pièces jointes.
- Toute fonctionnalité qui n'apparaît pas dans `test-technique-candidat.pdf`.

## Exigences obligatoires (résumé)

Détail et checklist de suivi : `roadmap.md`. Le PDF reste la référence.

**API (NestJS)**
- CRUD complet + changement de colonne.
- Architecture libre mais **justifiée** dans le README.
- `class-validator` + `ValidationPipe` global, erreurs 400 lisibles.
- Codes HTTP corrects : 201, 204, 400, 404.
- CORS activé pour le frontend.
- ≥ 3 tests unitaires sur la logique métier + 1 test e2e (Jest + Supertest).

**Interface (Next.js + Zustand)**
- Trois colonnes avec compteur en en-tête.
- Cartes : titre, badge de priorité, extrait de description, assigné (initiales ou avatar).
- Formulaire modale/panneau pour créer et modifier, avec choix de l'assigné et validation client.
- Moyen de changer le statut (boutons ← / →, menu déroulant ou glisser-déposer).
- Suppression avec confirmation.
- Recherche par titre + filtre par personne assignée.
- États de chargement, d'erreur et de liste vide visibles.
- Zustand porte l'état client : tâches, utilisateurs, filtres, état de la modale.
- Actions typées : `fetchTasks`, `addTask`, `updateTask`, `moveTask`, `assignTask`, `deleteTask`.
- Tâches filtrées **dérivées via sélecteurs**, jamais stockées en double.
- Changement de statut **optimiste** avec retour arrière si l'API échoue.
- Types partagés ou alignés avec le backend.
- Mise en page utilisable sur mobile.
- ≥ 2 tests : un sur le store Zustand, un sur un composant.

**Rendu**
- Dépôt Git avec un historique lisible (commits réguliers, pas un commit final unique).
- `README.md` : commandes, variables d'environnement + `.env.example`, choix techniques,
  ce qui serait fait avec plus de temps, temps réellement passé.
- Mentionner l'usage d'outils d'IA.

## Bonus (facultatif, jamais prioritaire)

Glisser-déposer (`@dnd-kit`), persistance des filtres (`persist` ou URL), `docker-compose.yml`,
Swagger (`@nestjs/swagger`), pagination ou tri côté API, Server Component pour le premier
chargement des tâches.

> Aucun bonus n'est requis. Mieux vaut un socle propre qu'un projet inachevé avec beaucoup
> d'extras. Voir `roadmap.md` pour l'ordre de traitement.
