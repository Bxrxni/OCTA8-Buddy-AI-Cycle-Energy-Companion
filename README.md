# OCTA8 - Buddy | Women's Health Companion 🌸

An intelligent, safe, and supportive companion for women's health, focusing on emotional well-being, cycle tracking, and community support.

## 🌟 Overview

OCTA8 Buddy is a comprehensive health tracking application that goes beyond simple data logging. It provides a safe, anonymous space for women to share their experiences, get emotional support during their first period, and track their physical and mental well-being. The platform is built with a "Privacy-First" and "Safety-First" approach, utilizing advanced AI moderation to ensure a supportive environment.

## ✨ Key Features

### 🛡️ [AI Guardian](./AI_GUARDIAN_DOCUMENTATION.md)
A robust content moderation system designed to maintain a safe, respectful, and non-judgmental space.
- **Privacy Protection:** Automatically blocks personal information (emails, phone numbers, etc.) to maintain anonymity.
- **Harm Prevention:** Filters hate speech, harassment, and self-harm instructions.
- **Emotional Intelligence:** Distinguishes between harmful content and legitimate emotional expression, allowing users to share feelings of sadness or distress safely.
- **Real-time Checks:** Moderates content instantly before it reaches the community.

### 💜 [Community Wall](./COMMUNITY_WALL_DOCUMENTATION.md)
An anonymous, safe space for users to share experiences and support each other.
- **Anonymous Posting:** Users are assigned random, gentle identifiers (e.g., "Anonymous Butterfly") to protect their identity.
- **Positive-Only Reactions:** Supports interactions through Hearts ❤️, Hugs 🤗, and Strength 💪 reactions to foster a kindness-only environment.
- **Moderated Feed:** All posts are screened by the AI Guardian.
- **Safe Environment:** No negative feedback mechanisms or direct messaging to prevent bullying.

### 💗 [First Period Support](./FIRST_PERIOD_SUPPORT_IMPLEMENTATION.md)
A "Big Sister" guide providing emotional reassurance for those experiencing their first period.
- **Emotional Support:** Offers warm, sisterly advice based on the user's current feeling (Scared, Confused, Embarrassed, etc.).
- **Gentle Explanations:** Explains biological changes in simple, non-medical language.
- **Comfort Tips:** Suggests practical comfort actions like rest, warmth, and light food.
- **Reassurance:** Normalizes the experience to reduce anxiety and fear.

### 📊 Health & Mood Tracking
- **Cycle Tracking:** Monitor menstrual cycles and symptoms.
- **Mood Logging:** Track emotional states and stress levels over time.
- **Insights:** Gain understanding of health patterns (implied feature).

## 🛠️ Tech Stack

### Frontend
- **Framework:** [React](https://react.dev/) with [TypeScript](https://www.typescriptlang.org/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Routing:** [React Router](https://reactrouter.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Charts:** [Recharts](https://recharts.org/)

### Backend
- **Server:** [Python Flask](https://flask.palletsprojects.com/)
- **Database:** [Supabase](https://supabase.com/) (PostgreSQL)
- **AI:** [Google Generative AI (Gemini)](https://ai.google.dev/)
- **Utilities:** `reportlab` & `python-docx` for document generation.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- Python (v3.8+ recommended)
- Supabase account and project URL/Key

### Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd OCTA8-Buddy-AI-Cycle-Energy-Companion
    ```

2.  **Frontend Setup:**
    ```bash
    cd frontend
    npm install
    # Create .env file if needed (see source)
    npm run dev
    ```
    The frontend will typically run on `http://localhost:5173`.

3.  **Backend Setup:**
    ```bash
    cd backend
    # Create a virtual environment (optional but recommended)
    python -m venv venv
    # Activate: venv\Scripts\activate (Windows) or source venv/bin/activate (Mac/Linux)

    pip install -r requirements.txt

    # Set up environment variables
    # Create a .env file in /backend with:
    # SUPABASE_URL=your_url
    # SUPABASE_KEY=your_key
    # GEMINI_API_KEY=your_key

    python app.py
    ```
    The backend runs on `http://localhost:5000`.

## 📁 Repository Structure

```
OCTA8-Buddy-AI-Cycle-Energy-Companion/
│
├── frontend/              # React + TypeScript Application
│   ├── src/
│   │   ├── features/      # Feature modules (Community, First Period, etc.)
│   │   ├── components/    # Reusable UI components
│   │   └── ...
│
├── backend/               # Python Flask API
│   ├── app.py             # Main application entry point
│   ├── content_moderator.py # AI Guardian logic
│   ├── db.py              # Database interactions
│   └── ...
│
└── ...
```

## 📚 Documentation

For detailed implementation details, please refer to:
- [AI Guardian Documentation](./AI_GUARDIAN_DOCUMENTATION.md)
- [Community Wall Documentation](./COMMUNITY_WALL_DOCUMENTATION.md)
- [First Period Support Documentation](./FIRST_PERIOD_SUPPORT_IMPLEMENTATION.md)

---
*Project by [Bxrxni](https://github.com/Bxrxni)*
