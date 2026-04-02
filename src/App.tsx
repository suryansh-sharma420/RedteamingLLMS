import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import AllEvals from './pages/AllEvals';
import EvalDetail from './pages/EvalDetail';
import RedTeam from './pages/RedTeam';
import RedTeamReports from './pages/RedTeamReports';
import VulnReport from './pages/VulnReport';
import Analytics from './pages/Analytics';
import { TooltipProvider } from '@/components/ui/tooltip';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  console.log('App: Rendering...');
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/evals" replace />} />
              <Route path="/evals" element={<AllEvals />} />
              <Route path="/eval/:id" element={<EvalDetail />} />
              <Route path="/eval/:id/report" element={<VulnReport />} />
              <Route path="/red-team" element={<RedTeam />} />
              <Route path="/vulnerability-reports" element={<RedTeamReports />} />
              <Route path="/analytics" element={<Analytics />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
