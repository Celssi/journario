# Journario - An Amazing Journal & Task App

Journario is a personal journal and task application with an amazing, warm feel. It helps you keep track of your thoughts, moods, and tasks in one beautiful interface.

## Features

- Write daily journal entries
- Manage task items (one-time and recurring)
- Tag journal and task items for easy organization
- Track your mood with journal entries
- Dark and light theme
- Multiple language support

## Technologies Used

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Firebase Authentication
- Firestore Database
- Google Analytics

## Getting Started

1. **Clone the repository**

```bash
git clone https://github.com/yourusername/journario.git
cd journario
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up Firebase**

- Create a Firebase project at [firebase.google.com](https://firebase.google.com)
- Enable Authentication, Firestore, and Analytics
- Copy the Firebase configuration
- Create a `.env.local` file based on the `.env.example` template and add your Firebase credentials

4. **Run the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

### Web Push task reminders (optional)

Devices that turn on notifications on the profile page get a push reminder 30 minutes before a task's due time, or at 08:00 (user's time zone) on the due date when the task has no time. Cloud Scheduler calls `POST /api/cron/send-task-reminders` every 30 minutes; Cloud Run can scale to zero in between.

Environment (`.env.local`, or Secret Manager in production):

- `NEXT_PUBLIC_FIREBASE_VAPID_KEY` / `VAPID_PRIVATE_KEY` – from `npx web-push generate-vapid-keys` (secrets `JOURNARIO_FIREBASE_VAPID_KEY`, `JOURNARIO_VAPID_PRIVATE_KEY`)
- `CRON_SECRET` – long random string the scheduler sends as a bearer token (`JOURNARIO_CRON_SECRET`)
- `NEXT_PUBLIC_BASE_URL` – also used as the VAPID subject

Create the scheduler job once (Cloud Scheduler is not available in europe-north1, so use a nearby region):

```bash
gcloud scheduler jobs create http journario-task-reminders \
  --project=celssi --location=europe-west1 \
  --schedule="0,30 * * * *" --time-zone="Etc/UTC" \
  --uri="https://<BASE_URL>/api/cron/send-task-reminders" \
  --http-method=POST \
  --headers="Authorization=Bearer <CRON_SECRET>" \
  --attempt-deadline=120s
```

Test a run locally:

```bash
curl -X POST -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/send-task-reminders
```

## Project Structure

- `src/app` - Next.js app router pages
- `src/components` - UI components and reusable features
- `src/context` - React context providers (theme, auth, etc.)
- `src/lib` - Utility functions and Firebase configuration
- `src/types` - TypeScript type definitions

## UI Components

Journario includes a set of custom UI components with a cohesive design:

- Buttons (primary, secondary, outline, text)
- Input fields and Textareas
- Cards with flexible layouts
- Custom Calendar
- Tags with various color options
- Toggle switches
- Headings and typography

## License

MIT
