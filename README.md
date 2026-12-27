# presdemoi

Projet composé de deux applications :

| Dossier | Technologie | Rôle |
| --- | --- | --- |
| `frontend/` | React 19 + TypeScript + Vite | Application web |
| `mobile/` | Flutter (Dart) | Application mobile (Android, iOS, Web) |

## Frontend (React)

```bash
cd frontend
npm install        # déjà fait
npm run dev        # serveur de développement (http://localhost:5173)
npm run build      # build de production dans dist/
npm run preview    # prévisualiser le build
npm run lint       # oxlint
```

## Mobile (Flutter)

Le projet Flutter s'appelle `presdemoi` (org `com.presdemoi`).

```bash
cd mobile
flutter pub get        # déjà fait
flutter run            # lancer sur un appareil/émulateur connecté
flutter run -d chrome  # lancer dans le navigateur
flutter analyze        # analyse statique
flutter test           # tests
flutter build apk      # build Android
```

## Prérequis

- Node.js (testé avec v26) et npm
- Flutter SDK (testé avec 3.47.2 / Dart 3.13.2)
