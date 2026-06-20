# Step-by-Step Deployment Guide: Vercel & Render

This guide outlines how to deploy the **React Frontend** to **Vercel** and the **Django Backend** to **Render** with a production database.

---

## 🌎 System Architecture Overview

```mermaid
graph LR
    User([User Browser]) -->|HTTPS| Frontend[Vercel: React App]
    Frontend -->|API Requests: JSON| Backend[Render: Django Web Service]
    Backend -->|SQL| Database[(Render: Managed PostgreSQL)]
```

---

## 🛠️ Step 1: Prep the Django Backend for Render

Django needs a few adjustments before running in a production server context.

### 1. Update Backend Dependencies
Navigate to the backend requirements file (e.g. `trip_planner/api/requirements.txt`) and add:
```text
gunicorn==21.2.0
dj-database-url==2.1.0
psycopg2-binary==2.9.9
whitenoise==6.6.0
```
*   `gunicorn` is the production-grade HTTP WSGI server for Python.
*   `dj-database-url` parses database connection URIs.
*   `psycopg2-binary` connects Django to PostgreSQL.
*   `whitenoise` allows Django to serve its own static files (like the Admin panel CSS).

### 2. Configure Production Settings (`settings.py`)
Modify `trip_planner/trip_planner/settings.py`:

*   **Allowed Hosts**:
    ```python
    import os
    ALLOWED_HOSTS = ['127.0.0.1', 'localhost', '.onrender.com']
    ```
*   **Database Config**:
    Swap SQLite for PostgreSQL when a connection string is present:
    ```python
    import dj_database_url
    
    DATABASES = {
        'default': dj_database_url.config(
            default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}",
            conn_max_age=600
        )
    }
    ```
*   **CORS Configuration**:
    Allow your Vercel URL to query the API:
    ```python
    CORS_ALLOWED_ORIGINS = [
        "http://localhost:3000",
        "https://your-frontend-domain.vercel.app",  # Add your Vercel URL here
    ]
    ```
*   **Static Files (WhiteNoise)**:
    Insert WhiteNoise middleware right after SecurityMiddleware:
    ```python
    MIDDLEWARE = [
        'corsheaders.middleware.CorsMiddleware',
        'django.middleware.security.SecurityMiddleware',
        'whitenoise.middleware.WhiteNoiseMiddleware',  # Add this line
        'django.contrib.sessions.middleware.SessionMiddleware',
        ...
    ]
    ```
    And configure static roots:
    ```python
    STATIC_ROOT = BASE_DIR / 'staticfiles'
    STORAGES = {
        "staticfiles": {
            "BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage",
        },
    }
    ```

### 3. Create a Build Script (`build.sh`)
Create a file named `build.sh` at the root of the backend folder (`trip_planner/build.sh`):
```bash
#!/usr/bin/env bash
# Exit on error
set -o errexit

# Install python dependencies
pip install -r api/requirements.txt

# Run migrations
python manage.py migrate

# Collect static assets
python manage.py collectstatic --no-input
```
*Make sure to give execution rights if you are on Mac/Linux: `chmod +x build.sh`.*

---

## 🚀 Step 2: Deploy Backend to Render

1.  **Create a Database**:
    *   Log in to [Render](https://render.com).
    *   Click **New +** and select **PostgreSQL**.
    *   Give it a name and click **Create Database**.
    *   Copy the **Internal Database URL** (e.g. `postgres://...`).
2.  **Create a Web Service**:
    *   Click **New +** and select **Web Service**.
    *   Connect your GitHub repository.
    *   Configure settings:
        *   **Name**: `fs-trip-planner-backend`
        *   **Root Directory**: `trip_planner` (tells Render to look in the backend directory)
        *   **Language**: `Python`
        *   **Build Command**: `./build.sh`
        *   **Start Command**: `gunicorn trip_planner.wsgi:application`
3.  **Set Environment Variables**:
    Under the **Environment** tab of your Render Web Service, add:
    *   `DATABASE_URL` = (Paste your copied Database URL)
    *   `SECRET_KEY` = (A secure random string)
    *   `DEBUG` = `False`
    *   `PYTHON_VERSION` = `3.10.0` (or your local version)

---

## 🛠️ Step 3: Prep the React Frontend for Vercel

### 1. Make the Backend URL Dynamic
In your React code, configure Axios to read the backend URL from an environment variable rather than being hardcoded to `localhost`.

Inside `frontend/src/App.js`:
```javascript
// Add this near the top
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// Modify the Axios call:
const res = await axios.post(`${API_BASE_URL}/api/calculate/`, form);
```

---

## 🚀 Step 4: Deploy Frontend to Vercel

1.  **Log in to Vercel**:
    *   Go to [Vercel](https://vercel.com) and sign in.
2.  **Import Project**:
    *   Click **Add New...** -> **Project**.
    *   Import your GitHub repository.
3.  **Configure Project Settings**:
    *   **Root Directory**: Set this to `frontend` (tells Vercel that the React app lives there).
    *   **Framework Preset**: Select **Create React App**.
4.  **Set Environment Variables**:
    *   Expand **Environment Variables**.
    *   Add key: `REACT_APP_API_URL`
    *   Value: `https://fs-trip-planner-backend.onrender.com` (Your backend Render app URL).
5.  **Deploy**:
    *   Click **Deploy**.
    *   Once compiled, copy your live Vercel domain and update the `CORS_ALLOWED_ORIGINS` value in Django's `settings.py` if needed!
