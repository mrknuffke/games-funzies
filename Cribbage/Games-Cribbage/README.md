# Games-Cribbage 🃏

An interactive Cribbage Learner and Game application designed to teach you how to play Cribbage, count points, and perfect your hand discards. Powered by a built-in React interface and integrated with **Google Gemini AI** to act as a smart real-time coach.

> [!NOTE]
> **DISCLAIMER:** This project is a lightweight, casual game development experiment built purely for entertainment and programming exploration. It is not a commercial product.

---

## Technical Stack

- **Framework:** [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite](https://vite.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **State Management:** [Zustand](https://github.com/pmndrs/zustand)
- **Coaching AI Model:** [Google Gemini AI (`@google/genai`)](https://ai.google.dev/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)

---

## Features

- **Coaching Engine:** Integrated Gemini AI agent that analyzes your cards, recommends optimal discards into the Crib, and explains scoring possibilities in real-time.
- **Card Interactive UI:** Interactive crib board, smooth card dealing animations, drag-and-drop support, and detailed scores counting.
- **Rules Trainer:** Learn card combos (pairs, runs, fifteens, knobs) step-by-step with guided scoring assistance.

---

## Local Setup & Development

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### Installation

1. Navigate to the project directory:
   ```bash
   cd Cribbage/Games-Cribbage
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables. Copy the `.env.example` file to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
4. Open `.env.local` in a text editor and add your Google Gemini API Key:
   ```env
   VITE_GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```
   *Note: If you do not have an API key, you can get one for free at the [Google AI Studio](https://aistudio.google.com/).*

5. Run the Vite development server locally:
   ```bash
   npm run dev
   ```
6. Open the displayed URL (typically `http://localhost:3000`) in your browser to start playing!

### Build for Production
To bundle the project for public deployment:
```bash
npm run build
```
The optimized bundle will be compiled inside the `dist/` directory, ready to be served by any static host.
