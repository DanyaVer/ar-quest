# AR-Quest

**A mobile-first augmented-reality quest builder with real-time multiplayer.**

AR-Quest is an independent full-stack project for creating and playing image-triggered quests in a mobile browser. Players find AR targets, solve puzzles, and progress through shared sessions; completing a step can unlock it for everyone in the session.

## What it does

- **Quest creation:** Build multi-step quests with image targets and puzzles.
- **Browser-based AR:** Detect image targets using the device camera and MindAR.
- **Multiplayer synchronization:** Share quest progress between players via Socket.IO.
- **Installable experience:** Use the client as a progressive web app (PWA).

## Engineering highlights

The project combines image tracking in the browser with a separate API and real-time event layer. The client and server are organized as a monorepo, with MongoDB for application data and Socket.IO for session updates.

**Built independently.**

## Stack

| Client | Server |
| --- | --- |
| React, TypeScript, Vite | Node.js, Express, TypeScript |
| MindAR, React Router | MongoDB, Mongoose |
| Socket.IO client | Socket.IO |

## Run locally

**Prerequisites:** Node.js (use a version compatible with Vite 7, such as Node.js 22 or newer), npm, and access to a MongoDB database.

```bash
git clone https://github.com/DanyaVer/ar-quest.git
cd ar-quest
npm run install:all
cp server/.env.example server/.env
```

Edit `server/.env` to set your MongoDB connection. The provided example also includes Cloudinary configuration fields, which may be required for media-upload features. Do not commit credentials.

Start the client and server together:

```bash
npm run dev
```

The Vite development server normally runs at `http://localhost:5173`, with `/api` proxied to `http://localhost:5001`. Camera-based AR typically requires a compatible browser and camera permission; HTTPS may be required when testing outside localhost.

> These instructions follow the repository's existing scripts and configuration. The project has not been independently validated on a clean machine.

## Source

[GitHub repository](https://github.com/DanyaVer/ar-quest)
