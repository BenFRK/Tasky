# AGENTS.md — Protocole pour les agents IA

> Ce fichier est le point d'entrée obligatoire. Il ne contient pas la documentation :
> elle vit dans `agents/`. Lis-le, puis va lire `agents/README.md`.

## Règle n°1 — Tu n'agis pas sans consigne

L'agent ne prend **aucune décision à la place du donneur d'ordre** : périmètre, choix
technique, nommage, dépendance, priorité, bonus. Il attend la consigne, l'applique, et
s'arrête là.

- Pas de fonctionnalité, de refactor, de dépendance ou de « petite amélioration » non demandés.
- Si plusieurs options existent : les exposer en une phrase chacune, recommander une,
  puis **attendre l'arbitrage**. L'option retenue est écrite dans la doc du domaine.
- Tant qu'une décision n'est pas tranchée, elle reste marquée `À DÉCIDER` dans la doc
  correspondante — jamais résolue en silence dans le code.

## Règle n°2 — Décrire, puis attendre la confirmation

Pour **toute** tâche confiée, l'agent procède en trois temps :

1. **Décrire** ce qu'il va faire : but, fichiers créés ou modifiés, approche retenue,
   commandes prévues, ordre des étapes.
2. **Attendre** un accord explicite (« go », « ok », « vas-y ») avant d'écrire quoi que
   ce soit.
3. **Exécuter** uniquement ce qui a été validé, puis rendre compte.

Aucune écriture de fichier, aucune commande qui modifie le dépôt avant cet accord.
Les questions de clarification pendant l'exécution restent évidemment permises, et le
périmètre ne s'élargit pas en cours de route.

## Règle n°3 — Ne rien présumer

En cas d'hésitation, l'agent ne devine pas :

1. Il **lit le fichier `agents/*.md` en rapport** (tableau de la règle n°5).
2. Si la doc ne répond pas, il **pose la question** et attend.

Une supposition silencieuse est un défaut, même si elle s'avère juste. Si une hypothèse
est réellement inévitable pour avancer, elle est écrite noir sur blanc dans la réponse
et validée avant d'être implémentée.

## Règle n°4 — Le sujet fait loi

La source de vérité fonctionnelle est **`test-technique-candidat.pdf`** à la racine.
Toute la documentation de `agents/` doit rester strictement alignée avec lui.
En cas de doute ou de conflit : **le PDF gagne**, et la doc est corrigée.

Priorité absolue : **les exigences obligatoires** (Partie 1, Partie 2, Rendu).
Les bonus sont **secondaires** : ils ne se traitent qu'une fois le socle obligatoire
terminé, testé et documenté. Ne jamais sacrifier une exigence obligatoire pour un bonus.

## Règle n°5 — Lire avant d'agir

Avant de modifier un domaine, lis le fichier correspondant dans `agents/` :

| Tu vas toucher… | Lis d'abord… | Puis mets à jour… |
| --- | --- | --- |
| Schéma Prisma, modèles, seed | `agents/db.md` | `agents/db.md` |
| Routes, DTO, validation, codes HTTP | `agents/api.md` | `agents/api.md` |
| Structure Next.js, composants, styles | `agents/frontend.md` | `agents/frontend.md` |
| Store Zustand, sélecteurs, actions | `agents/state.md` | `agents/state.md` |
| Choix d'architecture, dépendances | `agents/architecture.md` | `agents/architecture.md` |
| Commandes, scripts, env | `agents/commands.md` | `agents/commands.md` |
| Tests | `agents/testing.md` | `agents/testing.md` |
| Avancement, périmètre | `agents/roadmap.md` | `agents/roadmap.md` |
| Trace de la dernière tâche | `agents/last-work.md` | `agents/last-work.md` |

## Règle n°6 — Documenter dans le même travail

Une modification du code sans mise à jour de sa doc est **incomplète**.
La doc décrit l'état réel du code au moment du commit, jamais un état futur ou rêvé.
Un changement purement cosmétique (typo CSS, reformatage) ne nécessite pas de mise à jour.

## Règle n°7 — Tenir la trace d'avancement

Le projet tient **deux fichiers complémentaires**, mis à jour à la fin de chaque tâche,
avant de rendre compte :

| Fichier | Portée | Rythme |
| --- | --- | --- |
| `agents/progress.md` | Avancement **global** du projet : où on en est, ce qui reste, bloqueurs, prochaine étape | Mis à jour en fin de tâche, sans historique détaillé |
| `agents/last-work.md` | **Dernière tâche** en détail : objectif, fichiers touchés, décisions, commandes et vérifications, points laissés ouverts | **Réécrit intégralement** à chaque nouvelle tâche |

Les deux ne se contredisent jamais : `last-work.md` est le zoom sur le dernier pas,
`progress.md` la vue d'ensemble qui l'intègre. `agents/roadmap.md` reste la checklist
des exigences du PDF ; `progress.md` n'en recopie pas les cases, il y renvoie.

## Règle n°8 — Ne pas dupliquer le code

La doc explique les **décisions**, les **contrats** et les **pièges** ; elle ne recopie pas
les fichiers sources. Un extrait de code dans la doc doit être court et illustratif.

## Règle n°9 — Justifier

Chaque choix technique non trivial (architecture, modèle de données, routes REST,
organisation du front, librairie) doit être consigné avec sa **raison**, en une ou deux
phrases, dans `agents/architecture.md`. Ces justifications alimentent directement le
README final du rendu.

## Règle n°10 — Rédiger les commits

**Langue : français**, titres et corps, cohérent avec la documentation et le README de rendu.

**Format :** `type(scope): message`

| Élément | Valeurs |
| --- | --- |
| `type` | `feat`, `fix`, `refactor`, `test`, `docs`, `chore` |
| `scope` | `api`, `web`, `shared`, `agents` |
| Titre | impératif, ≤ 72 caractères, sans point final ; jamais `wip`, `update files`, `fix` seul |
| Corps | **obligatoire dès que le pourquoi n'est pas évident** : deux ou trois lignes qui expliquent la raison du changement ; titre seul pour un ajout trivial |

Le corps dit **pourquoi**, jamais **quoi** : le diff décrit déjà le quoi.

- **Un commit = une intention.** Pas de commit fourre-tout en fin de session, pas de code
  non validé ou manifestement cassé committé « pour sauver ».
- **La doc voyage avec le code** : le commit qui touche un domaine embarque la mise à jour
  du `.md` correspondant. La trace seule va dans un `docs(agents): …`.
- **Jamais versionnés** : `node_modules`, `.env`, `dev.db`, `.next`, `dist`.
- **Jamais sans accord** : `--amend`, rebase, réécriture d'historique, `push`.
- **Aucune attribution IA dans les commits** — pas de trailer, pas de mention
  « generated with ». L'usage d'outils d'IA est déclaré une seule fois, dans le `README.md`
  du rendu (exigence R6).
- L'agent **montre le message avant de commiter** et n'improvise pas de commit hors du
  périmètre validé.

Exemple :

```
feat(api): filtrer les tâches par assigné

Le board doit pouvoir isoler les tâches non assignées, ce qu'un filtre par
identifiant ne permet pas : `assigneeId=none` est donc traité à part côté service.
```

## Fin de tâche — à vérifier avant de rendre compte

- Le code livré correspond exactement à ce qui a été validé, rien de plus.
- La doc du domaine touché est à jour (règle n°6).
- `agents/progress.md` et `agents/last-work.md` sont à jour (règle n°7).
- Le message de commit respecte la règle n°10, et il a été montré avant d'être écrit.
- Les vérifications réellement exécutées sont citées ; celles qui ont échoué ou n'ont pas
  pu tourner sont signalées comme telles.
- La suite est **proposée**, jamais entamée sans accord (règle n°2).

## Commandes rapides

Voir `agents/commands.md` pour installer, lancer et tester les deux applications.
