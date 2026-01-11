# Think-Feel-Play

**Think-Feel-Play** is an interactive educational platform designed to help children develop emotional intelligence (EQ) and logical reasoning (IQ) through engaging gameplay.

## 📚 Documentation

*   [**Product Vision & User Guide**](./PRODUCT_VISION.md): Complete overview of the product, target audience, features, and future roadmap.
*   [**Technical Documentation**](./TECHNICAL_DOCS.md): Architecture, data models, and development guide.
*   [**Admin Content Guide**](./ADMIN_CONTENT_GUIDE.md): Instructions for managing game content.

## 🚀 Quick Start

1.  **Install Dependencies**:
    ```sh
    npm install
    ```

2.  **Start Development Server**:
    ```sh
    npm run dev
    ```

3.  **Build for Production**:
    ```sh
    npm run build
    ```

4.  **Start Services (Mock Server & Firebase)**:
    ```sh
    # Start Backend Mock Server (Required for Stripe)
    npm run mock-server

    # Start Firebase Emulators (Optional for local Auth/DB)
    npm run firebase:emulators
    ```

## 🌟 Key Features

*   **Think & Feel**: Social-emotional learning scenarios.
*   **Logic Detectives**: Cognitive puzzles and pattern recognition.
*   **Spanish Sudoku**: Language learning meets logic.
*   **Admin Panel**: robust content management system with multi-language support.
*   **Privacy First**: Local storage only - no data tracking.

## 🛠️ Tech Stack

*   React + TypeScript
*   Vite
*   Tailwind CSS
*   Shadcn UI

---

## Firestore health-check (Netlify serverless function)

If you want a server-side health check (recommended for verifying Firestore from the deployed site), use the Netlify function `netlify/functions/firestore-health` which performs a read of the `test/local-integration` document using the Firebase Admin SDK.

Prerequisites:
- Create a Firebase service account for your project (IAM > Service Accounts) and download the JSON key.
- Add the JSON content as a Netlify environment variable named `FIREBASE_SERVICE_ACCOUNT` (copy the entire JSON as a single value). On the Netlify dashboard: Site settings → Build & deploy → Environment → Environment variables.

Example (Netlify CLI set env locally before deploy):

```powershell
$env:FIREBASE_SERVICE_ACCOUNT=Get-Content -Raw ./service-account.json; netlify deploy --prod --dir=dist
```

(Replace `./service-account.json` with your downloaded key file path; when setting via the Netlify UI paste the JSON into the env value field.)

How to call the function (after deploy):

- Once deployed, call: `https://<your-netlify-site>/.netlify/functions/firestore-health`
- A successful response will be JSON:

```json
{ "ok": true, "exists": true, "data": {"hello":"world", ...}, "timestamp": "..." }
```

If `ok` is false, the function returns an error message.

---

*Built with ❤️ for growing minds.*
