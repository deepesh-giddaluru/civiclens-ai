# CivicLens AI 🏙️

### AI-Powered Civic Issue Reporting and Management Platform

CivicLens AI is a smart civic issue reporting platform designed to connect citizens with municipal authorities. It enables citizens to report public issues such as potholes, garbage accumulation, damaged roads, and drainage problems while helping administrators monitor and manage complaints efficiently.

## 🚀 Key Features

- **Citizen Authentication:** Secure registration and login.
- **Civic Issue Reporting:** Submit complaints with descriptions and images.
- **GPS Location Tracking:** Capture geographical coordinates of reported issues.
- **AI-Assisted Analysis:** Analyze submitted complaints and suggest priority levels.
- **Priority Classification:** Categorize issues as High, Medium, or Low.
- **Admin Dashboard:** View and manage reports from citizens.
- **Status Tracking:** Track issues through Reported, In Progress, and Resolved.
- **Cloud Database:** Store reports and user information using Supabase.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | Tailwind CSS / CSS |
| Backend | Node.js, Express.js |
| Database | Supabase |
| Authentication | Supabase Auth |
| Storage | Supabase Storage |
| AI Integration | OpenAI API with rule-based fallback |
| Version Control | Git, GitHub |

## 📁 Project Structure

```text
civiclens-ai/
├── backend/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   └── pages/
│   └── package.json
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/deepesh-giddaluru/civiclens-ai.git
cd civiclens-ai
```

### 2. Set up the frontend

```bash
cd frontend
npm install
```

Create a `.env` file inside `frontend/`:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Start the frontend:

```bash
npm run dev
```

### 3. Set up the backend

Open another terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
OPENAI_API_KEY=your_openai_api_key
PORT=5000
```

Start the backend:

```bash
node server.js
```

**Important:** Never upload `.env` files or API keys to GitHub.

## 🎯 Project Objective

To improve communication between citizens and municipal authorities through a centralized digital platform that makes civic issue reporting, monitoring, and resolution more transparent and efficient.

## 🔮 Future Enhancements

- Interactive map displaying reported civic issues.
- Real-time notifications.
- Advanced AI-based image classification.
- Analytics and reporting for municipal authorities.
- Public issue tracking and resolution insights.

## 👨‍💻 Developer

**Deepesh Giddaluru**

GitHub: [@deepesh-giddaluru](https://github.com/deepesh-giddaluru)

---

⭐ If you find this project interesting, consider giving it a star!
