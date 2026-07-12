# Juisci Design System — Figma Component Creator

> **Structure du dépôt** — ce dépôt regroupe plusieurs travaux :
> - `figma-plugin/` — le plugin décrit ci-dessous (Design System Juisci)
> - `.agents/skills/`, `.claude/` — skills Claude pour le design system
> - `projects/` — projets indépendants (ex. `apartment-visit-app/`)
>
> La carte complète du dépôt et l'index des sessions sont dans [`CLAUDE.md`](./CLAUDE.md).

## Composant : Button

Plugin Figma pour générer le component set **Button** complet dans le fichier
[Juisci Design System 5.0](https://www.figma.com/design/AGXYxn5ZzyrIjsq6aGFXqE/Juisci-Design-System-5.0?node-id=190-17).

---

## Structure du composant Button

### Propriétés (Variant properties)

| Propriété | Valeurs |
|-----------|---------|
| **Style** | Primary, Secondary, Ghost |
| **Color** | Brand, Destructive, Warning, Success |
| **Size** | SM, MD, LG |
| **State** | Default, Hover, Pressed, Focused, Disabled, Loading |
| **Type** | Text, WithIcon, IconOnly |

**Total : 3 × 4 × 3 × 6 × 3 = 648 variants**

### Tailles (layout tokens)

| Size | Hauteur | Padding H | Padding V | Gap | Radius | Icône |
|------|---------|-----------|-----------|-----|--------|-------|
| SM   | 32px    | 12px (lg) | 6px (sm)  | 6px (sm) | 6px (md) | 16px (md) |
| MD   | 40px    | 16px (xl) | 8px (md)  | 8px (md) | 8px (lg) | 20px (lg) |
| LG   | 48px    | 24px (2xl)| 12px (lg) | 8px (md) | 8px (lg) | 24px (xl) |

### Mapping couleurs / tokens sémantiques

| Style | Color | Bg token | Text token | Border token |
|-------|-------|----------|------------|--------------|
| Primary | Brand | `surface.brand.strong` | `text.inverse` | — |
| Primary | Destructive | `surface.danger.strong` | `text.inverse` | — |
| Primary | Warning | `surface.warning.strong` | `text.inverse` | — |
| Primary | Success | `surface.accent.strong` | `text.inverse` | — |
| Secondary | Brand | transparent | `text.brand.strong` | `border.brand.medium` |
| Secondary | Destructive | transparent | `text.danger.strong` | `border.danger.medium` |
| Secondary | Warning | transparent | `text.warning.strong` | `border.warning.medium` |
| Secondary | Success | transparent | `text.accent.strong` | `border.accent.medium` |
| Ghost | Brand | transparent | `text.brand.strong` | — |
| Ghost | Destructive | transparent | `text.danger.strong` | — |
| Ghost | Warning | transparent | `text.warning.strong` | — |
| Ghost | Success | transparent | `text.accent.strong` | — |

---

## Installation et utilisation du plugin

### Prérequis
- Accès éditeur au fichier Figma cible
- Figma Desktop app

### Étapes

1. **Ouvrir** le fichier Figma :
   `https://www.figma.com/design/AGXYxn5ZzyrIjsq6aGFXqE/Juisci-Design-System-5.0?node-id=190-17`

2. **Charger le plugin** :
   - Menu `Plugins` → `Development` → `Import plugin from manifest...`
   - Sélectionner `figma-plugin/manifest.json`

3. **Exécuter** :
   - `Plugins` → `Development` → `Juisci DS — Button Creator`
   - Le component set **Button** est créé sur la page courante

4. **Déplacer** le component set dans la section Components de votre page.

---

## Configuration MCP (optionnel — pour lecture/inspection via Claude Code)

Le fichier `.mcp.json` configure le serveur `figma-developer-mcp` pour permettre
à Claude d'inspecter le fichier Figma (variables, composants existants, etc.).

### Setup

```bash
# Exporter votre token Figma Personal Access Token
export FIGMA_API_KEY="figd_votre_token_ici"

# Lancer Claude Code depuis ce dossier
claude
```

Le MCP Figma sera automatiquement disponible et permettra de :
- Lire les variables/tokens existants du fichier
- Inspecter les composants actuels
- Vérifier la structure des pages

---

## Tokens et variables Figma

Le plugin tente de lier chaque propriété de couleur à une **Variable Figma** existante
(via son nom exact). Si la variable n'existe pas, il utilise la valeur hex définie
dans `TOKENS` (dans `code.js`).

Pour que le binding soit parfait, les variables dans Figma doivent être nommées
selon la convention `surface.brand.strong`, `text.inverse`, etc.

---

## Checklist qualité

- [x] Auto Layout sur tous les containers (layoutMode HORIZONTAL)
- [x] Variables Figma bindées quand disponibles
- [x] Tous les états couverts (Default, Hover, Pressed, Focused, Disabled, Loading)
- [x] Padding/gap cohérents avec les layout tokens
- [x] Typographie DM Sans (Medium 14px / SemiBold 16px)
- [x] Nommage des layers propre (labelText, iconLeading, icon, spinner)
- [x] Contraintes HUG width / FIXED height pour les boutons texte
- [x] FIXED width+height pour IconOnly
- [x] Focus ring via drop-shadow effect
