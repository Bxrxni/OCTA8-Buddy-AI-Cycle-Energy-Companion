# Octa8 - Buddy | Women's Health Companion

**Octa8** is an intelligent, privacy-first women's health tracking application designed to help users understand their menstrual cycles, manage symptoms, and receive personalized wellness advice.

Built with a **Hybrid Architecture**, it combines a modern React frontend with a local Python backend and offline-capable AI (Ollama).

![Dashboard Preview](docs/dashboard_preview.png)
*(Note: Add a screenshot to `docs/` or update this link!)*

## 🚀 Features

*   **Cycle Tracking**: Predicts and tracks Menstrual, Follicular, Ovulation, and Luteal phases.
*   **AI Companion ("Buddy")**: Chat with a medically-informed AI assistant (powered by Mistral/Ollama) that remembers past conversations.
*   **Irregularity Detection**: Automatically alerts users to potential health concerns like Polymenorrhea or Oligomenorrhea.
*   **Daily Insights**: Calculates Stress and Workload scores based on mood and energy logs.
*   **Nutrition Guide**: Phase-specific recipes (including Indian diet options) and nutrient recommendations.
*   **Data Export**: Download your complete health log as a **PDF** or **DOCX** report for your doctor.
*   **Privacy First**: All data is stored locally (MySQL) or on your private server.

## 🛠️ Tech Stack

*   **Frontend**: React (Vite), TypeScript, Tailwind CSS, Lucide Icons.
*   **Backend**: Python (Flask), Flask-CORS.
*   **Database**: MySQL.
*   **AI Engine**: Ollama (Running local `mistral` model).
*   **Tools**: ReportLab (PDF), Python-Docx.


## 📁 Project Structure

```
OCTA8-Buddy/
├── frontend/          # React + TypeScript app
│   ├── src/
│   ├── public/
│   └── package.json
├── backend/           # Python Flask API
│   ├── app.py
│   ├── db.py
│   ├── ai_utils.py
│   └── requirements.txt
├── tests/
├── README.md
└── start_backend.bat
```

## 🏁 Quick Start

For a detailed step-by-step setup, see the guides in the repository.

### 1. Prerequisites
-   Node.js & npm
-   Python 3.10+
-   MySQL Server
-   Ollama

### 2. Setup
```bash
# Backend Setup
cd backend
pip install -r requirements.txt
# Update db.py with your MySQL password!
```

```bash
# Frontend Setup
cd frontend
npm install
```

### 3. Run
We provide a one-click script for Windows:
```bash
.\start_backend.bat
```
Then start the frontend:
```bash
cd frontend
npm run dev
```

## 📄 License
This project is for educational/hackathon use.

---
*Created by [Bxrxni](https://github.com/Bxrxni).*
