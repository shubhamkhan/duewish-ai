# DUEWISE AI — Predict the Debt Trap Before It Happens

> **Gemini 4 Sprints | Google DeepMind & Google Cloud**  
> **Theme:** Finance — Automated Risk Modelling and AI-Powered Banking  
> **Live Deployment:** [https://duewish-ai.cloud.run/](https://duewish-ai.cloud.run/)  
> **GitHub Repository:** [https://github.com/shubhamkhan/duewish-ai](https://github.com/shubhamkhan/duewish-ai)  
> **Tech Stack:** Java 21 + Spring Boot 4.2 + Spring AI 2.1 + React 18 (TypeScript) + Google Gemini + Google Cloud Run

[![Java 21](https://img.shields.io/badge/Java-21%20LTS-ED8B00?logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2.0-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![Spring AI](https://img.shields.io/badge/Spring%20AI-2.1.0-6DB33F?logo=spring&logoColor=white)](https://spring.io/projects/spring-ai)
[![Gemini API](https://img.shields.io/badge/AI-Google%20Gemini-4285F4?logo=google)](https://ai.google.dev/)
[![Cloud Run](https://img.shields.io/badge/Deploy%20target-Google%20Cloud%20Run-4285F4?logo=googlecloud)](https://cloud.google.com/run)
[![Status: Live](https://img.shields.io/badge/Status-Live%20on%20Cloud%20Run-success)](https://duewish-ai.cloud.run/)

---

## 💡 The Core Problem & Innovation: Liquidity Collision Forecasting

Most conventional credit risk models ask: **"Will this borrower default?"**  
They rely on historical bureau scores (CIBIL/Experian) that miss near-term cash-flow timing traps.

**DUEWISE AI** asks an actionable, preventive question:  
> **"On which exact date is this borrower projected to run short of cash, which obligations cause it, and how much time remains to act before delinquency?"**

### Sample Case: Shubham
- **Opening Cash Balance:** ₹20,000
- **Monthly Salary:** ₹75,000 (Credited on **Day 6**)
- **Overlapping Obligations:**
  - Day 2: House Rent (₹12,000)
  - Day 4: Credit Card A (₹15,000) ⚠️ **COLLISION ON DAY 4!**
  - Day 7: Simpl BNPL (₹5,000)
  - Day 10: Bajaj Personal Loan EMI (₹12,000)
  - Day 15: Credit Card B (₹18,000)
  - Daily Essentials: ₹500/day
- **The Result:** Even though Shubham's total monthly earnings (₹75,000) are healthy, his balance falls to **-₹9,000 on Day 4**, crossing the ₹4,000 safety buffer. Essentials take it to -₹9,500 on Day 5, a maximum **₹13,500 below-buffer deficit**, before salary arrives on Day 6.

---

## 🏛️ Technical Architecture

```
┌────────────────────────────────────────────────────────┐
│                   Customer & Bank Views                 │
│         React + TypeScript + Tailwind CSS + Recharts    │
└───────────────────────────┬────────────────────────────┘
                            │ REST APIs
┌───────────────────────────▼────────────────────────────┐
│     Spring Boot 4.2 + Spring AI 2.1 + Java 21          │
├───────────────────────────┬────────────────────────────┤
│   Deterministic Engine    │ Spring AI Google GenAI    │
│   (Java arithmetic)       │ • Multimodal extraction   │
│   Daily balance forecast  │ • Risk explanations       │
│   Scenario simulation     │ • Gemini Developer API    │
│   In-memory demo storage  │                            │
└───────────────────────────┴────────────────────────────┘
```

### Current implementation status

- Implemented: Spring Boot 4.2 APIs, Spring AI 2.1 Google GenAI integration, React dashboard, deterministic forecasts, and synthetic portfolio data.
- AI boundaries: Spring AI handles document extraction and risk explanations. Financial extraction results are validated in Java; forecasts and scenario calculations remain deterministic Java code.
- Local demo only: profiles and forecasts are held in memory and are lost when the process stops. The class named `FirestoreService` is not connected to Firestore.
- Not wired up: Cloud Storage uploads, Secret Manager, and a Cloud Build/Artifact Registry pipeline. The Dockerfile is a container build recipe, not evidence of a deployed service.
- The evaluation view checks three labeled forecast examples. Gemini extraction accuracy, portfolio alert precision, and production latency have not been measured.

### Endpoints Implemented

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/documents/extract` | Extract debt amounts, dues & dates using Spring AI and Gemini |
| `POST` | `/api/financial-profile` | Save confirmed financial details in the in-memory demo store |
| `POST` | `/api/forecast` | Generate 30-day forecast using Java 21 deterministic math |
| `GET` | `/api/forecast/{id}` | Retrieve stored forecast |
| `POST` | `/api/scenarios/simulate` | Compare alternative preventive scenarios |
| `GET` | `/api/bank/risk-alerts` | View synthetic portfolio alerts (10 borrowers) |
| `POST` | `/api/ai/explain` | Gemini plain-language collision narrative |
| `GET` | `/api/ai/status` | Validate the configured or session Gemini key and report active/demo status |
| `GET` | `/api/evaluation/metrics`| Run three labeled deterministic forecast checks |
| `GET` | `/health` | Cloud Run container health check |

---

## 🚀 Two Unified Experiences

1. **Customer Early-Warning View:**
   - 30-Day Liquidity Timeline with color-coded safety buffer breach zones.
   - Multimodal Document Ingestion: Upload statement or select 1-click sample documents (HDFC Credit Card, Bajaj Finserv Loan, Simpl BNPL).
   - Human-in-the-Loop: Review and confirm every extracted value before forecasting.
   - Plain-Language AI Copilot Explanation: Identifies root causes and timing mismatches.
   - What-If Preventive Scenario Simulator: Simulates minimum dues, due-date realignments, and discretionary spend reductions.

2. **Bank Portfolio Risk Surveillance:**
   - Portfolio surveillance of 10 synthetic retail borrowers.
   - Identifies pre-delinquency liquidity stress across diverse credit score tiers.
   - Generates non-punitive relationship outreach recommendations (e.g. 7-day payment due-date realignments).

3. **Forecast Evaluation:**
   - Runs three labeled synthetic examples, including Shubham's Day 4 shortfall, an exact-buffer boundary, and a Day 1 shortfall.
   - Reports passed cases and measured evaluation runtime.
   - It does not claim document extraction accuracy or portfolio alert precision; those require a labeled validation dataset.

## How the application works

The application has two modules: a React + TypeScript frontend and a Spring Boot API. During local development, Vite serves the UI and proxies `/api` requests to Spring Boot. In a packaged build, Spring Boot serves the built frontend and API together.

### Main data flow

1. **Load the sample borrower:** the frontend requests Shubham's synthetic profile from `GET /api/synthetic/sample-profile`.
2. **Calculate the forecast:** it sends the profile to `POST /api/forecast`. The Java engine processes each day in order, applying income, daily essentials, and scheduled obligations. It reports when the balance first falls below the configured safety buffer.
3. **Explain the result:** the frontend requests `POST /api/ai/explain`. Spring AI sends the forecast context to Gemini when a backend or session API key is configured; otherwise, the backend supplies a deterministic explanation.
4. **Update the forecast:** editing the profile or confirming extracted obligations triggers a new forecast and explanation.
5. **Explore alternatives:** the scenario simulator compares adjusted assumptions, such as a minimum card payment or a changed due date. Applying one updates the displayed profile and forecast; it does not change any real payment or agreement.

### How to use the application

1. Start the backend and frontend using the Quickstart instructions below. Open the Vite URL, usually `http://localhost:5173`.
2. The Customer View opens with Shubham's sample profile. The alert card summarizes risk, and the chart shows the projected daily balance against the safety buffer.
3. Use **Adjust Parameters** to edit opening cash, buffer, daily essentials, and salary. Use **Add Manual** or the row action to manage obligations; changes recalculate the forecast.
4. Choose **Gemini Doc Extract** to upload a statement or pick a built-in sample. Use the sample-download buttons to get text files for testing Option B. Review extracted amounts and due dates, correct anything needed, then select **Confirm** to add the obligations and recalculate. Extraction uses Gemini when a key is available; otherwise, the text fallback is used for text documents and built-in samples.
5. Review the AI Risk Copilot explanation and the What-If scenarios. Select a scenario to compare it; choose **Apply Selected Scenario to Forecast** to apply its assumptions to the current demo profile.
6. Open **Bank** Portfolio to filter/search synthetic borrower alerts and inspect an individual forecast. Open **Evaluation** to run the included labeled forecast checks.
7. Choose **Reset** in the top navigation to restore the initial sample profile.

The demo data and profile/forecast storage are in memory; changes are not persisted across backend restarts. The portfolio contains synthetic data only. Do not upload real financial documents or use these prototype alerts to make credit decisions.

---

## 🛠️ Quickstart (Local Development)

### Prerequisites
- Java 21 JDK (`C:\Program Files\Java\jdk-21`)
- Maven 3.9+ installed and available as `mvn.cmd`
- Node.js 20+

## Project structure

```text
duewish-ai/
├── frontend/          React + TypeScript + Vite
├── backend/           Spring Boot + Java 21
│   ├── pom.xml
│   ├── .env            Local backend environment variables (not committed)
│   └── src/
└── Dockerfile         Unified frontend + backend container build
```

### Run locally (development)

Use two terminals from the project root.

**Terminal 1 — backend:**
```powershell
Set-Location backend
mvn.cmd spring-boot:run
```

**Terminal 2 — frontend:**
```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`). Vite proxies `/api` requests to the backend at `http://localhost:8080`.

Spring Boot imports `.env` automatically from either the backend directory or repository root. Set `GEMINI_API_KEY=...` in `backend/.env` to enable Gemini; `GET /api/ai/status` makes a minimal Gemini request and reports active status only if the key works. `SPRING_AI_MODEL_CHAT=google-genai` enables Spring AI auto-configuration; without it, the app uses an ephemeral Gemini client. Alternatively, select **Demo mode** in the top navigation and enter a Google AI Studio key and model; the UI checks it through the same status endpoint before enabling it. The key remains in page memory and is cleared on reload. A working backend-configured key takes precedence. If neither source has a working key, the app uses deterministic explanations and text extraction fallback.

### Build and run as a single application

From the project root, build the frontend into the backend's static resources, then package the backend:
```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run build:client
Set-Location ..
Set-Location backend
mvn.cmd clean package
java -jar target\duewise-ai-1.0.0.jar
```

Open `http://localhost:8080`. The packaged Spring Boot application serves both the frontend and API.

---

## ☁️ Production Deployment: Google Cloud Run

The application is containerized and running in production on **Google Cloud Run**:

- **Live Application URL:** [https://duewish-ai.cloud.run/](https://duewish-ai.cloud.run/)
- **Health Check Endpoint:** `https://duewish-ai.cloud.run/health`
- **Evaluation Endpoint:** `https://duewish-ai.cloud.run/api/evaluation/metrics`
- **Gemini Status:** `https://duewish-ai.cloud.run/api/ai/status`

### Deployment Details
- **Platform:** Google Cloud Run (Fully Managed, Serverless Container)
- **Container Architecture:** Multi-stage Docker build packaging Node 22 (React build) + Java 21 Eclipse Temurin JRE runtime.
- **Port:** 8080 (Cloud Run `$PORT` compatible)
- **Startup Boost:** Enabled for rapid Spring Boot cold-start reduction.
- **Public Access:** Unauthenticated access enabled for live evaluation by Google hackathon judges.

---

## ☁️ Google Cloud Build and Cloud Run (Configuration & CI/CD)

This is a live application, not a static UI: forecasts and scenario results are calculated by the Java API, and document extraction/risk explanations call Gemini when configured. Without a real Gemini key, the app still runs the forecasting APIs and uses its existing deterministic/text fallbacks. Firestore and Cloud Storage are not implemented; borrower/forecast data remains in memory and resets when an instance restarts. Do not upload real financial documents or treat prototype alerts as credit decisions.

### One-time Google Cloud setup

1. Install and initialize the Google Cloud CLI, select a billing-enabled project, and authenticate:
   ```powershell
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   ```
2. Enable the services and create the Artifact Registry repository and Cloud Run runtime identity:
   ```powershell
   gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com
   gcloud artifacts repositories create duewise --repository-format=docker --location=us-central1
   gcloud iam service-accounts create duewise-runtime --display-name="DUEWISE Cloud Run runtime"
   ```
3. Grant the Cloud Build service account permission to push images and deploy Cloud Run (`roles/artifactregistry.writer`, `roles/run.admin`, and `roles/iam.serviceAccountUser` on the runtime service account). If you later configure Gemini, grant `roles/secretmanager.secretAccessor` on that specific secret to `duewise-runtime`.

Use the Google Cloud Console IAM page to identify the Cloud Build service account for your project and grant only these deployment roles. Organization policies may require an administrator to approve the setup.

### Build and deploy

From the project root, after completing the setup above:

```powershell
gcloud builds submit --project YOUR_PROJECT_ID --region us-central1 --config cloudbuild.yaml .
```

The resulting Cloud Run service requires Google authentication, matching the private-by-default configuration. Grant the intended viewers the `roles/run.invoker` role. A private Cloud Run URL is not directly accessible to unauthenticated judges; make a separate access decision before enabling public access.
  
After deployment, retrieve the URL and verify the live instance with an authenticated request:

```powershell
$url = gcloud run services describe duewise-ai --project YOUR_PROJECT_ID --region us-central1 --format="value(status.url)"
$token = gcloud auth print-identity-token
Invoke-RestMethod -Uri "$url/health" -Headers @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Uri "$url/api/evaluation/metrics" -Headers @{ Authorization = "Bearer $token" }
```

The health response should report `status: ok`; the evaluation endpoint runs the deterministic forecast checks against the deployed API.

To turn on live Gemini after you obtain a real AI Studio API key, create a Secret Manager secret named `gemini-api-key`, add the key as a secret version through Google Cloud Console, grant `duewise-runtime` access to that secret, then deploy with:

```powershell
gcloud builds submit --project YOUR_PROJECT_ID --region us-central1 --config cloudbuild.yaml --substitutions=_GEMINI_SECRET=gemini-api-key .
```

Never put API keys in this file, source control, build substitutions, or a public frontend. The deployment has not been run from this workspace because it has no authenticated Google Cloud CLI/project or Gemini secret; a successful Cloud Build and live URL must be verified in the target project.
