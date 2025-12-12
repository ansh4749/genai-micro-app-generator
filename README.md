# GenAI Micro-App Generator

A modern AI-powered micro-application generator with a beautiful UI and GSAP animations.

## Quick Start

### 1. Start the Backend Server

```bash
cd backend
npm install
# Create a .env file with your OpenRouter API key:
# OPENROUTER_API_KEY=your_key_here
npm start
```

The backend will run on `http://localhost:5000`

### 2. Start the Frontend

In a new terminal:

```bash
npm install
npm run dev
```

The frontend will run on `http://localhost:3000`

## Setup

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file:
   ```bash
   echo "OPENROUTER_API_KEY=your_openrouter_api_key_here" > .env
   ```

4. Start the server:
   ```bash
   npm start
   ```

### Frontend Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

## Features

- 🎨 Modern, clean UI with dark theme
- ✨ Smooth GSAP animations
- 🤖 AI-powered micro-app generation
- 📊 Multiple view types (dashboard, comparison, list, summary, form)
- 🔄 Real-time system observability logs
- ⚡ One-click workflow execution

## Troubleshooting

### Backend Connection Error

If you see "Backend server is not running":
1. Make sure the backend is running on port 5000
2. Check that `OPENROUTER_API_KEY` is set in `backend/.env`
3. Verify the backend started successfully (check terminal output)

### API Key Issues

- Get your OpenRouter API key from: https://openrouter.ai/
- Make sure the `.env` file is in the `backend/` directory
- Restart the backend server after adding the API key

## Tech Stack

- **Frontend**: React, TypeScript, Vite, GSAP, Tailwind CSS
- **Backend**: Node.js, Express, OpenAI SDK (via OpenRouter)
- **AI**: DeepSeek Chat (via OpenRouter)
