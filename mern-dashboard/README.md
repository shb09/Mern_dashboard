# MERN Productivity Dashboard

A full-stack productivity app to manage projects and tasks, built with MongoDB, Express.js, React, and Node.js.

## Features

- JWT-based user registration and login
- Create, view, and delete projects
- Add tasks with todo / in-progress / completed status
- Live progress bar per project
- Protected routes on both frontend and backend

## Project Structure

```
mern-dashboard/
├── server/          # Express.js + MongoDB backend
└── client/          # React frontend
```

## Getting Started

### 1. Backend

```bash
cd server
npm install
cp .env.example .env     # fill in your MONGO_URI and JWT_SECRET
npm run dev
```

### 2. Frontend

```bash
cd client
npm install
npm start
```

Frontend runs on http://localhost:3000  
Backend runs on http://localhost:5000

## Tech Stack

- **Frontend:** React, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Auth:** JWT, bcryptjs
