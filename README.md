# CareCircle Server - Backend API

CareCircle Server is the backend application of the CareCircle Social Development Events Platform. It provides authentication, event management, and participant management through REST APIs.

## Project Repository

Server Repository: https://github.com/AtaulHoqueShahi/CareCircle-Server

Client Repository: https://github.com/AtaulHoqueShahi/CareCircle

## Key Features

- RESTful API built with Express.js.
- MongoDB database integration.
- User authentication using Better Auth.
- Email and password authentication.
- Google OAuth authentication.
- JWT-based API authentication and verification.
- Create and publish community events.
- Retrieve upcoming events.
- Retrieve individual event details.
- Manage events created by authenticated users.
- Update and delete events with ownership verification.
- Join and leave community events.
- Retrieve events joined by the authenticated user.

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Better Auth
- JSON Web Token (JWT)
- JOSE
- JavaScript

## Getting Started

Follow these steps to run the server locally.

### 1. Clone the Repository

```bash
git clone https://github.com/AtaulHoqueShahi/CareCircle-Server.git
```

### 2. Navigate to the Project Directory

```bash
cd CareCircle-Server
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the server root directory.

Configure the required environment variables according to your local MongoDB, Better Auth, Google OAuth, and client configuration.

Never commit your `.env` file or expose secret keys and credentials.

### 5. Run the Development Server

Use the development command configured in `package.json`.

The server runs on:

```text
http://localhost:5000
```

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | Get upcoming events |
| GET | `/api/events/:id` | Get event details |
| POST | `/api/events` | Create an event |
| GET | `/api/events/mine` | Get my events |
| PATCH | `/api/events/:id` | Update an event |
| DELETE | `/api/events/:id` | Delete an event |
| POST | `/api/events/:id/join` | Join an event |
| DELETE | `/api/events/:id/leave` | Leave an event |
| GET | `/api/events/joined/me` | Get joined events |

Protected endpoints require valid authentication