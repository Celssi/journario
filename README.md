# Journario - A Cozy Journal & Todo App

Journario is a personal journal and todo application with a warm, cozy feel. It helps you keep track of your thoughts, moods, and tasks in one beautiful interface.

## Features

- Write daily journal entries
- Manage todo items (one-time and recurring)
- Tag journal and todo items for easy organization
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
