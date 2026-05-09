# NeroDisc — Music Library Manager

A React web application for managing a personal music library. Built for CS4S763 Mobile Application Development (Coursework 2).

## Preview

![NeroDisc Login Screen — mobile view showing the sign-in form with NeroDisc branding](docs/screenshots/login-page.jpeg)

## Features

- **Authentication** — Register and sign in with JWT-secured accounts
- **Artists** — Full CRUD with search and sort
- **Albums** — Full CRUD linked to artists, with search and sort
- **Tracks** — Full CRUD with album and genre associations, formatted duration display
- **Responsive layout** — Works on desktop and mobile
- **Toast notifications** — Instant feedback on every create, update, and delete

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite |
| Styling | Tailwind CSS |
| Routing | React Router v6 |
| HTTP | Fetch API (native) |
| Auth | JWT stored in localStorage |
| Backend | Music Library API (ASP.NET Core 9) |

## Setup

1. Clone this repository
2. Start the [Music Library API](https://github.com/newezzyss-stack/music-library) locally on port `5000`
3. Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

4. Open `http://localhost:5173` in your browser

## Project Structure

```
src/
  api/         Shared fetch client (attaches JWT header)
  components/  Navbar, ProtectedRoute, Spinner
  context/     AuthContext (JWT state), ToastContext (notifications)
  pages/       Login, Register, Artists, Albums, Tracks
```

## API

Communicates with the Music Library REST API. All list endpoints support `?search=`, `?sortBy=`, and `?order=asc|desc`. Write operations require a valid JWT Bearer token.
