# OCTA8 - Buddy | Women's Health Companion

This repository contains both the frontend and backend for the OCTA8 health tracking application.

## 📁 Repository Structure

```
OCTA8-Buddy-AI-Cycle-Energy-Companion/
│
├── frontend/              # React + TypeScript Application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── features/      # Feature modules (Mood, Cycle, etc.)
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/               # Python Flask API
│   ├── app.py            # Main Flask application
│   ├── db.py             # Database operations
│   ├── ai_utils.py       # AI prompt construction
│   ├── export_utils.py   # PDF/DOCX generation
│   ├── schema.sql        # Database schema
│   └── requirements.txt
│
├── tests/                 # Test files
├── README.md
└── start_backend.bat     # Windows startup script
```

## 🚀 Quick Start

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Backend Setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```

For detailed instructions, see the guides in this repository.

---
*Project by [Bxrxni](https://github.com/Bxrxni)*
