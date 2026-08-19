# 🏫 School AI — Intelligent Multi-Role School Voice & AI Assistant

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Django-5.0+-092E20?style=for-the-badge&logo=django&logoColor=white" />
  <img src="https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-5+-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/PostgreSQL-15+-336791?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  <img src="https://img.shields.io/badge/Web_Speech_API-Live_Audio-FF6F00?style=for-the-badge&logo=google-chrome&logoColor=white" />
</p>

**School AI** is a state-of-the-art conversational AI platform tailored for educational institutions. It empowers **Students**, **Parents**, **Teachers**, and **School Principals** with real-time voice and text interactions, timetable navigation, strict role-based attendance management, multi-lingual translation, and live PostgreSQL database synchronization.

---

## 🌟 Key Features

### 🎙️ 1. Realistic Voice & Audio Interaction
- **Web Speech API Integration**: Real-time microphone listening with silence auto-detection and speech auto-submit.
- **Dynamic VU Waveform Visualizer**: Live audio wave animation and visual feedback when speaking.
- **Instant Speech Interruption**: User speech immediately stops TTS playback for natural back-and-forth conversations.
- **Text-to-Speech (TTS)**: Built-in natural multi-lingual vocal responses.

### 👥 2. Strict Multi-Role Security & Architecture

| Role | Login ID Format | Permissions & Scope |
| :--- | :--- | :--- |
| **🎓 Student** | `6-digit ID` (e.g. `101001`) | Views own attendance, class timetable, upcoming exams, notices. Blocked from other students' records. |
| **💙 Parent** | `6-digit ID + P` (e.g. `101001P`) | Views linked child's attendance, fee status, notices, exam dates. Blocked from other students. |
| **📋 Teacher** | `5-digit ID` (e.g. `50001`, `50002`) | Marks attendance for assigned classes, views teacher personal timetable across multiple grades. |
| **📊 Principal** | `4-digit ID` (e.g. `1001`) | School-wide attendance analytics, low attendance alerts, fee overviews, administrative notices. |

### 🐘 3. Live PostgreSQL Database Synchronization
- Immediate **upsert synchronization** (`Attendance` table) whenever attendance is marked via voice or chat.
- Persists: `student_id`, `student_login_id`, `student_name`, `class_id`, `date`, `status`, `marked_by`, `marked_by_name`, and timestamps.

### 📅 4. Realistic 8:00 AM – 1:00 PM Timetable System
- **10 Grade Levels (Classes 1 to 10)**.
- Single Subject Rule: Teachers teach **one single subject** across their assigned classes without timetable collision.
  - **Teacher Ananya Verma (`50001`)**: Mathematics in odd classes (**Classes 1, 3, 5, 7, 9**).
  - **Teacher Vijay Kumar (`50002`)**: Science in even classes (**Classes 2, 4, 6, 8, 10**).
- **Dedicated 30-min Lunch Break**: **10:45 AM – 11:15 AM** across all grade levels.

### 🌐 5. Multilingual Localization (i18n)
- Supports **English (EN)**, **Hindi (HI)**, and **Hinglish (HI-LATN)** with automated language detection and persona adaptations.

---

## 🏗️ Architecture & Project Structure

```text
school-ai/
├── backend/
│   ├── school_ai/
│   │   ├── api/
│   │   │   ├── models.py          # PostgreSQL Attendance model
│   │   │   ├── views.py           # REST APIs (/api/chat, /api/auth, /api/attendance)
│   │   │   └── migrations/        # Database migrations
│   │   ├── assistant.py           # NLP Intent Parser, Persona & Rules Engine
│   │   ├── mock_api.py            # Store interface & PostgreSQL Live Syncer
│   │   ├── personas.py            # Role persona styling (formal, encouraging, etc.)
│   │   ├── security.py            # RBAC access control & prompt injection defense
│   │   ├── session_store.py       # Session memory & message tracking
│   │   ├── i18n.py                # Multilingual translations
│   │   ├── settings.py            # Django & PostgreSQL config
│   │   └── urls.py                # URL Routing
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx                # Main workspace, chat stream & state
│   │   ├── LoginPage.jsx          # Multi-role secure login portal
│   │   ├── VoiceButton.jsx        # Real-time Web Speech listener
│   │   ├── Avatar.jsx             # 3D interactive AI Avatar
│   │   └── styles.css             # Glassmorphism & Aurora UI theme
│   ├── package.json
│   └── vite.config.js
├── data/
│   └── mock_data.json             # 10 classes database (users, attendance, timetables, fees, exams)
└── tests/
    ├── test_assistant.py          # Assistant intent, role, and timetable tests
    └── test_auth.py               # Authentication and RBAC security tests
```

---

## ⚡ Quick Start Guide

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** & `npm`
- **PostgreSQL 14+** (running on port `5432` with database `school_ai`)

---

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create and activate virtual environment
python -m venv .venv
# On Windows:
.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Apply PostgreSQL database migrations
python manage.py makemigrations
python manage.py migrate

# Start the Django development server
python manage.py runserver
```
Backend runs at: `http://localhost:8000/`

---

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Start Vite development server
npm run dev
```
Frontend runs at: `http://localhost:5173/`

---

## 🔐 Demo Accounts & Credentials

| Role | Name | Login ID | Password | Scope / Detail |
| :--- | :--- | :--- | :--- | :--- |
| **Principal** | Mr. Rao | `1001` | `admin123` | Headmaster • All Classes |
| **Teacher** | Ananya Verma | `50001` | `teacher123` | Math in Classes 1, 3, 5, 7, 9 |
| **Teacher** | Vijay Kumar | `50002` | `teacher123` | Science in Classes 2, 4, 6, 8, 10 |
| **Student** | Rahul Sharma | `101001` | `student123` | Class 1 Student |
| **Parent** | Neha Sharma | `101001P` | `parent123` | Parent of Rahul (Class 1) |
| **Student** | Arjun Patel | `102006` | `student123` | Class 2 Student |
| **Parent** | Ramesh Patel | `102006P` | `parent123` | Parent of Arjun (Class 2) |
| **Student** | Priya Singh | `103005` | `student123` | Class 3 Student |
| **Parent** | Sunita Singh | `103005P` | `parent123` | Parent of Priya (Class 3) |
| **Student** | Rohan Gupta | `104010` | `student123` | Class 4 Student |
| **Parent** | Pooja Gupta | `104010P` | `parent123` | Parent of Rohan (Class 4) |
| **Student** | Kabir Mehta | `106014` | `student123` | Class 6 Student |
| **Parent** | Meera Mehta | `106014P` | `parent123` | Parent of Kabir (Class 6) |

---

## 💬 Sample Queries (Spoken or Typed)

### 👨‍🏫 Teacher
- *"Today's timetable"* ➔ Displays personal consolidated schedule across assigned classes.
- *"Mark Arjun present today"* / *"Mark 102006 absent today"* ➔ Marks attendance & syncs to PostgreSQL.
- *"School notices"* ➔ Lists circulars and event announcements.

### 🎓 Student
- *"What is my attendance?"* ➔ Displays attendance percentage and 20-day log.
- *"What is my timetable today?"* ➔ Returns class schedule including the 10:45 – 11:15 AM lunch break.
- *"When is my next exam?"* ➔ Shows unit test schedule for their class.

### 💙 Parent
- *"What is my child's attendance?"* ➔ Fetches linked student's attendance only.
- *"What is my fee status?"* ➔ Shows Q2 fee status, amount, and due date.
- *"I want to talk to my child's teacher"* ➔ Initiates escalation request to the teacher.

### 📊 Principal
- *"What is the overall school attendance?"* ➔ Analytics summary and low attendance warnings.
- *"Show me fee overview"* ➔ Summary of paid and pending fee collections.

---

## 🧪 Running Automated Tests

Run the full test suite (24 unit & RBAC security tests):

```bash
# From the root directory:
$env:PYTHONPATH="backend"; python -m unittest discover tests

# Or inside backend/:
python manage.py test
```

---

## 🔒 Security & Privacy Features
1. **RBAC Validation**: Validated both at the API endpoint and assistant NLP reasoning layer.
2. **Cross-Entity Isolation**: Parents and students cannot query unauthorized students' records.
3. **Prompt Injection Defense**: Sanitizes prompt tokens, blocks system override exploits, and logs security incidents.

---

## 📄 License
MIT License. Built for modern digital schools.
