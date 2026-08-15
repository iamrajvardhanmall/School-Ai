# School AI

School AI is a school assistant designed for students, parents, teachers, and principals. It supports chat-based interaction, attendance access, multilingual responses, secure role-based actions, voice interaction, and teacher/management escalation.

## Tech Stack
- Python + Django backend
- React + Tailwind CSS frontend
- PostgreSQL for school data
- MongoDB for chat logs
- Rule-based NLP + simple ML
- Speech-to-text and text-to-speech via browser APIs

## Scope
- Student attendance lookup
- Parent child attendance lookup
- Teacher attendance marking
- Principal attendance analytics
- Role-aware permission validation
- Escalation to teacher or school management
- Simple AI avatar-style interface

## Project Structure

```text
school-ai/
├── backend/
│   ├── school_ai/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── package.json
│   ├── src/
│   └── index.html
├── data/
│   └── mock_data.json
├── docs/
│   └── demo.md
├── tests/
│   └── test_assistant.py
├── README.md
└── .gitignore
```

## Setup

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Demo Queries
- "What is my attendance?"
- "How much attendance does my child have?"
- "Mark Rahul absent today."
- "What is the overall attendance?"
- "I want to talk to my child's teacher."

## Security Notes
- Authorization is checked at backend service layer.
- Users can only access data they are allowed to access.
- Prompt injection patterns are filtered before tool execution.

## Demo
This project is designed to be easy to demonstrate in person with a short live chat walkthrough.
