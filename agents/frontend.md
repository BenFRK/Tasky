# Frontend — Next.js

> Statut : `EN COURS` — scaffold, `lib/`, store, composants du board, toolbar, modale et
> tests **faits** ; reste la vérification visuelle et le glisser-déposer (bonus).
> **Toute modification de structure ou de composant met ce fichier à jour.**

## Organisation — `DÉCIDÉ` (implémentée en partie)

Page unique, App Router, composants clients pour tout ce qui est interactif.

```
frontend/
  app/
    layout.tsx          # layout racine, styles globaux
    page.tsx            # page unique "client" qui monte le board
    globals.css         # directives Tailwind + 2-3 classes @apply réutilisées
  components/
    board/
      Board.tsx         # grille 3 colonnes
      Column.tsx        # en-tête + compteur + liste de cartes + état vide
      TaskCard.tsx      # titre, badge priorité, extrait, initiales, actions
      TaskModal.tsx     # création ET édition (mode dérivé de la tâche sélectionnée)
      TaskForm.tsx      # champs + validation client
      ConfirmDelete.tsx # confirmation de suppression
    ui/
      Badge.tsx
      Button.tsx
      Avatar.tsx        # initiales
      Spinner.tsx
      EmptyState.tsx
      ErrorBanner.tsx
    toolbar/
      Toolbar.tsx       # recherche + filtres + bouton "Nouvelle tâche"
  lib/
    api.ts              # client HTTP (fetch), une fonction par route
    cn.ts               # concaténation conditionnelle de classes Tailwind
    constants.ts        # libellés FR, ordre des colonnes, libellés/couleurs de priorité
    validate.ts         # validation côté client du formulaire
    format.ts           # extrait de description, initiales
  store/
    taskStore.ts        # Zustand — voir state.md
  __tests__/
    taskStore.test.ts
    TaskCard.test.tsx
  tailwind.config.ts    # tokens de design (couleurs statut/priorité)
  postcss.config.mjs
```

Les types (`Task`, `User`, `TaskStatus`, `TaskPriority`, payloads) viennent du package local
`@kanban/shared` et sont importés en **`import type`** — aucune copie dans le front.

**Raison** : découpage par responsabilité visible (`board`, `ui`, `toolbar`) plutôt que par
type de fichier (`hooks/`, `utils/`) qui éparpillerait un projet de cette taille. `page.tsx`
ne fait que composer ; toute la logique d'état est dans le store, testable sans DOM.

**État réel (2026-12-01)** — existent déjà :

- `app/` (`layout.tsx`, `page.tsx`, `globals.css`), `next.config.ts`, `postcss.config.mjs`,
  `tailwind.config.ts`, `tsconfig.json`, `.env.example`.
- `lib/api.ts`, `lib/cn.ts`, `lib/constants.ts`, `lib/format.ts`, `lib/validate.ts`.
- `store/taskStore.ts` (toutes les actions et sélecteurs de `state.md`).
- `page.tsx` amorce le store (un `useEffect` + ref anti-double-appel) et compose
  `Toolbar`, `ErrorBanner`, `Board` et `TaskModal`.
- `components/` : `ui/` (`Button`, `Badge`, `Avatar`, `Spinner`, `EmptyState`,
  `ErrorBanner`), `board/` (`Board`, `Column`, `TaskCard`, `TaskModal`, `TaskForm`,
  `ConfirmDelete`), `toolbar/` (`Toolbar`).
- `__tests__/` : `taskStore.test.ts` et `TaskCard.test.tsx` (8 tests verts).
- Version installée : Next 15.5, React 19, Zustand 5, Tailwind 3.4, Jest 29 + Testing
  Library 16.

`selectHasActiveFilters` est la seule définition de « filtre actif » : `Column` et
`Toolbar` s'y réfèrent, aucune comparaison dupliquée.

## Composants — responsabilités

| Composant | Rôle | Ne fait pas |
| --- | --- | --- |
| `Board` | Grille des 3 colonnes, dispatch des actions | Aucun fetch direct |
| `Column` | Compteur + cartes + états vide/chargement | Aucune décision d'état |
| `TaskCard` | Affichage + boutons ← / → + éditer + supprimer | Aucun appel API direct |
| `TaskModal` | Ouverture/fermeture via le store, mode création ou édition | Ne stocke pas les champs dans Zustand |
| `TaskForm` | Champs locaux (`useState`), validation, submit vers le store | — |
| `Toolbar` | Recherche et filtres, écrits dans le store | Aucun filtrage local |

Règle : **seul `lib/api.ts` parle HTTP, seul le store appelle `lib/api.ts`.** Les composants
lisent et écrivent via le store.

## Affichage d'une carte

- Titre.
- Badge de priorité : Haute / Moyenne / Basse, avec une couleur distincte et un libellé texte
  (pas seulement une couleur — accessibilité).
- Extrait de description tronqué (2 lignes, `line-clamp`), rien si pas de description.
- Assigné : `Avatar` avec initiales (2 lettres), ou « Non assigné » discret.
- Actions visibles à l'horizon / au survol : ← / →, modifier, supprimer.
- **Pied de carte insécable** : le nom de l'assigné est dans un bloc `min-w-0 flex-1` avec un
  texte `truncate` (`title` pour le nom complet), la rangée d'actions est `shrink-0 ml-auto`, et
  la rangée est `flex-wrap`. Un nom long se tronque donc au lieu de pousser les boutons hors
  du cadre ; si la carte devient trop étroite, les actions passent à la ligne suivante.

## États transverses

| État | Où | Rendu |
| --- | --- | --- |
| Chargement | `isLoading` du store | Squelettes ou `Spinner` dans les colonnes |
| Erreur | `error` du store | `ErrorBanner` avec bouton « Réessayer » |
| Liste vide | dérivé (compteur = 0) | `EmptyState` par colonne |
| Aucun résultat de filtre | dérivé | Message distinct de « liste vide » : préciser que les filtres excluent tout, avec un bouton « Réinitialiser » |

## Chargement initial — `DÉCIDÉ`

`page.tsx` est un composant client (`'use client'`) : un `useEffect` au montage appelle
`fetchTasks()` **une seule fois**, qui charge tâches et utilisateurs. Aucun Server Component
pour l'amorçage — bonus B6 écarté, voir `architecture.md`.

**Pourquoi** : le store Zustand reste l'unique source de vérité ; un Server Component
devrait réinjecter les données dans le store et les ferait vivre à deux endroits.

## Validation côté client

Réalisée par `lib/validate.ts`, une fonction pure qui renvoie les erreurs par champ. Mêmes
limites que le backend, pour que le client ne laisse jamais passer ce que l'API refusera :

| Champ | Règle |
| --- | --- |
| `title` | requis après `trim`, 1–120 caractères |
| `description` | optionnel, ≤ 2000 caractères |
| `priority` | `LOW` \| `MEDIUM` \| `HIGH` |
| `assigneeId` | optionnel (`null` autorisé) |

Affichage : message sous le champ, en français, et bordure d'erreur ; le bouton de soumission
reste actif mais le submit est bloqué tant que des erreurs subsistent.

## Responsive

- **Mobile (< 768px)** : colonnes empilées verticalement, une par section, avec en-tête
  collant léger ; la toolbar passe sur deux lignes ; la modale devient un panneau plein écran.
- **Desktop** : trois colonnes côte à côte, `grid-cols-3`, hauteur de colonne avec scroll
  interne.
- Aucune interaction impossible au doigt : les boutons ← / → doivent rester atteignables, ce
  qui est justement une raison de préférer les boutons au glisser-déposer.

## Changement de statut

Boutons **← / →** sur chaque carte, désactivés aux extrémités de l'ordre
`TODO → IN_PROGRESS → DONE`. Le déplacement est **optimiste** (voir `state.md`).

**Raison** : c'est le moyen le plus simple qui satisfait l'exigence du PDF, reste accessible au
clavier et utilisable sur mobile. Le glisser-déposer est un bonus, traité plus tard.

## Types

Tous les types proviennent de **`@kanban/shared`** (voir `architecture.md`) :
`Task`, `User`, `TaskStatus`, `TaskPriority`, `CreateTaskInput`, `UpdateTaskInput`,
`TaskFilters`. Import systématique en `import type`.

Les **constantes d'exécution** restent locales à `lib/constants.ts` :

- `COLUMNS` : ordre `TODO → IN_PROGRESS → DONE` + libellés FR (À faire, En cours, Terminé).
- `PRIORITY_META` : libellé FR + classes Tailwind du badge par priorité.

Pourquoi ne pas mettre ces constantes dans `shared/` : ce sont des choix de présentation, le
backend n'en a pas besoin, et cela garderait du code exécutable dans `shared/` (interdit).

## Style avec Tailwind

- Utilitaires directement dans le JSX ; `cn()` de `lib/cn.ts` pour les classes conditionnelles
  (badge de priorité, boutons désactivés).
- Tokens de design dans `tailwind.config.ts` : `priority.high|medium|low` et
  `status.todo|in-progress|done` — utilisés par les badges et les accents de colonne.
- Un badge de priorité porte **toujours un libellé texte** en plus de la couleur.
- Responsive par préfixes `sm:` / `md:` / `lg:` ; la grille passe de `grid-cols-1` à
  `lg:grid-cols-3`.
- `line-clamp-2` pour l'extrait de description.
- Focus visibles (`focus-visible:ring-2`) sur tous les boutons d'action.

## Variables d'environnement

`NEXT_PUBLIC_API_URL` — URL de l'API, valeur par défaut `http://localhost:3001` documentée
dans `.env.example`.
