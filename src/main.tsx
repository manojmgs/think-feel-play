import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { runMigrations } from "./services/storage/migrations";

// Run migrations on app startup
runMigrations();

createRoot(document.getElementById("root")!).render(<App />);
