# Firebase Service Account — Installation & Secure Setup

This guide shows two safe ways to provide the Firebase service account credentials to the backend so the server can use Firebase Admin SDK in production or local testing.

Files created:
- `firebase-service-account.template.json` — template with placeholders.
- Target file (real): `firebase-service-account.json` (must be created by you and kept out of source control)

Important: Never commit your real `firebase-service-account.json` to git. Treat it like a secret.

---

Option A — Mount a local file (recommended for local dev)

1. Download the service account JSON from Firebase Console → Project Settings → Service accounts → Generate new private key.
2. Copy the downloaded file to the project folder `backend/config/firebase-service-account.json`.

PowerShell example:

```powershell
# from project root (pequeMente)
mkdir -Force .\backend\config
Copy-Item 'C:\Users\<you>\Downloads\service-account.json' '.\backend\config\firebase-service-account.json' -Force
# secure (Windows): make sure only your user can read it
icacls .\backend\config\firebase-service-account.json /inheritance:r
icacls .\backend\config\firebase-service-account.json /grant:r "$($env:USERNAME):(R)"
```

Linux / WSL example:

```bash
mkdir -p backend/config
cp ~/Downloads/service-account.json backend/config/firebase-service-account.json
chmod 600 backend/config/firebase-service-account.json
```

3. Restart backend container so it picks up the file (project root):

```powershell
docker-compose down --remove-orphans
docker-compose up -d --build backend
```

4. Tail the logs and verify initialization:

```powershell
docker logs -f pequemente-api
# Look for: "✅ Firebase Admin initialized with service account"
```

---

Option B — Use environment variable (CI-friendly)

1. Base64 encode the JSON (PowerShell):

```powershell
$json = Get-Content 'C:\Users\<you>\Downloads\service-account.json' -Raw
$b64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($json))
# Add $b64 into .env.production as FIREBASE_SERVICE_ACCOUNT_JSON=<paste_b64_here>
```

Linux:

```bash
base64 ~/Downloads/service-account.json | tr -d '\n' > sa.b64.txt
# paste the content into .env.production as FIREBASE_SERVICE_ACCOUNT_JSON=<that long string>
```

2. Restart backend (same commands as above) and verify logs.

---

Quick test (dev bypass)
If you need to test APIs immediately before adding service account, enable dev bypass for local testing only:

Add to `.env.production`:

```dotenv
ALLOW_DEV_BYPASS=true
NODE_ENV=development
```

Restart backend and call API using the X-Dev-Bypass header:

```powershell
curl -i http://localhost:3001/api/v1/profiles -H "X-Dev-Bypass: true" -H "X-Dev-UID: dev_user_001" -H "X-Dev-Email: dev@local" -H "X-Dev-Role: parent"
```

---

Security notes
- Keep the service account JSON private.
- Prefer using IAM with least privilege for production service accounts.
- Use env-vars or secret management for CI/CD; never store secrets in git.

If you place the real `firebase-service-account.json` into `backend/config/`, tell me and I'll restart the backend and verify the logs and API responses for you.
