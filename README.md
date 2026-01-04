# Built with love with the help of CipherSchools

# TaskFlow 📝

TaskFlow is a sleek and modern task management application built to demonstrate the power of combining Next.js with Firebase for a full-stack, serverless experience. It provides a clean, intuitive interface for users to manage their daily tasks, set priorities, and track their progress.

![TaskFlow Screenshot](https://storage.googleapis.com/static.studio.uxdy.de/taskflow-screenshot.png)

## ✨ Core Features

- **User Authentication**: Secure sign-up and login functionality using Firebase Authentication.
- **Task Creation**: Quickly add new tasks with descriptions, priority levels, and due dates.
- **Task Organization**: View tasks in two distinct lists: "To-Do" and "Completed".
- **Prioritization**: Assign priorities (High, Medium, Low) to tasks to focus on what matters most.
- **Real-time Updates**: Tasks are synchronized in real-time across all sessions thanks to Firestore's real-time database.
- **Responsive Design**: A fully responsive interface that works seamlessly on desktop and mobile devices.

## 🚀 Tech Stack

TaskFlow is built with a modern, production-ready tech stack:

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Database**: [Cloud Firestore](https://firebase.google.com/docs/firestore) for real-time data storage.
- **Authentication**: [Firebase Authentication](https://firebase.google.com/docs/auth)
- **Deployment**: [Firebase App Hosting](https://firebase.google.com/docs/app-hosting)
- **AI/Agentic Features**: [Genkit](https://firebase.google.com/docs/genkit) (for potential future AI integrations)

## 🔧 Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

- Node.js (v18 or later)
- npm or yarn

### Installation & Setup

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-username/taskflow.git
    cd taskflow
    ```

2.  **Install NPM packages:**
    ```sh
    npm install
    ```

3.  **Run the development server:**
    ```sh
    npm run dev
    ```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result. You can start by signing up for a new account!

## 🔥 Firebase Integration

This project is tightly integrated with Firebase services.

- **Configuration**: The Firebase project configuration is located in `src/firebase/config.ts`. This is automatically populated by Firebase App Hosting.
- **Security Rules**: Firestore security rules are defined in `firestore.rules`. These rules ensure that users can only access and modify their own tasks, providing a secure, multi-tenant data structure.
- **Data Hooks**: The app uses custom React hooks like `useCollection` (`src/firebase/firestore/use-collection.tsx`) to subscribe to Firestore data in real-time, providing a reactive and seamless user experience.

---

Happy tasking! ✨
