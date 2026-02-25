# VisiteAppart 🏠

Application mobile React Native (Expo) pour gérer vos visites d'appartements, connectée à Notion.

## Fonctionnalités

- 📋 **Liste des appartements** depuis votre base Notion, avec filtres par statut
- 📸 **Photos par pièce** : prenez des photos organisées par pièce (salon, cuisine, chambre, SdB...)
- ☁️ **Sync Notion** : les photos sont uploadées automatiquement dans la page Notion de chaque appartement
- 📁 **Gestion du dossier** : marquez si vous déposez un dossier ou non
- 📞 **Contact agent** : enregistrez et appelez directement l'agent depuis l'app
- 🔄 **Mise à jour des statuts** : "À visiter" → "Visité" → "Dossier déposé" / "Non retenu"

## Stack technique

- **React Native** + **Expo** (~51)
- **React Navigation** (stack navigator)
- **Notion API** v1 (fetch natif)
- **ImgBB API** pour l'hébergement des photos
- **AsyncStorage** pour la configuration locale

## Installation

### Prérequis

- Node.js 18+
- Expo CLI : `npm install -g expo-cli`
- Expo Go sur votre téléphone (iOS/Android)

### Setup

```bash
cd apartment-visit-app
npm install
cp .env.example .env
expo start
```

Scannez le QR code avec Expo Go.

## Configuration dans l'app

Au premier lancement, l'app vous demande :

### 1. Token Notion (obligatoire)

1. Allez sur [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Créez une nouvelle intégration ("VisiteAppart")
3. Copiez le **Token secret** (`secret_xxxx`)
4. Dans Notion, ouvrez votre base de données → **"•••"** → **"Connexions"** → ajoutez votre intégration

### 2. ID de la base de données

Extrait automatiquement depuis votre URL Notion :
```
https://www.notion.so/0f45308e7f494b43bd80e88aaf49646a?v=...
                       ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
                       C'est l'ID de votre base !
```

### 3. Clé ImgBB (optionnel, pour les photos dans Notion)

1. Créez un compte sur [imgbb.com](https://imgbb.com)
2. Allez sur [api.imgbb.com](https://api.imgbb.com) et obtenez une clé API gratuite
3. Sans cette clé, les photos sont sauvegardées sur le téléphone mais pas dans Notion

## Structure de la base Notion

L'app est conçue pour être flexible. Elle reconnaît automatiquement ces noms de propriétés (ou leurs variantes) :

| Propriété       | Type Notion     | Exemple                        |
|-----------------|-----------------|--------------------------------|
| **Titre**       | title           | "25 rue de la Paix, Paris 2e"  |
| **Statut**      | select / status | "À visiter", "Visité", etc.    |
| **Loyer**       | number          | 1200                           |
| **Surface**     | number          | 45                             |
| **Pièces**      | number          | 2                              |
| **Date de visite** | date         | 2025-03-15                     |
| **Lien annonce** | url            | https://...                    |
| **Agent**       | rich_text       | "Jean Dupont"                  |
| **Téléphone agent** | phone_number | 0612345678                   |
| **Email agent** | email           | agent@agence.fr                |
| **Agence**      | rich_text       | "Century 21 Paris 15"          |
| **Notes**       | rich_text       | "Lumineux, 3ème étage..."      |

### Statuts reconnus

- `À visiter` — appartement prévu à visiter
- `Visité` — visite effectuée
- `Dossier déposé` — candidature envoyée
- `Non retenu` — pas intéressé

## Flux de l'application

```
Home (liste Notion)
  ↓
ApartmentDetail (infos + actions)
  ↓
VisitScreen (photos par pièce → upload ImgBB → Notion)
  ↓
DossierScreen (décision dossier + contact agent → Notion)
  ↓
Home
```

## Structure du projet

```
apartment-visit-app/
├── App.tsx                    # Point d'entrée + navigation
├── app.json                   # Config Expo
├── package.json
├── src/
│   ├── api/
│   │   ├── notion.ts          # Service Notion API
│   │   └── upload.ts          # Upload ImgBB
│   ├── components/
│   │   └── ApartmentCard.tsx  # Carte appartement
│   ├── screens/
│   │   ├── SetupScreen.tsx    # Configuration initiale
│   │   ├── HomeScreen.tsx     # Liste des appartements
│   │   ├── ApartmentDetailScreen.tsx
│   │   ├── VisitScreen.tsx    # Prise de photos
│   │   └── DossierScreen.tsx  # Dossier + contact agent
│   ├── types/
│   │   └── index.ts           # Types TypeScript + thème
│   └── utils/
│       └── storage.ts         # AsyncStorage helpers
```

## Build pour production

```bash
# Android APK
eas build --platform android --profile preview

# iOS (requires Apple Developer account)
eas build --platform ios
```

Installez EAS CLI : `npm install -g eas-cli` et configurez avec `eas login`.
