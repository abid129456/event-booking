# Event Booking API

A Node.js, Express, and MongoDB REST API for creating events and booking seats.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `MONGODB_URI` if needed.
3. Start the API: `npm start`

## Endpoints

- `POST /api/events` — create an event (`title`, `date`, `totalSeats`)
- `GET /api/events` — list events by date
- `POST /api/events/:id/book` — book one seat (`name`, `email`)

The API listens on port `5000` by default.
