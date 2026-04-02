# Debugging & Error Log

This document records the major technical hurdles, errors, and resolutions encountered during the development of the **Red Teaming LLM Dashboard**.

## 🐛 Major Errors and Resolutions

### 1. Data Integrity: "0 Scores" in Evaluation Table
- **Issue**: The evaluation table initially showed 0% scores and empty status badges even for successful runs.
- **Cause**: The `Promptfoo` result object structure was more nested than anticipated; `results` contained meta-data, but the actual test outcomes were stored in `detailedResults` within the provider prompt metrics.
- **Resolution**: Refactored the data traversal logic in `AllEvalsTable.tsx` and the `derive-vuln-report.ts` library to correctly access `detailedResults` and sum the pass/fail counts from the provider-specific metrics.

### 2. UI Stability: "Blank Screen" Audit
- **Issue**: The application occasionally rendered a blank screen on `http://localhost:5173/` during the development of the VulnReport.
- **Cause**: A combination of missing default prop values and `any` type mismatches in a lifecycle-heavy component caused a runtime crash before the error boundary could catch it.
- **Resolution**: Used a Browser subagent to audit the console logs, identifying a null-pointer exception in a table renderer. Added strict null-checks and finalized the TypeScript interfaces to prevent similar crashes.

### 3. Dependency Conflict: Sankey Chart (D3-Sankey)
- **Issue**: Attempting to implement a "Flow Diagram" (Sankey Chart) using `d3-sankey` caused a series of build errors related to missing type definitions and ESM/CommonJS module resolution conflicts.
- **Cause**: The `d3-sankey` package had outdated type definitions that conflicted with the modern Vite/ESM build pipeline.
- **Resolution**: After consultation, the problematic "Flow Diagram" tab was removed from the `RiskSubItemPanel.tsx` component to prioritize build stability and a clean user interface.

### 4. Theme Migration: "Always Dark" Components
- **Issue**: Components like the `EvalDetail.tsx` table and header pills remained dark/black even when the application was toggled to Light Mode.
- **Cause**: The initial UI implementation used hardcoded HEX colors (e.g., `#0f0f0f`, `#1a1a1a`) derived from the original dark-mode design, rather than CSS variables or theme-aware Tailwind classes.
- **Resolution**: Conducted a codebase-wide audit to replace all hardcoded HEX backgrounds and borders with theme-aware classes like `bg-card`, `bg-muted/50`, and `border-border`.

### 5. Backend Type Mismatch (Node.js)
- **Issue**: The API endpoint `GET /api/results/:id` failed intermittently with a "Parameter type mismatch" error.
- **Cause**: The Express route was passing a `string | string[]` query parameter directly into a function expecting a single `string`, causing a TypeScript validation failure in the backend.
- **Resolution**: Added explicit type casting and validation in `backend/src/routes/evals.ts` to ensure query parameters are correctly handled before processing.

---

## 📈 Performance & Usability Tweaks
- **Prompt Truncation**: Fixed an issue where long system prompts would stretch the page header. Implemented a "Show More / Show Less" toggle.
- **Navigation Feedback**: Added breadcrumbs and prominent "Back" buttons to the detail pages to improve the user flow after completing a deep-dive analysis.
- **Target Label Extraction**: Refined the logic for extracting target names, prioritizing human-readable labels from the `config.providers` array over internal short-IDs (e.g., `akc`, `uq6`).
