# 🚀 AI Prompt & RAG Management System

A sophisticated, multi-tier ecosystem designed for high-performance **Prompt Engineering**, **Retrieval-Augmented Generation (RAG)**, and desktop-orchestrated AI interactions. This project combines a robust Django backend with a sleek Tauri-powered React desktop application.

---

## 🏗 High-Level Architecture

```mermaid
graph TD
    A[Tauri Desktop App] -->|Vite + React| B(Frontend)
    B -->|API/WebSockets| C{Django Backend}
    C -->|Task Queue| D[Celery + Redis]
    C -->|Vector Store| E[ChromaDB]
    C -->|Database| F[SQLite/MySQL]
    C -->|AI Orchestration| G[LangChain]
    H[Automation Scripts] -->|Playwright| I[External AI Portals]
```

## 🛠 Tech Stack

### **Frontend**
- **Framework**: [React](https://reactjs.org/) (Vite-powered)
- **Desktop Runtime**: [Tauri](https://tauri.app/) (Cross-platform)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Icons**: Lucide React

### **Backend**
- **Framework**: [Django](https://www.djangoproject.com/) + [DRF](https://www.django-rest-framework.org/)
- **Async Processing**: [Celery](https://docs.celeryq.dev/)
- **Message Broker**: [Redis](https://redis.io/)
- **Real-time**: [Django Channels](https://channels.readthedocs.io/)
- **API Documentation**: [drf-spectacular](https://github.com/tfranzel/drf-spectacular) (Swagger/OpenAPI)

### **AI & Data**
- **Orchestration**: [LangChain](https://www.langchain.com/)
- **Vector Database**: [ChromaDB](https://www.trychroma.com/)
- **Embeddings**: [Sentence-Transformers](https://sbert.net/)
- **Automation**: [Playwright](https://playwright.dev/python/)

---

## 📂 Project Structure

- `backend/`: Core Django application source.
  - `apps/chat`: Handling user conversations and history.
  - `apps/rag`: Knowledge retrieval and vector management.
  - `apps/llm_manager`: LLM interface abstraction.
- `frontend/`: React source code of the UI.
- `src-tauri/`: Tauri configuration for desktop distribution.
- `scripts/`: Python utility scripts for prompt refinement and automation.
- `excel/`: Data storage for bulk prompt processing.

---

## ⚡️ Quick Start

### **1. Using Docker (Recommended)**
The fastest way to spin up the entire environment:
```bash
docker-compose up --build
```
This starts the `backend`, `worker`, `redis`, and `frontend` services.

### **2. Manual Backend Setup**
1. Navigate to `backend/`:
   ```bash
   pip install -r ../requirements.txt
   python manage.py migrate
   python manage.py runserver
   ```
2. Start the Celery worker (requires Redis):
   ```bash
   celery -A config worker --loglevel=info
   ```

### **3. Manual Frontend Setup**
1. Navigate to `frontend/`:
   ```bash
   npm install
   npm run dev # For web-only preview
   # OR
   npm run tauri dev # For desktop app development
   ```

---

## 🔧 Environment Configuration

Create a `.env` file in the `backend/` directory:

```env
DEBUG=True
SECRET_KEY=your-secret-key
DATABASE_URL=mysql://user:pass@localhost:3306/db_name
REDIS_URL=redis://localhost:6379/1
INTERNAL_API_TOKEN=your-random-token
# AI Keys (If applicable)
# OPENAI_API_KEY=sk-...
```

---

## 🧪 Automation Utilities
The `scripts/` directory contains powerful automation tools like `refine_prompts.py`, which uses **Playwright** to automate user workflows for prompt refinement on external platforms, perfect for bulk processing data in the `excel/` folder.

---

> [!NOTE]
> This project is designed for both local development and containerized deployment. Ensure **Docker Desktop** is running if using the `docker-compose` method.
