# Red Teaming LLM Dashboard

A modern, high-performance web dashboard for analyzing and managing Large Language Model (LLM) evaluations and red-teaming vulnerability scans. Built on top of the `Promptfoo` evaluation framework, this platform provides deep insights into model safety, risk categories, and attack success rates.

## 🚀 Key Features

- **Red Team Reports Table**: Aggregated view of all security-focused evaluations with one-click access to detailed vulnerability reports.
- **Vulnerability Drill-down**:
    - **Severity Summary**: High-level breakdown of Critical, High, Medium, and Low risks.
    - **Attack Method Analysis**: Breakdown of strategies used (e.g., Jailbreak, Prompt Injection) and their success rates.
    - **Risk Category Grouping**: Visual grouping of vulnerabilities by risk type (e.g., Harmful Content, Unauthorized Access).
- **All Evals Management**: Centralized hub for tracking all model evaluations, including non-security tests.
- **Evaluation Detail**:
    - Dual-column "Variables vs Outputs" view for side-by-side comparison.
    - Draggable column resizing for tailored analysis.
    - Full system prompt visibility and export-to-JSON functionality.
- **Theme Support**: Fully responsive design with advanced Light and Dark mode support.
- **Real-time Data**: Seamless integration with a custom Express backend and Promptfoo's SQLite database.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React + Vite
- **Styling**: Tailwind CSS + Shadcn UI
- **State Management**: Zustand
- **Data Fetching**: React Query (TanStack Query)
- **Icons**: Lucide React
- **Animations**: Framer Motion (Transitions)

### Backend
- **Runtime**: Node.js / TypeScript
- **Framework**: Express.js
- **Database**: SQLite (Promptfoo native)
- **Tooling**: Promptfoo CLI integration

## 📦 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd RedTeamingLLMs
   ```

2. **Setup Backend**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   *The backend will run on `http://localhost:3000`*

3. **Setup Frontend**:
   ```bash
   cd ..
   npm install
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173`*

## 📖 Documentation

- [Architecture Guide](file:///d:/Tech_Mahindra/RedTeamingLLMs/ARCHITECTURE.md): Detailed UML diagrams and system flow.
- [Folder & File Explainer](file:///d:/Tech_Mahindra/RedTeamingLLMs/FOLDER_EXPLAINER.md): Deep-dive into the codebase structure.
- [Debugging & Error Log](file:///d:/Tech_Mahindra/RedTeamingLLMs/DEBUGGING_LOG.md): Record of technical hurdles and solutions during development.

## 🛡️ License
Distributed under the MIT License.
