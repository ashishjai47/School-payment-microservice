import { Routes, Route, Outlet, Navigate, NavLink } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import TransactionsPage from './pages/TransactionPage';
import SchoolTransactionsPage from './pages/SchoolTransactionsPage';
import StatusCheckPage from './pages/CheckPaymentStatus';
import { ModeToggle } from './components/mode-toggle';

// Route guard remains the same
const ProtectedRoute = () => {
  const token = localStorage.getItem('authToken');
  return token ? <Outlet /> : <Navigate to="/login" replace />;
};


const DashboardLayout = () => {

  const getNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `transition-colors ${isActive
      ? 'text-indigo-600 dark:text-indigo-400'
      : 'text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400'
    }`;

  return (

    <div className="bg-gray-50 dark:bg-gray-950 min-h-screen">

      <header className="bg-white dark:bg-gray-900 shadow-sm border-b dark:border-gray-800">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">

          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-50">School Payments</h1>
          <nav className="flex items-center gap-6 text-sm font-medium">
            <NavLink to="/" className={getNavLinkClass}>
              Overview
            </NavLink>
            <NavLink to="/school" className={getNavLinkClass}>
              By School
            </NavLink>
            <NavLink to="/status" className={getNavLinkClass}>
              Check Status
            </NavLink>
          </nav>
          <ModeToggle />
        </div>
      </header>
      <main className="container mx-auto p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
};

// Main App component routes
function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<TransactionsPage />} />
          <Route path="/school" element={<SchoolTransactionsPage />} />
          <Route path="/status" element={<StatusCheckPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;

