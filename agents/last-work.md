# Dernière tâche réalisée

> Zoom sur le dernier pas effectué. Ce fichier est **réécrit en entier** à chaque nouvelle
> tâche (règle n°7 de `AGENTS.md`). La vue d'ensemble est dans `progress.md`.

## Tâche

Ajouter une règle sur la rédaction des commits et des messages.

**Date :** 2026-12-01
**Consigne d'origine :** « Ajoute une règle sur la façon dont tu rédiges les commits et les
messages. »

## Arbitrages reçus du donneur d'ordre

| Question | Réponse retenue |
| --- | --- |
| Langue des messages | **Français** (titres et corps) |
| Attribution IA dans les commits | **Aucune** — pas de trailer, pas de mention « generated with » |
| Corps de message | **Obligatoire seulement quand le pourquoi n'est pas évident** |

## Ce qui a été fait

1. `AGENTS.md` — nouvelle **Règle n°10 « Rédiger les commits »** :
   - format `type(scope): message`, types `feat` / `fix` / `refactor` / `test` / `docs` /
     `chore`, scopes `api` / `web` / `shared` / `agents` ;
   - titre impératif ≤ 72 caractères, sans point final, jamais `wip` ni `update files` ;
   - corps qui dit **pourquoi**, jamais **quoi** ;
   - un commit = une intention, pas de code cassé committé « pour sauver » ;
   - la doc du domaine voyage dans le même commit, la trace seule passe en `docs(agents): …` ;
   - fichiers jamais versionnés (`node_modules`, `.env`, `dev.db`, `.next`, `dist`) ;
   - `--amend`, rebase, réécriture d'historique et `push` interdits sans accord ;
   - aucune attribution IA dans les messages : déclaration unique dans le `README.md` (R6) ;
   - le message est montré avant d'être écrit.
2. Checklist « Fin de tâche » complétée : vérifier la conformité du message de commit.
3. `agents/conventions.md` — section `## Git` réduite à un résumé qui renvoie à la règle
   n°10, pour éviter deux textes divergents.

## Fichiers touchés

- `AGENTS.md` (règle n°10 + checklist de fin de tâche)
- `agents/conventions.md` (section Git)
- `agents/progress.md` (acquis)
- `agents/roadmap.md` (journal)
- `agents/last-work.md` (ce fichier)

## Décisions prises

Aucune décision propre : les trois arbitrages viennent du donneur d'ordre et sont tracés
ci-dessus. Le placement de la règle (protocole `AGENTS.md` + renvoi depuis
`conventions.md`) a été annoncé puis validé avant écriture.

## Vérifications

- `grep` sur `Règle n°` : les numéros 1 à 10 sont uniques et dans l'ordre dans `AGENTS.md`.
- `grep` sur `français ou en anglais` : l'ancienne consigne floue de `conventions.md` a
  bien disparu.
- Aucun fichier de code touché ; aucun commit créé (dépôt Git toujours non initialisé).

## Points ouverts

- Prochaine étape proposée, non entamée : workspace npm racine + package `shared/`.
- Le dépôt Git n'existe pas encore ; lors du premier commit, appliquer la règle n°10.
