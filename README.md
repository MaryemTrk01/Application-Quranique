# Tarteel — Application coranique

Application mobile React Native avec une API Express pour lire le Coran et écouter les récitations. Le dépôt contient les ressources de l'application, les 604 pages et les 6 236 fichiers audio. Prévoir environ 2 Go de téléchargement pour Git et de l'espace supplémentaire pour les dépendances et la compilation Android.

## 1. Cloner le projet

```sh
git clone https://github.com/MaryemTrk01/Application-Quranique.git
cd Application-Quranique
```

Installer Git, Node.js (18 ou supérieur) et npm. Pour Android, installer le JDK 17 et Android Studio. Dans le SDK Manager, installer Android SDK Platform 35, Build-Tools 35.0.0, Platform-Tools et NDK 27.1.12297006. Configurer `ANDROID_HOME` avec le chemin du SDK et ajouter son dossier `platform-tools` au PATH.

## 2. Démarrer le backend

Depuis la racine, dans un premier terminal :

```sh
cd backend
npm ci
npm start
```

Ouvrir `http://localhost:3000/api/page/1` pour vérifier que l'API renvoie la première page, puis `http://localhost:3000/api/audio/1/1` pour tester l'audio. Les données sont déjà dans `backend/data`. L'API actuelle de lecture et d'écoute fonctionne sans fichier `.env` ni clé OpenAI.

## 3. Relier le frontend au backend

Modifier la valeur de `LOCAL_HOST` dans les trois fichiers suivants :

- [frontend/App.tsx](frontend/App.tsx)
- [frontend/hooks/useQuranData.ts](frontend/hooks/useQuranData.ts)
- [frontend/components/QuranPage.tsx](frontend/components/QuranPage.tsx)

| Appareil | Valeur de `LOCAL_HOST` |
| --- | --- |
| Émulateur Android Studio | `10.0.2.2` |
| Téléphone physique | Adresse IPv4 locale du PC, sur le même Wi-Fi |
| Simulateur iOS | `localhost` |

Sur Windows, utiliser `ipconfig` pour trouver l'IPv4 de la carte Wi-Fi. Si le téléphone ne reçoit pas les données, tester `http://ADRESSE_IP_DU_PC:3000/api/page/1` dans son navigateur et vérifier que le pare-feu autorise le port 3000 sur le réseau privé.

## 4. Lancer l'application sur Android

Depuis la racine, dans un deuxième terminal :

```sh
cd frontend
npm ci
```

À la première installation, si `frontend/android/app/debug.keystore` est absent, générer la clé de développement suivante depuis `frontend` :

```sh
keytool -genkeypair -keystore android/app/debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
```

Démarrer l'émulateur dans Android Studio, ou brancher un téléphone avec le débogage USB activé. Dans le deuxième terminal, lancer Metro :

```sh
npm start
```

Dans un troisième terminal, depuis la racine :

```sh
cd frontend
npm run android
```

Si un téléphone USB ne se connecte pas à Metro, lancer `adb reverse tcp:8081 tcp:8081`.

## Option iOS

Sur macOS avec Xcode, Ruby et Bundler, installer les dépendances depuis `frontend` avec `npm ci`, puis `bundle install`. Ensuite, lancer `bundle exec pod install` depuis `frontend/ios`. Revenir dans `frontend`, démarrer Metro avec `npm start` et exécuter `npm run ios` dans un autre terminal.
