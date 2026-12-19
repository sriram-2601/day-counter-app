# Day Counter App

A React daily streak / day-counter web application backed by Firebase Firestore, with automatic `localStorage` fallback when Firebase environment variables are not configured.

## Features
- Automatically increments the counter once per calendar day (`YYYY-MM-DD`)
- Uses Firebase Firestore (`dayCounter/counter`) when `REACT_APP_FIREBASE_*` keys are configured
- Falls back cleanly to browser `localStorage` when running locally without Firebase credentials
- Includes manual reset and date display

## Setup
```bash
npm install
cp .env.example .env.local
# Optional: fill in your Firebase project values in .env.local
npm test -- --watchAll=false
npm start
```
