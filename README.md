# Think-Feel-Play (pequeMente)

**Think-Feel-Play** is an interactive educational platform designed to help children develop emotional intelligence (EQ) and logical reasoning (IQ) through engaging gameplay.

> **"Little Mind, Big Potential"** — The world's first Thinking Operating System

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [**Design System v2.1**](./DESIGN_SYSTEM.md) | Colors, typography, motion, themes |
| [**Master Design Framework v3.2**](./MASTER_DESIGN_FRAMEWORK.md) | Product vision, age-specific design, implementation plan |
| [**Implementation Complete**](./IMPLEMENTATION_COMPLETE.md) | ✨ **NEW** Phase 1 completion summary |
| [**Quick Start Guide**](./QUICK_START.md) | ✨ **NEW** Team implementation guide |
| [**Testing Plan**](./TESTING_PLAN.md) | ✨ **NEW** Comprehensive test cases |
| [**Deployment Checklist**](./DEPLOYMENT_CHECKLIST.md) | ✨ **NEW** Production readiness |
| [**Executive Summary**](./EXECUTIVE_SUMMARY.md) | ✨ **NEW** Stakeholder overview |
| [**Implementation Status**](./IMPLEMENTATION_STATUS.md) | Component completion tracking |
| [**UX Spec Implementation Notes**](./docs/UX_SPEC_IMPLEMENTATION_NOTES.md) | Spec-to-code mapping |
| [Technical Documentation](./TECHNICAL_DOCS.md) | Architecture, data models |
| [Admin Content Guide](./ADMIN_CONTENT_GUIDE.md) | Content management |

### 🎉 Latest Updates (January 24, 2026)
- ✅ **Language Switcher**: Mid-game translation for 5 languages
- ✅ **Content Expansion**: 11 new questions for teens & preteens
- ✅ **Enhanced UI**: Better ConsequenceCard storytelling layout
- ✅ **Emotion System**: 18 emotion types (was 10)
- ✅ **Documentation**: Complete guides for team

## 🎮 Demo Pages

Start the dev server and visit these URLs:

| URL | Description |
|-----|-------------|
| `/ftue-demo` | First-Time User Experience (10-step onboarding) |
| `/app-demo` | Main App Architecture (Home, Games, Dashboards) |
| `/privacy-demo` | Privacy Compliance (COPPA/GDPR) |
| `/skill-tree-demo` | Skill Tree Component (4 age variants) |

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

### Games
*   **Think & Feel**: Social-emotional learning scenarios
*   **Tower of Hanoi**: Planning and problem-solving
*   **Santa Delivery**: Route optimization (BFS/DFS)
*   **Logic Detectives**: Cognitive puzzles
*   **Word Sudoku**: Language + logic

### Platform
*   **FTUE Onboarding**: COPPA-compliant 10-step flow
*   **Privacy Compliance**: GDPR, UK AADC, India DPDP, UAE
*   **Parent Dashboard**: Professional analytics
*   **Teacher Dashboard**: Class management (B2B)
*   **Skill Tree**: 4 age-adaptive variants
*   **Multi-Language**: EN, ES, HI, DE, AR (with RTL)

## 🛠️ Tech Stack

*   React + TypeScript
*   Vite
*   Tailwind CSS
*   Shadcn UI
*   Framer Motion
*   Firebase (Auth, Firestore)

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
