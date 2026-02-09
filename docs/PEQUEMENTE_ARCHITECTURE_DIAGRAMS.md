# pequeMente — Architecture Diagrams (Frontend + Backend + Auth + DB)

This doc gives **shareable diagrams** of how pequeMente is wired end-to-end, with special attention to **FTUE routing**.

> Diagrams are written in **Mermaid** so they render in GitHub and most Markdown viewers.

---

## 0) One-page diagram (everything on one canvas)

```mermaid
flowchart LR
  %% Clients
  Kid[Kid Browser]:::client
  Parent[Parent Browser]:::client
  Teacher[Teacher Browser]:::client

  %% Frontend hosting
  Netlify[Netlify
React + Vite SPA
CDN + HTTPS]:::infra

  %% Auth
  Firebase[Firebase Auth]:::saas

  %% Backend hosting
  Hostinger[Hostinger VPS/Hosting
Node.js API
(Express/Fastify/etc.)]:::infra

  %% Database
  Maria[(MariaDB)]:::db

  %% Local storage
  LS[(localStorage
FTUE flags + local-first profiles)]:::storage

  %% Edges
  Kid -->|HTTPS| Netlify
  Parent -->|HTTPS| Netlify
  Teacher -->|HTTPS| Netlify

  Netlify -->|OAuth/token flows| Firebase
  Netlify -->|HTTPS JSON API
Authorization: Bearer <idToken>| Hostinger

  Hostinger -->|verify token / admin SDK| Firebase
  Hostinger -->|SQL| Maria

  Netlify --> LS

  %% Notes
  classDef client fill:#eef,stroke:#88a;
  classDef infra fill:#efe,stroke:#6a6;
  classDef saas fill:#ffe,stroke:#aa6;
  classDef db fill:#fef,stroke:#a6a;
  classDef storage fill:#eef,stroke:#88a,stroke-dasharray: 5 5;
```

---

## 1) System Context (high level)

```mermaid
flowchart LR
  Child[Kid Device
Browser / Mobile] -->|HTTPS| FE[Frontend SPA
(Vite + React)]
  Parent[Parent Device] -->|HTTPS| FE
  Teacher[Teacher Device] -->|HTTPS| FE

  FE -->|Auth| Firebase[Firebase Auth]
  FE -->|API calls| BE[Backend API
(Node/TS services)]

  BE --> DB[(Database)]
  BE -->|Admin SDK / tokens| Firebase

  FE -->|Local-first state| LS[(localStorage)]
```

---

## 2) Frontend Runtime Architecture (routing + state)

```mermaid
flowchart TD
  App[src/App.tsx
BrowserRouter + Routes]

  App --> Index[/ route: "/"
src/pages/Index.tsx/]
  App --> FTUE[/ route: "/ftue"
src/pages/FTUE.tsx/]
  App --> ParentDash[/ route: "/parent"
ParentDashboard/]
  App --> TeacherDash[/ route: "/teacher"
TeacherDashboard/]

  Index -->|ftueRequired === true| FTUEFlow[FTUEFlow
src/components/ftue/FTUEFlow.tsx]
  Index -->|ftueRequired === false| Guard[TeacherEntryGuard
src/components/auth/TeacherEntryGuard.tsx]
  Guard -->|teacher/college admin| TeacherDash
  Index --> Game[ThinkFeelGame]

  FTUE -->|renders when required| FTUEFlow
  FTUE -->|if completed + not required| Index

  FTUEFlow -->|onComplete(role=kid)| Index
  FTUEFlow -->|onComplete(role=parent)| Index
  FTUEFlow -->|onComplete(role=teacher)| TeacherDash

  FTUEFlow --> LS[(localStorage flags
ftue + parent portal)]
  Index --> LS
```

---

## 3) FTUE Completion Routing (Kid / Parent / Teacher)

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant FE as Frontend (Index/FTUE)
  participant FTUE as FTUEFlow
  participant LS as localStorage
  participant AUTH as AuthContext/Firebase
  participant ROUTER as React Router

  U->>FE: Open / (Index)
  FE->>LS: read pequemente_ftue_completed
  FE->>FE: compute ftueRequired

  alt ftueRequired = true
    FE->>FTUE: render FTUEFlow
    FTUE->>LS: persist state (pequemente_ftue_state)
    FTUE->>LS: set pequemente_ftue_completed='true'

    alt role = parent
      FTUE-->>FE: onComplete(finalState)
      FE->>LS: set pequemente_parent_ftue_redirect='true'
      FE->>AUTH: markUserAsParent(email)
      FE->>ROUTER: navigate('/')
      FE->>LS: effect reads parent redirect flag
      FE->>LS: remove redirect flag
      FE->>ROUTER: navigate('/parent')

    else role = teacher
      FTUE-->>FE: onComplete(finalState)
      FE->>ROUTER: navigate('/teacher')

    else role = kid
      FTUE-->>FE: onComplete(finalState)
      FE->>FE: create local kid profile (if missing)
      FE->>ROUTER: navigate('/')
    end

  else ftueRequired = false
    FE->>FE: show game shell
    FE->>FE: TeacherEntryGuard may redirect
  end
```

---

## 4) Auth + Role Gating (teacher/college admins)

```mermaid
flowchart LR
  FE[Frontend: /]
  Guard[TeacherEntryGuard]
  Role{user.role/userType}

  FE --> Guard --> Role
  Role -->|teacherAdmin/teacher-admin| Teacher[/navigate('/teacher')/]
  Role -->|collegeAdmin/college-admin| Teacher
  Role -->|everyone else| Stay[stay on / (game shell)]

  note right of Stay
    Parents are intentionally NOT auto-redirected.
    They can use both / and /parent.
  end
```

---

## 5) Data & Storage (Local-first + Backend sync)

```mermaid
flowchart TB
  subgraph Device[Client Device]
    LS[(localStorage)]
    Profiles[Kid profiles
(local-first)]
    FTUEState[FTUE progress
pequemente_ftue_state]
    Flags[Flags
ftue_completed, parent_portal_enabled]
  end

  subgraph FE[Frontend]
    usePlayerProfile[usePlayerProfile hook]
    CloudSync[CloudSyncContext]
  end

  subgraph BE[Backend]
    ParentAPI[Parent APIs
(consent/linkPending/etc.)]
    ProfileAPI[Profile/session APIs]
  end

  subgraph DB[Database]
    SQL[(Relational DB
(sequelize))]
  end

  usePlayerProfile --> LS
  LS --> Profiles
  LS --> FTUEState
  LS --> Flags

  FE -->|when auth appears| CloudSync -->|sync| BE
  BE --> SQL
  FE -->|best-effort consent sync| ParentAPI
```

---

## 6) Deployment View (Netlify + Hostinger + MariaDB)

```mermaid
flowchart LR
  subgraph Users
    Browser[Kid/Parent/Teacher Browser]
  end

  subgraph Netlify[Netlify (Frontend)]
    CDN[CDN + HTTPS]
    SPA[React/Vite SPA
(static assets)]
  end

  subgraph Firebase[Firebase]
    Auth[Firebase Auth]
  end

  subgraph Hostinger[Hostinger (Backend)]
    ReverseProxy[Reverse proxy
(Nginx/Apache)]
    NodeAPI[Node.js API
PM2/systemd]
  end

  subgraph DB[Hostinger (DB) or Managed]
    Maria[(MariaDB)]
  end

  Browser -->|HTTPS| CDN --> SPA
  SPA -->|Sign-in / token| Auth
  SPA -->|HTTPS JSON API + Bearer token| ReverseProxy --> NodeAPI

  NodeAPI -->|Verify token| Auth
  NodeAPI -->|SQL| Maria
```

### Deployment notes (practical)
- **CORS**: backend must allow the Netlify origin (e.g. `https://<your-site>.netlify.app`) and any custom domain.
- **TLS**: terminate HTTPS at Netlify (frontend) and at your Hostinger reverse proxy (backend). Avoid calling a non-HTTPS API from an HTTPS app.
- **Environment variables**:
  - Frontend (Netlify): `VITE_API_BASE_URL`, Firebase config, etc.
  - Backend (Hostinger): DB credentials, Firebase Admin/service config, allowed origins.
- **Auth tokens**: frontend sends `Authorization: Bearer <FirebaseIdToken>`; backend verifies before accessing MariaDB.

---

## Source-of-truth code anchors

- Routes: `src/App.tsx`
- Root routing + FTUE completion handling: `src/pages/Index.tsx`
- `/ftue` route behavior: `src/pages/FTUE.tsx`
- FTUE orchestration + completion persistence: `src/components/ftue/FTUEFlow.tsx`
- Teacher/college admin redirect: `src/components/auth/TeacherEntryGuard.tsx`
- FTUE required gate: `src/hooks/usePlayerProfile.ts`
