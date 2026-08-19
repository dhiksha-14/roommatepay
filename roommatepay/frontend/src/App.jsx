import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { GroupProvider } from './context/GroupContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Group from './pages/Group';
import AddExpense from './pages/AddExpense';
import RecurringPayments from './pages/RecurringPayments';
import Balances from './pages/Balances';
import ExpenseHistory from './pages/ExpenseHistory';
import Profile from './pages/Profile';

function Protected({ children }) {
  return (
    <ProtectedRoute>
      <GroupProvider>
        <AppLayout>{children}</AppLayout>
      </GroupProvider>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <CurrencyProvider>
        <AuthProvider>
          <BrowserRouter>
            <Toaster position="top-center" toastOptions={{ duration: 3000 }} />
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
              <Route path="/group" element={<Protected><Group /></Protected>} />
              <Route path="/add-expense" element={<Protected><AddExpense /></Protected>} />
              <Route path="/recurring" element={<Protected><RecurringPayments /></Protected>} />
              <Route path="/balances" element={<Protected><Balances /></Protected>} />
              <Route path="/history" element={<Protected><ExpenseHistory /></Protected>} />
              <Route path="/profile" element={<Protected><Profile /></Protected>} />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </CurrencyProvider>
    </ThemeProvider>
  );
}
