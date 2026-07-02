# ⚡ FlashMind — Flashcard Quiz App

A feature-rich mobile flashcard quiz app built with **React Native** and **Expo** as part of the CodeAlpha internship program. FlashMind helps you create, organize, and study flashcards with a smooth, modern UI supporting dark mode, score tracking, voice reading, and timed quizzes.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🌙 Dark Mode | Toggle between light and dark themes |
| 📂 Categories | Organize cards into color-coded categories (General, Science, History, Math + custom) |
| 📊 Score Tracking | Track correct/incorrect answers per card with accuracy percentage and grade |
| 🃏 Flip Animation | 3D card flip animation when revealing answers |
| 🗄️ SQLite Database | All flashcards and scores persisted locally using `expo-sqlite` |
| ☁️ Firebase Sync | Push your flashcards to Firestore for cloud backup |
| 🔊 Voice Reading | Text-to-speech reads questions and answers aloud via `expo-speech` |
| ⏱ Timer Quiz Mode | 15-second countdown per card with shake animation on timeout |

---

## 📱 Screenshots

> Run the app and scan the QR code with Expo Go to see it live on your device.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [Expo Go](https://expo.dev/go) app installed on your Android/iOS phone
- PC and phone connected to the **same Wi-Fi network**

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/ben-can-code/CodeAlpha_FlashcardQuizApp.git
   cd CodeAlpha_FlashcardQuizApp
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npx expo start --lan
   ```

4. Open **Expo Go** on your phone, tap **Scan QR code**, and scan the QR code shown in the terminal.

---

## 🧪 How to Test

### On Physical Android/iOS Device
1. Install **Expo Go** from the [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent) or [App Store](https://apps.apple.com/app/expo-go/id982107779)
2. Make sure your phone and PC are on the **same Wi-Fi**
3. Run `npx expo start --lan` and scan the QR code

### On Web Browser
```bash
npx expo start --lan
```
Then open [http://localhost:8081](http://localhost:8081) in your browser.

### Testing Features
- **Add a flashcard** — tap `+ Add` on the Home screen, enter a question and answer, pick a category, tap Save
- **Study mode** — tap 🃏 Quiz, flip cards, mark correct/wrong with ✓/✗ buttons
- **Timer quiz** — tap ⏱ Timer, start the quiz, answer before the 15-second countdown runs out
- **Dark mode** — tap 🌙 in the top-right corner of the Home screen
- **Categories** — tap `+ New` next to Categories to create custom color-coded categories
- **Stats** — tap 📊 Stats to see accuracy percentage, grade, and per-category breakdown
- **Voice** — in Quiz mode tap 🔊 to hear the question or answer read aloud

---

## ☁️ Firebase Setup (Optional)

To enable cloud sync:

1. Go to [Firebase Console](https://console.firebase.google.com) and create a new project
2. Add a **Web app** to the project
3. Copy your config values into `firebaseConfig.js`:
   ```js
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID",
   };
   ```
4. In Firebase Console, enable **Firestore Database** in test mode
5. Tap ☁️ in the app header to sync your cards

---

## 🗂 Project Structure

```
FlashMind/
├── App.js               # Root component, navigation, theme state
├── theme.js             # Light and dark theme color definitions
├── database.js          # SQLite database setup and queries
├── firebaseConfig.js    # Firebase project configuration
├── firebaseSync.js      # Push/pull flashcards to/from Firestore
├── babel.config.js      # Babel config with Reanimated plugin
├── app.json             # Expo app configuration
├── screens/
│   ├── HomeScreen.js    # Flashcard list, categories, add/delete cards
│   ├── QuizScreen.js    # Flip card study mode with score tracking
│   ├── TimerQuizScreen.js # Timed quiz with countdown and shake animation
│   └── StatsScreen.js   # Accuracy stats, grades, category breakdown
└── package.json
```

---

## 🛠 Tech Stack

- **React Native** — cross-platform mobile framework
- **Expo SDK 54** — managed workflow, device APIs
- **expo-sqlite** — local SQLite database
- **expo-speech** — text-to-speech voice reading
- **Firebase Firestore** — cloud sync
- **React Native Reanimated** — smooth animations
- **AsyncStorage** — lightweight key-value storage

---

## 👨‍💻 Author

Built by **ben-can-code** as part of the [CodeAlpha](https://www.codealpha.tech/) Mobile App Development Internship.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
