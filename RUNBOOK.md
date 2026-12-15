# SkillBridge — Local Demo & DevOps Runbook

## 1. Architecture Overview
- **Application (`skillbridge-app`)**: Unified Docker container running Node.js/Express REST API + built React/Vite/Bootstrap UI on **port 5000**.
  - Health endpoint: `http://localhost:5000/api/health`
  - Metrics endpoint: `http://localhost:5000/metrics`
- **Database (`skillbridge-mongo`)**: MongoDB 7 container on Docker network `skillbridge-net` (also exposed on host port **27018** to avoid conflicting with local Windows MongoDB on 27017).
- **Jenkins**: Windows Jenkins running at `http://localhost:8080`.
- **SonarQube**: Container at `http://localhost:9000` (`admin` / `admin` initially).
- **Prometheus**: Container at `http://localhost:9090`.
- **Grafana**: Container at `http://localhost:3000` (`admin` / `admin`, pre-provisioned with Prometheus and the *SkillBridge Application Overview* dashboard).

---

## 2. Seeded Demo Credentials
When the container starts with `AUTO_SEED=true` (enabled by default in Docker / Ansible):
- **Student 1:** `alice@skillbridge.edu` / `Demo@123` (Teaches React, JavaScript; wants Python, Docker)
- **Student 2:** `bob@skillbridge.edu` / `Demo@123` (Teaches Python, SQL; wants React, UI Design)
- **Student 3:** `charlie@skillbridge.edu` / `Demo@123` (Teaches Docker, Linux; wants JavaScript, SQL)
- **Student 4:** `diana@skillbridge.edu` / `Demo@123` (Teaches UI Design, Bootstrap; wants Python, React)
- **Administrator:** `admin@skillbridge.edu` / `Admin@123`

---

## 3. One-Time Laptop Prerequisites (Windows 11 + Ubuntu WSL2)

### A. Install Ansible in Ubuntu WSL2
```bash
sudo apt update && sudo apt install -y ansible
ansible --version
```

### B. Start Supporting Services (MongoDB, SonarQube, Prometheus, Grafana)
From the project root in Ubuntu WSL2 or Windows PowerShell:
```bash
docker compose up -d
```
Wait ~45–60 seconds for SonarQube to finish initializing, then check:
- SonarQube: `http://localhost:9000` (default login `admin` / `admin` -> set a new password)
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3000` (login `admin` / `admin`)

### C. Create SonarQube Token & Add to Jenkins
1. Open SonarQube (`http://localhost:9000`) → **My Account → Security → Generate Token** (type: *Global Analysis Token* or *Project Analysis Token*, name: `jenkins-sonar`). Copy the token.
2. Open Jenkins (`http://localhost:8080`) → **Manage Jenkins → Credentials → System → Global credentials → Add Credentials**:
   - Kind: **Secret text**
   - ID: `sonar-token`
   - Secret: *(paste your SonarQube token)*

### D. Create the Jenkins Pipeline Job
1. In Jenkins (`http://localhost:8080`), click **New Item** → name: `skillbridge-devops` → **Pipeline** → **OK**.
2. Under **Build Triggers**, check **Poll SCM** and enter `* * * * *`.
3. Under **Pipeline**:
   - Definition: **Pipeline script from SCM**
   - SCM: **Git**
   - Repository URL: `https://github.com/<your-username>/skillbridge-devops.git`
   - Branch Specifier: `*/main`
   - Script Path: `Jenkinsfile`
4. Save and click **Build Now** (or push a commit to GitHub to trigger it automatically).

---

## 4. Demonstrating Passing vs. Failing Pipeline Checks

### Passing Run
1. Push a clean change (e.g., update a comment or UI label) to `main`.
2. Jenkins runs all stages: Checkout → Lint → Tests & Build → SonarQube Quality Gate → Trivy FS Scan → Docker Build → Trivy Image Scan → Ansible Deploy → Smoke Test.
3. Verify `http://localhost:5000`, `http://localhost:9090/targets`, and `http://localhost:3000`.

### Deliberate Failure Demo (for Instructor Verification)
Pick either method to prove the pipeline enforces real gates:
- **Option 1 (Test Failure):** In `backend/tests/api.test.js`, temporarily change an assertion (e.g., `expect(health.status).toBe(500)`) and push. Jenkins stops at **Automated Tests & Frontend Build** and never builds/deploys the broken image.
- **Option 2 (Code Quality / Lint Failure):** Add an unused variable in `backend/src/app.js` and push. Jenkins fails at **Install & Lint** (or SonarQube Quality Gate if configured).
- Revert the deliberate break (`git revert HEAD && git push`) to restore a green build.

---

## 5. Local Development & Recovery Commands

### Run Without Jenkins (Quick Local App Test via Compose)
```bash
docker compose --profile app up -d --build
```

### Run Backend + Frontend Directly with Node.js (Dev Mode)
```bash
# Terminal 1 (Backend, requires MongoDB on localhost:27017)
cd backend && npm run dev

# Terminal 2 (Frontend Vite dev server on http://localhost:5173)
cd frontend && npm run dev
```

### Recovery Commands
- **Check running containers:** `docker ps -a`
- **View app logs:** `docker logs -f skillbridge-app`
- **Restart monitoring/DB stack:** `docker compose restart`
- **Reset demo database to initial seed state:**
  ```bash
  docker rm -f skillbridge-app
  docker compose down -v
  docker compose up -d
  ```
