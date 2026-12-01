# Dernière tâche réalisée

> Zoom sur le dernier pas effectué. Ce fichier est **réécrit en entier** à chaque nouvelle
> tâche (règle n°7 de `AGENTS.md`). La vue d'ensemble est dans `progress.md`.

## Tâche

Trancher les deux décisions ouvertes du front, puis consigner **toutes** les décisions prises
avec leur raison.

**Date :** 2026-12-01
**Consignes d'origine :** « Fais l'option 3 : on tranche react-hook-form et le mode de premier
chargement », puis « Note toutes les décisions prises avec leur raison ».

## Arbitrages reçus

| Question | Réponse du donneur d'ordre |
| --- | --- |
| Formulaire | **Manuel** : `useState` dans `TaskForm` + fonction pure dans `lib/validate.ts`, pas de `react-hook-form` |
| Premier chargement | **`useEffect` client** dans `page.tsx` ; Server Component (bonus B6) **écarté** |

## Ce qui a été fait

1. `architecture.md` :
   - nouvelle section `## Formulaires — DÉCIDÉ` (état local + validation pure, et pourquoi
     `react-hook-form` ne se justifie pas pour quatre champs) ;
   - nouvelle section `## Premier chargement des données — DÉCIDÉ` (le store reste l'unique
     source de vérité, B6 écarté) ;
   - table « Ce qui a été écarté » enrichie des deux options refusées, avec leur raison ;
   - **registre des 16 décisions** avec une raison en une ligne par décision, et section
     « Décisions ouvertes » vidée (aucune).
2. `frontend.md` : sections `## Chargement initial` et `## Validation côté client` (limites
   alignées sur `db.md` : titre 1–120, description ≤ 2000).
3. `state.md` : `fetchTasks` appelée une seule fois, depuis `page.tsx`.
4. `progress.md` : acquis complétés, « Décisions ouvertes » → aucune.
5. `roadmap.md` : B6 marqué **écarté** avec sa raison, ligne de journal.

## Fichiers touchés

- `agents/architecture.md`, `agents/frontend.md`, `agents/state.md`,
  `agents/progress.md`, `agents/roadmap.md`, `agents/last-work.md`

## Décisions prises

Aucune par l'agent : les deux arbitrages viennent du donneur d'ordre. Les 16 lignes du
registre reprises de travaux antérieurs ont été relues une par une pour vérifier que chacune
a bien une raison réelle.

## Vérifications

- `grep` sur `À DÉCIDER` : plus aucune décision en attente dans `agents/`.
- Contrôle de cohérence des limites de validation avec `db.md` (titre 1–120, description
  ≤ 2000) : identiques, pas de contradiction front/back.
- Relecture du registre : 16 lignes, aucune décision sans raison.

## Points ouverts

- Push vers `origin` toujours en attente d'un moyen d'authentification (voir `progress.md`).
- Prochaine étape proposée, non entamée : workspace npm racine + package `shared/`.
