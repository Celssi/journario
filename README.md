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

### Web Push Task Notifications (Optional)

Task due notifications use the Web Push API. To enable:

1. **Generate VAPID keys** (one-time):

   ```bash
   npx web-push generate-vapid-keys
   ```

2. **Local development**: Add to `.env.local`:
   - `VAPID_PRIVATE_KEY` – private key from step 1
   - `CRON_SECRET` – random string to protect the cron endpoint
   - Use `NEXT_PUBLIC_FIREBASE_VAPID_KEY` or `NEXT_PUBLIC_VAPID_PUBLIC_KEY` for the public key (client)

3. **Production (GCP Secret Manager)**: Create secrets and wire them in Cloud Build:
   - `JOURNARIO_VAPID_PRIVATE_KEY` – private key from step 1
   - `JOURNARIO_CRON_SECRET` – random string

4. **Cloud Scheduler** (celssi project): Create the cron job to hit your Cloud Run URL:
   ```bash
   gcloud scheduler jobs create http send-task-notifications \
     --schedule="*/15 * * * *" \
     --uri="https://<YOUR_CLOUD_RUN_URL>/api/cron/send-task-notifications" \
     --http-method=POST \
     --headers="X-Cron-Secret=<CRON_SECRET>" \
     --location=europe-north1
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
