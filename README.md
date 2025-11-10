# AR-Quest: Web-Based Augmented Reality Quest Builder

AR-Quest is a full-stack web application that allows users to create and play simple, marker-based augmented reality quests directly in a mobile browser. This project is built as a Progressive Web App (PWA) for a native-like feel and home-screen installation.

## Features

- **Quest Creator:** An intuitive, form-based editor to build multi-step quests.
- **Dynamic Steps:** Add, edit, and delete quest steps, each with its own AR trigger and puzzle.
- **AR Player:** A mobile-first player that uses the device's camera to detect image targets.
- **Wordlock Puzzles:** Simple text-based puzzles that are triggered upon target detection.
- **Real-time Sync:** Multi-player sessions are synchronized in real-time using WebSockets. If one player solves a step, it unlocks for everyone in the session.
- **PWA Ready:** Installable on mobile devices for a fullscreen, immersive experience.

## Tech Stack

This project is a monorepo containing a separate client and server.

- **Frontend (Client):**

  - **Framework:** React with TypeScript (Vite)
  - **AR Engine:** MindAR.js
  - **Routing:** React Router
  - **API Communication:** Axios
  - **Real-time:** Socket.IO Client

- **Backend (Server):**
  - **Framework:** Node.js with Express and TypeScript
  - **Database:** MongoDB (with Mongoose)
  - **Real-time:** Socket.IO

## Getting Started

### Prerequisites

- Node.js (v18 or later recommended)
- npm
- A MongoDB Atlas account (or a local MongoDB instance)

### Installation & Setup

1.  **Clone the Repository:**

    ```bash
    git clone https://your-repository-url/ar-quest.git
    cd ar-quest
    ```

2.  **Install Dependencies:**
    This command will install dependencies for the root, client, and server workspaces.

    ```bash
    npm run install:all
    ```

3.  **Configure Environment Variables:**
    - Navigate to the `server/` directory.
    - Create a `.env` file by copying the example: `cp .env.example .env`
    - Edit the `.env` file and add your MongoDB connection string:
      ```
      MONGO_URI=your_mongodb_connection_string
      PORT=5001
      ```

### Running the Application

To run both the client and server concurrently in development mode, run the following command from the **root directory**:

```bash
npm run dev
```
