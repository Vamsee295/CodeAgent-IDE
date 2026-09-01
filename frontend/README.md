# CodeAgent IDE

A desktop-grade local-first AI-integrated IDE environment with a Next.js frontend and a FastAPI backend.

---

## How to Run the Application

To run the full development environment, you must start both the **Backend** service and the **Frontend** development server.

### 1. Run the Backend (FastAPI)

Open a terminal or command prompt:

```bash
# Navigate to the backend directory
cd backend

# Create a Python virtual environment (recommended)
python -m venv .venv

# Activate the virtual environment
# On Windows (PowerShell/CMD):
.venv\Scripts\activate
# On macOS/Linux:
source .venv/bin/activate

# Install the Python dependencies
pip install -r requirements.txt

# Run the FastAPI server using Uvicorn
uvicorn app.main:app --port 8001 --reload
```

The backend server will start running on **[http://localhost:8001](http://localhost:8001)**.

---

### 2. Run the Frontend (Next.js)

Open another terminal or command prompt:

```bash
# Navigate to the frontend directory
cd frontend

# Install the frontend packages
npm install

# Start the Next.js development server
npm run dev
```

The frontend development server will start running on **[http://localhost:3000](http://localhost:3000)**. 

Once both are running, open your web browser and navigate to **[http://localhost:3000](http://localhost:3000)** to launch CodeAgent IDE.
