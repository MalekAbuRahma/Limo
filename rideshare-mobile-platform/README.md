# Rideshare Mobile Platform

Starter project for a ride-hailing system that works on iPhone and Android, with flows for:

- Passenger (user) who requests a ride
- Driver who accepts and completes rides

## Project structure

```text
rideshare-mobile-platform/
  apps/
    mobile/      # Expo React Native app (iOS + Android)
  services/
    api/         # Node.js + TypeScript backend API
```

## Features in this starter

- One mobile app with role switch: `Passenger` or `Driver`
- Passenger can create a ride request
- Driver can see pending rides and accept one
- Driver can mark ride as completed
- API implemented with in-memory storage for fast prototyping

## Tech stack

- Mobile: Expo + React Native + TypeScript
- Backend: Node.js + Express + TypeScript

## Run backend

```bash
cd services/api
npm install
npm run dev
```

Backend will run by default on `http://localhost:4000`.

## Run mobile app

```bash
cd apps/mobile
npm install
npm run start
```

Then open Expo on iOS simulator, Android emulator, or real device.

## Notes

- This is a foundation project meant for fast iteration.
- Replace the in-memory store with a real database before production.
- Add authentication, maps, payments, and notifications as next steps.
