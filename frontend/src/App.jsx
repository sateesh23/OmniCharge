import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminRoute from './components/common/AdminRoute';
import UserLayout from './layouts/UserLayout';
import AdminLayout from './layouts/AdminLayout';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminSetup from './pages/AdminSetup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import BrowsePlans from './pages/BrowsePlans';
import RechargePage from './pages/RechargePage';
import MyHistory from './pages/MyHistory';
import UserProfile from './pages/UserProfile';
import NotificationsPage from './pages/NotificationsPage';
import AdminOverview from './pages/admin/AdminOverview';
import AdminUsers from './pages/admin/AdminUsers';
import AdminOperators from './pages/admin/AdminOperators';
import AdminPlans from './pages/admin/AdminPlans';
import AdminRecharges from './pages/admin/AdminRecharges';
import AdminPayments from './pages/admin/AdminPayments';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminApiConsole from './pages/admin/AdminApiConsole';

function App() {
  const location = useLocation();
  const isInternal = location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/admin') || 
                    location.pathname.startsWith('/browse-plans') || location.pathname.startsWith('/recharge') ||
                    location.pathname.startsWith('/history') || location.pathname.startsWith('/profile') ||
                    location.pathname.startsWith('/notifications');

  return (
    <>
      {!isInternal && <Navbar />}
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-setup" element={<AdminSetup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<UserLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/browse-plans" element={<BrowsePlans />} />
            <Route path="/recharge" element={<RechargePage />} />
            <Route path="/recharge/:planId" element={<RechargePage />} />
            <Route path="/history" element={<MyHistory />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/notifications" element={<NotificationsPage />} />
          </Route>
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/overview" replace />} />
            <Route path="overview" element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="operators" element={<AdminOperators />} />
            <Route path="plans" element={<AdminPlans />} />
            <Route path="recharges" element={<AdminRecharges />} />
            <Route path="payments" element={<AdminPayments />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="api-console" element={<AdminApiConsole />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
