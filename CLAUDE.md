# CLAUDE.md — Guide du dépôt

> Fichier lu automatiquement par Claude Code au démarrage de chaque session.
> Il sert de **mémoire** et d'**index** : il décrit ce que contient le dépôt,
> où ranger les nouvelles choses, et ce que chaque session passée a produit.

## Vue d'ensemble

Ce dépôt (`denverkri/figma`) est l'espace de travail de **Camille (Juisci)** avec
Claude Code. Il regroupe plusieurs travaux menés au fil des sessions. Deux volets
principaux cohabitent :

1. **Design System Juisci (Figma)** — le sujet historique du dépôt : un plugin
   Figma qui génère des composants pour le *Juisci Design System 5.0*, plus des
   skills Claude dédiés au design system.
2. **Projets annexes** — travaux indépendants rangés dans `projects/` (ex. une
   app mobile de visite d'appartements).

## Carte du dépôt

```
.
├── CLAUDE.md                  # Ce fichier — mémoire + index des sessions
├── README.md                  # Doc principale (design system / plugin Figma)
├── .gitignore
├── .mcp.json                  # Config MCP Figma (lecture des fichiers Figma)
├── skills-lock.json           # Verrou des skills installés (source figma/mcp-server-guide)
│
├── figma-plugin/              # ▶ Plugin Figma : génère le component set "Button"
│   ├── code.js                #    Logique de création des 648 variants
│   └── manifest.json
│
├── .agents/skills/            # ▶ Skills Claude (source de vérité)
│   ├── create-design-system-rules/
│   └── implement-design/
├── .claude/
│   ├── commands/              #    Slash-commands (copies des SKILL.md)
│   └── skills/                #    Symlinks -> ../../.agents/skills/*
│
└── projects/                  # ▶ Projets indépendants (hors design system)
    └── apartment-visit-app/   #    App React Native/Expo "VisiteAppart" + Notion
```

## Où ranger quoi (conventions)

- **Nouveau projet indépendant** → un sous-dossier dans `projects/<nom-du-projet>/`,
  avec son propre `README.md`. On ne met pas de code de projet à la racine.
- **Travail sur le design system / plugin Figma** → `figma-plugin/` et la doc dans `README.md`.
- **Skills Claude** → toujours dans `.agents/skills/` (les entrées `.claude/` en
  dépendent). Ne pas éditer directement les copies dans `.claude/commands/`.
- **Secrets** → jamais versionnés. Chaque projet fournit un `.env.example` ;
  le `.env` réel est ignoré par `.gitignore`.

## Convention de branches

Claude Code (web) crée une branche `claude/<slug>-<id>` par session. Pour garder
un dépôt lisible :

- La branche par défaut / de référence est **`main`** (à définir sur GitHub si ce
  n'est pas déjà fait).
- Une session = une branche = une entrée dans l'« Index des sessions » ci-dessous.
- Quand le travail d'une branche est intégré à `main`, on peut supprimer la branche
  et ne garder que la ligne d'index correspondante.

## Index des sessions

Historique des « conversations » Claude et de ce qu'elles ont produit. À compléter
à chaque nouvelle session (une ligne par branche).

| Session / branche | Sujet | Produit | Statut |
|---|---|---|---|
| `figma-mcp-components` | Plugin Figma Button | `figma-plugin/` (component set Button, DS 5.0) | intégré |
| `add-design-system-rules` | Skills design system | `.agents/skills/`, `.claude/`, `skills-lock.json` | intégré |
| `apartment-visit-app` | App visite d'appart | `projects/apartment-visit-app/` (RN/Expo + Notion) | intégré |
| `git-org-conversations` | Rangement du dépôt | `CLAUDE.md`, `.gitignore`, structure `projects/` | en cours |

## Sous-projets — comment travailler

### figma-plugin/ (Design System)
Plugin Figma qui génère le component set **Button** du Juisci DS 5.0.
Voir `README.md` pour l'installation (Import plugin from manifest) et le mapping
des tokens. Le MCP Figma (`.mcp.json`) permet à Claude de lire les variables et
composants existants du fichier Figma (nécessite `FIGMA_API_KEY`).

### projects/apartment-visit-app/ (VisiteAppart)
App mobile **React Native + Expo (~51)** connectée à **Notion** pour gérer des
visites d'appartements (photos par pièce, sync Notion, statuts). Voir son
`README.md` propre. Stack : React Navigation, Notion API, ImgBB, AsyncStorage.

## Outils connectés (MCP)

Cet espace de travail dispose de connecteurs MCP utiles selon le contexte :
Figma, Notion, Linear, Slack, Gmail, Granola, PubMed, Mixpanel, Superset. Les
utiliser quand la tâche s'y prête (ex. Figma pour le design system, Notion pour
l'app de visites).
