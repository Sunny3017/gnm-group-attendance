import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Layout from './components/layout/Layout';
import LoginPage from './pages/auth/LoginPage';
import LoadingScreen from './components/LoadingScreen';

// Lazy-load all route components for smaller initial bundle
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const EmployeeDashboard = lazy(() => import('./pages/employee/EmployeeDashboard'));
const EmployeeManagement = lazy(() => import('./pages/admin/EmployeeManagement'));
const AttendanceManagement = lazy(() => import('./pages/admin/AttendanceManagement'));
const LeaveManagement = lazy(() => import('./pages/admin/LeaveManagement'));
const ChannelPartnerManagement = lazy(() => import('./pages/admin/AdminChannelPartners'));
const PayrollManagement = lazy(() => import('./pages/admin/PayrollManagement'));
const EmployeeAttendance = lazy(() => import('./pages/employee/EmployeeAttendance'));
const EmployeePayroll = lazy(() => import('./pages/employee/EmployeePayroll'));
const EmployeeChannelPartners = lazy(() => import('./pages/employee/EmployeeChannelPartners'));
const AdminSiteVisits = lazy(() => import('./pages/admin/AdminSiteVisits'));
const EmployeeSiteVisits = lazy(() => import('./pages/employee/EmployeeSiteVisits'));
const AdminSourcing = lazy(() => import('./pages/admin/AdminSourcing'));
const EmployeeSourcing = lazy(() => import('./pages/employee/EmployeeSourcing'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'));

const App = () => {
  const { userInfo } = useSelector((state) => state.auth);

  return (
    <Router>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route path="/login" element={!userInfo ? <LoginPage /> : <Navigate to="/" />} />

          <Route path="/" element={userInfo ? <Layout /> : <Navigate to="/login" />}>
            <Route index element={userInfo?.role === 'Admin' ? <AdminDashboard /> : <EmployeeDashboard />} />
            <Route path="settings" element={<SettingsPage />} />

            {/* Admin Routes */}
            {userInfo?.role === 'Admin' && (
              <>
                <Route path="employees" element={<EmployeeManagement />} />
                <Route path="attendance" element={<AttendanceManagement />} />
                <Route path="leaves" element={<LeaveManagement />} />
                <Route path="channel-partners" element={<ChannelPartnerManagement />} />
                <Route path="site-visits" element={<AdminSiteVisits />} />
                <Route path="sourcing" element={<AdminSourcing />} />
                <Route path="payroll" element={<PayrollManagement />} />
              </>
            )}

            {/* Employee Routes */}
            {userInfo?.role === 'Employee' && (
              <>
                <Route path="attendance" element={<EmployeeAttendance />} />
                <Route path="channel-partners" element={<EmployeeChannelPartners />} />
                <Route path="site-visits" element={<EmployeeSiteVisits />} />
                <Route path="sourcing" element={<EmployeeSourcing />} />
                <Route path="payroll" element={<EmployeePayroll />} />
              </>
            )}
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
};

export default App;
