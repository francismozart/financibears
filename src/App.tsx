import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Index from './pages/Index';
import Transactions from './pages/Transactions';
import NewTransaction from './pages/NewTransaction';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import CreditCards from './pages/CreditCards';
import RecurringTransactions from './pages/RecurringTransactions';
import MonthlyDashboard from './pages/MonthlyDashboard';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/transactions/new" element={<NewTransaction />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/credit-cards" element={<CreditCards />} />
          <Route path="/recurring" element={<RecurringTransactions />} />
          <Route path="/monthly" element={<MonthlyDashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;