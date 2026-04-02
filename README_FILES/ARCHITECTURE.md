# Project Architecture Guide

This document provides a high-level overview of the **Red Teaming LLM Dashboard** architecture, including system flows and component hierarchies using Mermaid UML diagrams.

## 🌟 Overall System Architecture

The project is split into a **Vite-based React Frontend** and an **Express-based Node.js Backend**. The backend serves as a thin wrapper and data aggregator for the **Promptfoo** evaluation framework.

```mermaid
graph TD
    User([User / Browser])
    Frontend[React Frontend]
    Backend[Express Backend]
    SQLite[(Promptfoo SQLite DB)]
    PromptfooCLI[Promptfoo CLI]

    User -- Interacts with --> Frontend
    Frontend -- REST API Calls --> Backend
    Backend -- Queries / Subprocess --> SQLite
    Backend -- Status Monitoring --> PromptfooCLI
    PromptfooCLI -- Writes to --> SQLite
```

---

## 🎨 Frontend Architecture

The frontend follows a modern React pattern using **Zustand** for global state and **React Query** for server-state synchronization.

```mermaid
graph LR
    subgraph Pages
        AllEvals[All Evals]
        EvalDetail[Eval Detail]
        RedTeamReports[Red Team Reports]
        VulnReport[Vuln Report]
    end

    subgraph Core
        Router[React Router]
        Query[React Query Hooks]
        Zustand[Zustand Store]
    end

    subgraph API
        APIClient[Axios Client]
    end

    Pages -- Navigation --> Router
    Pages -- Fetch Data --> Query
    Query -- Uses --> APIClient
    Pages -- Global State --> Zustand
```

### Key Frontend Components:
- **`VulnReport`**: Top-level page for red-teaming analysis.
- **`EvalDetail`**: Detailed drill-down for evaluation results.
- **`RedTeamReportsTable`**: Specialized table for filtering and listing security evaluations.

---

## 🛠️ Backend Architecture

The backend provides a structured API layer for accessing the `Promptfoo` evaluation data stored in SQLite.

```mermaid
graph TD
    subgraph Routes
        EvalRoutes[evals.ts Routes]
    end

    subgraph Services
        PromptfooSvc[promptfoo.ts Service]
        RunSaverSvc[runSaver.ts Service]
    end

    subgraph Data
        DB[Database Connection]
    end

    EvalRoutes -- Calls --> PromptfooSvc
    PromptfooSvc -- Queries --> DB
    RunSaverSvc -- Manages --> DB
```

### Key Backend Services:
- **`Promptfoo Service`**: Handles complex SQLite queries and data transformations to provide a consistent JSON API for the frontend.
- **`RunSaver Service`**: Manages the persistence of evaluation runs and metadata.

---

## 🔄 Data Flow: Vulnerability Reporting

1.  **Request**: Frontend requests `GET /api/results/:id`.
2.  **Aggregation**: Backend fetches raw `EvaluateSummaryV3` from the SQLite database.
3.  **Transformation**: Frontend uses `deriveVulnReport` (in `src/lib/derive-vuln-report.ts`) to extract:
    -   Severity metrics.
    -   Attack strategies.
    -   Risk categories.
4.  **Display**: Dynamic components (AttackMethods, SeveritySummary, etc.) render the structured report.
