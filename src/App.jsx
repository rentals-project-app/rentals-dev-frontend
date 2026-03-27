import { Routes, Route, Navigate } from 'react-router-dom';
import { useUser } from './context/UserContext';

// Auth Pages
import Login from './components/pages/Auth/Login';
import Register from './components/pages/Auth/Register';
import ForgotPassword from './components/pages/Auth/ForgotPassword';
import ResetPassword from './components/pages/Auth/ResetPassword';
import PublicTrack from './components/pages/Auth/PublicTrack';

// Admin Layout & Pages
import Layout from './components/ui/Layout/Layout';
import Dashboard from './components/pages/Dashboard/Dashboard';
import Buildings from './components/pages/Buildings/Buildings';
import Rooms from './components/pages/Rooms/Rooms';
import RoomDetail from './components/pages/Rooms/RoomDetail';
import Tenants from './components/pages/Tenants/Tenants';
import Bookings from './components/pages/Bookings/Bookings';
import Contracts from './components/pages/Contracts/Contracts';
import Invoices from './components/pages/Invoices/Invoices';
import Payments from './components/pages/Payments/Payments';
import Maintenance from './components/pages/Maintenance/Maintenance';
import UsersPage from './components/pages/Users/Users';
import RolesPage from './components/pages/Roles/Roles';
import PermissionsPage from './components/pages/Permissions/Permissions';
import NotificationsPage from './components/pages/Notifications/Notifications';
import Settings from './components/pages/Settings/Settings';

// Tenant Layout & Pages
import TenantLayout from './components/tenant/Layout/TenantLayout';
import QRScan from './components/tenant/pages/Scan/QRScan';
import BookingForm from './components/tenant/pages/Booking/BookingForm';
import PaymentFlow from './components/tenant/pages/Payment/PaymentFlow';
import RoomDetails from './components/tenant/pages/Room/RoomDetails';
import BookingTracking from './components/tenant/pages/Track/BookingTracking';
import TrackDetail from './components/tenant/pages/Track/TrackDetail';

const ProtectedRoute = ({ children }) => {
  const { currentUser, loading } = useUser();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};



function App() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/track-request" element={<PublicTrack />} />

      {/* Admin Dashboard (Protected) */}
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        
        <Route path="buildings"  element={<Buildings />} />
        <Route path="rooms"       element={<Rooms />} />
        <Route path="rooms/:id"   element={<RoomDetail />} />
        <Route path="tenants"     element={<Tenants />} />
        <Route path="bookings"    element={<Bookings />} />
        <Route path="maintenance" element={<Maintenance />} />
        <Route path="contracts"   element={<Contracts />} />
        <Route path="invoices"    element={<Invoices />} />
        <Route path="payments"    element={<Payments />} />
        <Route path="users"       element={<UsersPage />} />
        <Route path="roles"       element={<RolesPage />} />
        <Route path="permissions" element={<PermissionsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="settings"    element={<Settings />} />
        <Route path="scan"        element={<QRScan />} />
        <Route path="track"       element={<BookingTracking />} />
        <Route path="track/:id"   element={<TrackDetail />} />

        {/* Redirects for legacy routes */}
        <Route path="user-profiles" element={<Navigate to="/settings" replace />} />
        <Route path="profile"       element={<Navigate to="/settings" replace />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />

      {/* Tenant Interface */}
      <Route path="/tenant" element={<TenantLayout />}>
        <Route index element={<Navigate to="/tenant/scan" replace />} />
        <Route path="scan" element={<QRScan />} />
        <Route path="booking" element={<BookingForm />} />
        <Route path="payment" element={<PaymentFlow />} />
        <Route path="room/:id" element={<RoomDetails />} />
        <Route path="track" element={<BookingTracking />} />
        <Route path="track/:id" element={<TrackDetail />} />
      </Route>
    </Routes>
  );
}

export default App;
