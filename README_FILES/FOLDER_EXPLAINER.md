# Folder and File Explainer

This document provides a detailed walkthrough of the **Red Teaming LLM Dashboard** codebase, explaining the purpose and logic of every major directory and file.

## 🏗️ Project Root

The root directory contains configuration files for the entire project, including build tools, TypeScript settings, and Tailwind CSS.

- **`node_modules/`**: Contains all external dependencies for the frontend application.
- **`package.json`**: The heart of the frontend project, defining metadata, dependencies, and execution scripts like `npm run dev` and `npm run build`.
- **`tsconfig.json`**: Global TypeScript configuration, ensuring consistent type-checking and module resolution across the frontend.
- **`tailwind.config.js`**: Customizes the Tailwind CSS framework, defining colors, spacing, and the dark mode strategy used throughout the UI.
- **`vite.config.ts`**: The build configuration for Vite, handling plugin integration (like React and TS support) and dev server settings.

---

## 🎨 Frontend (`src/`)

The `src` directory contains the source code for the React frontend, following a modular component-based architecture.

### `/components`
UI components are split into domain-specific subdirectories for better organization.

#### `/components/evals`
Components for managing and displaying standard model evaluations.
- **`AllEvalsTable.tsx`**: A data table showing an overview of all evaluations, including ID, Created Date, and Pass Rate.
- **`EvalResultRow.tsx`**: Renders a single row in the evaluation detail table, including variables, outputs, and status badges.
- **`DetailModal.tsx`**: A comprehensive slide-over or dialog that displays the full raw data and grading logic for a single test result.
- **`EvalActionsDropdown.tsx`**: A utility component providing actions for an individual evaluation, such as exporting to JSON or re-running.

#### `/components/redteam`
Specialized components for security analysis and vulnerability reporting.
- **`VulnReportHeader.tsx`**: The top section of the vulnerability report, showing target info, dates, and a toggleable system prompt.
- **`SeveritySummary.tsx`**: A visual breakdown of identified vulnerabilities categorized by severity (Critical, High, Medium, Low).
- **`AttackMethods.tsx`**: A metrics-driven component displaying the strategies used by the red-team and their corresponding success rates.
- **`RiskCategories.tsx`**: Groups and lists detailed vulnerabilities by risk type (e.g., Harmful Content, PII Leakage).
- **`VulnerabilitiesTable.tsx`**: A low-level table detailing each individual failed probe and the reason for the failure.

#### `/components/ui`
Shared Shadcn UI components.
- **`button.tsx`, `badge.tsx`, `table.tsx`, etc.**: Atomic UI primitives used as building blocks for more complex features.

### `/pages`
Top-level page components and routing destinations.
- **`AllEvals.tsx`**: The entry point for browsing all general evaluations.
- **`EvalDetail.tsx`**: The main interface for drilling down into the results of a specific evaluation run.
- **`RedTeamReports.tsx`**: A focused list of all security-based red-team evaluations.
- **`VulnReport.tsx`**: The comprehensive landing page for analyzing a single red-team scan, incorporating attack methods and risk categories.

### `/hooks`
Custom React hooks for server-state management using TanStack Query.
- **`useEvals.ts`**: Fetches the list of all available evaluations from the backend.
- **`useEvalDetail.ts`**: Fetches the full detailed results and configuration for a specific evaluation by its ID.

### `/lib`
Shared utilities, API clients, and data transformation logic.
- **`api.ts`**: The core API client using Axios, defining the expected response types for all backend endpoints.
- **`derive-vuln-report.ts`**: The transformation engine that maps raw Promptfoo result objects into structured Vulnerability Report data.
- **`utils.ts`**: Standard utility functions, such as `cn` for Tailwind class merging.

### `/store`
Global client-side state management using Zustand.
- **`useEvalsStore.ts`**: Manages table-related state like selected rows, search queries, and visible columns.
- **`useThemeStore.ts`**: Orchestrates the light/dark mode preference across the entire application.

---

## 🛠️ Backend (`backend/`)

The backend is an Express.js server that interacts directly with the Promptfoo data layer.

- **`backend/package.json`**: Defines server-side dependencies and scripts (e.g., `npm run dev` with ts-node).
- **`backend/src/server.ts`**: The main entry point, initializing the Express application, setting up CORS, and registering routes.
- **`backend/src/routes/evals.ts`**: Defines the API endpoints for fetching evaluation lists and individual result details.
- **`backend/src/services/promptfoo.ts`**: The core service layer that interfaces with the Promptfoo SQLite database to retrieve and format evaluation data.
- **`backend/src/services/runSaver.ts`**: A secondary service responsible for ensuring evaluation runs are properly metadata-tagged and persisted.
- **`backend/src/db/`**: Contains the logic for connecting to and initializing the SQLite database used by Promptfoo.
