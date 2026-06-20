# TripPlanner ELD — FMCSA Compliant Route Planner & Daily Logs Generator

TripPlanner ELD is a web application designed for property-carrying truck drivers and fleet operators to plan optimal routes while strictly adhering to Federal Motor Carrier Safety Administration (FMCSA) regulations. The app calculates driving schedules, estimates required rest breaks and fuel stops, and instantly generates interactive Electronic Logging Device (ELD) daily log charts.

---

## 🎨 Design System & Preview

The application is built using a modern, high-end dashboard aesthetic featuring glassmorphism elements, micro-animations, color-coordinated accent states, and full support for both **Dark Mode** and **Light Mode**.

Key visual elements include:
*   **Vertical Route Timeline**: A vertical dashed timeline on the left that connects route stop nodes (Origin in Indigo, Pickup in Green, and Dropoff in Red), freeing up horizontal space for worldwide geocoded location names.
*   **Metric Cards**: Left-aligned, equal-sized dashboard panels with accent background glows that show key statistics: Total Distance, Driving Time, Fuel Stops, and Days Required.
*   **Interactive ELD Logs**: HTML5 Canvas log sheets representing the standard grid for recording Driving, On-Duty, Off-Duty, and Sleeper Berth activities, with an inline, nowrap horizontal status legend.

---

## 🛠️ Technology Stack

### Frontend
*   **Framework**: React (v19)
*   **UI Library**: Material-UI (MUI v9) with custom theme configurations
*   **Mapping**: Leaflet & React-Leaflet for interactive map visualization
*   **HTTP Client**: Axios for backend API communication
*   **Animations**: Custom keyframes and transitions for staggered load effects

### Backend
*   **Framework**: Django (Python 3.x)
*   **Database**: SQLite (default developer database)
*   **Routing Logic**: Hours of Service (HOS) evaluation engine enforcing the 70hr/8-day federal cycle limit.

### Third-Party APIs
*   **Geocoding**: OpenStreetMap Nominatim Geocoding API (free, worldwide coverage, no API keys required)

---

## 🚀 Features

1.  **Worldwide Location Search**: Live geocoding for any city in the world using OpenStreetMap Nominatim with a 350ms debounce and responsive loader spinner.
2.  **FMCSA HOS Compliance Engine**: Enforces property-carrying driver regulations:
    *   11-hour driving limit after 10 consecutive hours off duty.
    *   14-hour duty window limit.
    *   30-minute rest break after 8 hours of driving.
    *   70-hour / 8-day cycle limit (calculates remaining hours using entered cycle history).
3.  **Automatic Stop Scheduling**: Inserts necessary sleeper berth periods (10 hours) and fuel stops (estimated at 1,000-mile intervals).
4.  **Interactive Log Sheet Canvas**: Draws standard grid lines representing the 24-hour log.
5.  **PNG Image Exports**: Offers a one-click download option next to each log sheet to export canvas graphs as high-resolution PNG files (`ELD_Log_Day_X.png`).
6.  **Instant Reset**: Outlined form button to wipe inputs and reset active state.
7.  **Fluid Responsive Design**: Adjusts layout seamlessly across mobile, tablet, and widescreen desktop displays.

---

## 💼 Applications

*   **Owner-Operator Route Planning**: Individual truck drivers can plan multi-day trips and preview daily duty logs before hitting the road.
*   **Dispatcher Dashboard**: Dispatchers can compute required travel days and rest stop sequences for trucks to give customers accurate ETAs.
*   **HOS Training & Simulation**: Serves as a visual training tool for student drivers to understand how daily logs translate from real-world routes.

---

## 💻 How to Run Locally

### 1. Prerequisite Environments
*   **Python**: Ensure Python 3.8+ is installed.
*   **Node.js**: Ensure Node.js 18+ and npm are installed.

### 2. Backend Setup (Django)
1.  Navigate to the `trip_planner` directory:
    ```bash
    cd trip_planner
    ```
2.  Set up a virtual environment (optional but recommended):
    ```bash
    python -m venv venv
    # On Windows:
    .\venv\Scripts\activate
    # On MacOS/Linux:
    source venv/bin/activate
    ```
3.  Install Django and other backend dependencies:
    ```bash
    pip install django djangorestframework django-cors-headers requests
    ```
4.  Apply database migrations and run server:
    ```bash
    python manage.py migrate
    python manage.py runserver
    ```
    The backend server will run on `http://localhost:8000`.

### 3. Frontend Setup (React)
1.  Open a new terminal and navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install the required packages:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm start
    ```
    The app will automatically launch in your browser at `http://localhost:3000`.

---

## ☁️ Deployment Guidelines

For deploying the production-ready code in a cloud environment:

### Backend Deployment (Django)
*   **Google Cloud Run (Recommended)**: Containerize the application using a `Dockerfile` and deploy as a stateless service.
*   **Render / Heroku**: Connect the repository directly for automatic builds and deployments. Configure environment variables (like CORS domains).
*   **Production Database**: Swap SQLite for a managed database like **PostgreSQL** or **MySQL** in `settings.py` for multi-user reliability.

### Frontend Deployment (React)
*   **Vercel / Netlify**: Connect the GitHub repository, set the build command to `npm run build`, output directory to `build`, and deploy instantly.
*   **AWS S3 + CloudFront**: Compile the static assets (`npm run build`) and upload them to an Amazon S3 bucket behind CloudFront CDN for global, fast distribution.
