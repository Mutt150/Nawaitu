# Nawaitu (Faith Tracker) 🌙✨

Nawaitu (Faith Tracker) is a modern, comprehensive web application designed to help Muslims build better habits, track their daily Ibadah (worship), and stay consistent with their spiritual and personal goals. 

Built with a beautiful **Soft UI / Pastel Neumorphism** design aesthetic, Nawaitu provides a calming and clean user experience that encourages daily reflection and steady progress.

## 🚀 Key Features

*   **📊 Smart Dashboard**: A beautifully designed, centralized hub featuring a soft pastel aesthetic. Displays daily progress, 'Ayat of the Day', a countdown to the next major Islamic event (e.g., Ramadan), and quick stats.
*   **✅ Habit Tracker**: Build and maintain positive daily routines. Track your streaks and consistency over time.
*   **🕌 Islamic Tracker**: Specifically designed for daily Ibadah. Track Fardhu prayers, Sunnah prayers, Qur'an reading progress (by Juz/Pages), and fasting.
*   **📅 Daily Planner**: Organize your day with a clear focus on balancing worldly tasks and spiritual duties.
*   **📖 Journal**: A private space for daily reflections, gratitude, and thoughts.
*   **🎯 Goal Setting**: Define long-term spiritual and personal goals and break them down into actionable steps.
*   **📈 Analytics & Insights**: Visualize your progress over weeks and months using interactive charts (powered by Recharts).
*   **🏆 Gamification**: Stay motivated with an XP system, leveling, and unlockable badges based on your consistency and milestones.
*   **🌓 Dark/Light Theme**: Fully responsive theme support that respects user preferences while maintaining the core soft UI aesthetic.

## 🛠️ Tech Stack

*   **Frontend Framework**: [React 19](https://react.dev/)
*   **Build Tool**: [Vite](https://vitejs.dev/)
*   **Routing**: [React Router v7](https://reactrouter.com/)
*   **Backend & Database**: [Supabase](https://supabase.com/) (Authentication, PostgreSQL Database)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Charts**: [Recharts](https://recharts.org/)
*   **Styling**: Pure CSS with CSS Variables (Custom Soft UI / Pastel Neumorphism design system)

## 📁 Project Structure

```text
nawaitu/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components (Layout, Sidebar, etc.)
│   ├── context/            # React Context providers (DataContext)
│   ├── pages/              # Main application pages
│   │   ├── analytics/      # Insights and charts
│   │   ├── auth/           # Login and Registration
│   │   ├── dashboard/      # Main hub and overview
│   │   ├── gamification/   # Badges, XP, and Levels
│   │   ├── goals/          # Goal tracking
│   │   ├── habits/         # Habit management
│   │   ├── islamic/        # Prayer and Qur'an tracking
│   │   ├── journal/        # Daily reflection journal
│   │   ├── planner/        # Daily planner
│   │   ├── profile/        # User profile
│   │   └── settings/       # App configuration
│   ├── services/           # API calls (Supabase client, Islamic APIs)
│   ├── App.jsx             # Main routing component
│   ├── index.css           # Global styles and theme variables
│   └── main.jsx            # Application entry point
├── .env.example            # Example environment variables
├── package.json            # Project dependencies
└── vite.config.js          # Vite configuration
```

## ⚙️ Setup & Installation

Follow these steps to run the project locally.

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed on your machine. You will also need a [Supabase](https://supabase.com/) account for the backend.

### 2. Clone the repository
```bash
git clone <repository-url>
cd faith-tracker
```

### 3. Install dependencies
```bash
npm install
```

### 4. Configure Environment Variables
Copy the example environment file and fill in your Supabase credentials.
```bash
cp .env.example .env
```
Open `.env` and add your keys:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run the development server
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

## 🎨 Design Philosophy
Nawaitu uses a highly customized **Soft UI** approach. We intentionally avoid heavy, muddy translucent effects in favor of crisp, clean, solid white cards floating over very light, vibrant pastel gradient backgrounds. This ensures maximum legibility, a premium feel, and a peaceful user experience suited for a faith-tracking application.

## 📄 License
This project is proprietary and confidential. All rights reserved.
