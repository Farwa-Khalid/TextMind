
# 🧠 TextMind - AI Behavioral Analysis Platform

A full-stack web application that analyzes personality traits (Emotion, Sentiment, Toxicity, Neuroticism) using Natural Language Processing (NLP) and Machine Learning.

---

## 📖 About

TextMind is a web-based system that analyzes personality traits from text-based data. Using Natural Language Processing (NLP) and Machine Learning, the platform provides scores for:

- **Emotion Analysis** - Detect emotional patterns in text
- **Sentiment Analysis** - Measure positive/negative tone
- **Toxicity Detection** - Identify harmful or offensive language
- **Neuroticism Prediction** - Analyze personality traits (Big Five model)

Users can upload CSV files, paste text manually, or interact with an AI chatbot for conversational analysis.

---

## 🎯 Features

| Feature | Description |
|---------|-------------|
| 🔐 **User Authentication** | JWT-based login/signup with protected routes |
| 👑 **Admin Panel** | Full CRUD operations for users and predictions |
| 📊 **4 Analysis Modules** | Emotion, Sentiment, Toxicity, Neuroticism |
| 📤 **Multiple Input Methods** | CSV upload, manual text, chatbot conversation |
| 📜 **History Tracking** | View past predictions and results |
| 📈 **Visual Insights** | Interactive score gauges and visualizations |
| 💬 **AI Chatbot** | Conversational data collection  |
| 📱 **Responsive Design** | Works on desktop and mobile devices |

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|------------|---------|
| **Frontend** | React | 19.2.7 |
| **Frontend** | Tailwind CSS | 4.3.1 |
| **Frontend** | React Router DOM | 7.18.0 |
| **Backend** | FastAPI | 0.115.0 |
| **Backend** | SQLAlchemy | 2.0.30 |
| **Database** | SQLite | - |
| **Authentication** | JWT + bcrypt | - |
| **Language** | Python (Backend) | 3.11+ |
| **Language** | JavaScript (Frontend) | ES6+ |

---

## 📁 Project Structure

```
AI_Behavioural_Analysis_Platform/
├── backend/
│   ├── main.py              # FastAPI entry point
│   ├── auth.py              # JWT authentication
│   ├── models.py            # SQLAlchemy models (User, Admin, Prediction)
│   ├── schemas.py           # Pydantic schemas
│   ├── database.py          # Database connection
│   ├── requirements.txt     # Python dependencies
│   └── neuropredict.db       # SQLite database (auto-created)
├── frontend/
│   ├── src/
│   │   ├── pages/           # All React pages
│   │   ├── components/      # Reusable components (Navbar, Footer)
│   │   ├── context/         # AuthContext for authentication
│   │   ├── services/        # API services (axios)
│   │   └── assets/          # Images and SVGs
│   ├── package.json         # Node dependencies
│   ├── tailwind.config.js   # Tailwind CSS configuration
│   └── vite.config.js       # Vite configuration
└── README.md                # This file
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm (v9 or higher)
- Python (v3.11 or higher)
- pip (latest)

### Backend Setup

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```



2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Start the FastAPI server:
   ```bash
   python -m uvicorn main:app --reload --port 8000
   ```

4. Open API documentation:
   - Swagger UI: http://127.0.0.1:8000/docs
   - Health Check: http://127.0.0.1:8000/api/health

### Frontend Setup

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file:
   ```bash
   echo "VITE_API_URL=http://127.0.0.1:8000/api" > .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open the application:
   ```
   http://localhost:5173
   ```

---

## 👑 Admin Credentials

A default admin account is automatically created when you run the backend for the first time.

| Field | Value |
|-------|-------|
| **Email** | `admin@neuropredict.com` |
| **Password** | `admin123` |

**Admin Panel URL:** `http://localhost:5173/admin/login`

---

## 👥 Team

| Name             | Role                              | Responsibilities                                                                                                                                                                                                                                                        |
| ---------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Farwa Khalid** | **Team Lead / ML & NLP Engineer** | Machine learning and NLP development, data preprocessing, feature extraction, model training and evaluation, neuroticism prediction, emotion/sentiment/toxicity analysis, and chatbot intelligence.                                                                     |
| **Fajar Awan**   | **Backend Developer**             | Backend architecture and development, FastAPI implementation, REST API development, JWT authentication, Google OAuth, password reset functionality, SQLite database integration, and integration of backend services with the ML modules.                               |
| **Zainab Saeed** | **Frontend Developer**            | Frontend architecture and UI/UX implementation, React development, responsive page design, navigation and reusable components, authentication interfaces, analysis pages, dashboards, insights visualization, and integration of frontend components with backend APIs. |

---

## 📄 License

This project is developed as part of the Bachelor of Science in Computer Science program at COMSATS University Islamabad, Abbottabad Campus.

---



## 🙏 Acknowledgments

- **Supervisor:** Ehzaz Mustafa
- **COMSATS University Islamabad, Abbottabad Campus**
- All team members for their dedication and hard work

---
