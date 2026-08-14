# MoodShelf

MoodShelf is a cinematic, mobile-first book discovery app that recommends books for the way you feel and learns your reading rhythm privately on the device.

## What it does

- Advances through a four-step mood quiz with a single tap per question.
- Ranks a curated 32-book catalog and explains each recommendation.
- Uses saved books and reader feedback to refine later matches.
- Suggests an automatic home shelf from recent choices and the current reading window.
- Learns preferred mood, experience, reading time, and activity confidence locally.
- Includes editable reader profiles, goals, avatars, shelves, ratings, and discovery history.
- Uses seven original, blurred library scenes with responsive Motion animations.
- Ships as a responsive web app plus Capacitor Android and iOS projects.

## Recommendation model

MoodShelf scores books using four signals:

| Signal | Weight |
| --- | ---: |
| Mood match | 4 |
| Desired experience | 4 |
| Reading level | 2 |
| Explicit fiction/non-fiction choice | 2 |

An explicit fiction or non-fiction choice filters the catalog. Books marked **Not for me** are excluded, saved books receive a small novelty penalty, and the final three results are diversified by primary genre.

Automatic recommendations use up to eight recent quiz paths plus local ratings, saves, and time of day. Before enough history exists, MoodShelf starts with a sensible morning, afternoon, evening, or night reading profile.

## Book catalog

The catalog is kept in `src/data/books.js`. Each book contains genre, type, reading level, length, mood tags, and experience tags, so new books immediately participate in the same ranking system. The current 32 titles intentionally span fiction, non-fiction, fantasy, mystery, science fiction, memoir, nature, creativity, psychology, and lighter comfort reads.

For a larger release, the next step is to import metadata from Google Books or Open Library into a small reviewed catalog rather than sending live API results straight to readers. Mood and experience tags remain editorial data because general book APIs do not provide those reliably.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite.

## Native apps

The generated projects live in `android/` and `ios/`.

```bash
npm run build
npm run cap:sync
npm run app:android
```

Android builds require Android Studio with a supported JDK. Open the iOS project with `npm run app:ios` on macOS with Xcode.

## Quality checks

```bash
npm test
npm run lint
npm run build
```

## Data and privacy

This version is intentionally self-contained. Profiles, shelves, ratings, history, and routine events stay in the current device's `localStorage`; they do not sync across devices. Local profile passwords are derived with PBKDF2 and a per-user salt before storage, and credentials are removed from the active session object.

For a production deployment, replace the local profile system with server-side authentication and persistent storage. The current implementation should be treated as a polished prototype rather than a secure multi-device account system.

## Technology

- React 19
- Vite 8
- Motion
- Capacitor for Android and iOS
- Lucide React
- Oxlint
- Node's built-in test runner

## Project status

The complete local discovery journey is working in web, Android, and iOS project shells. Strong next steps are a reviewed book-import pipeline, production authentication and sync, device testing, and store-ready icons/splash screens.
