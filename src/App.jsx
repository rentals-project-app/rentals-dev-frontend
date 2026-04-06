import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './components/pages/Landing/Landing';
import BrowseRentals from './components/pages/BrowseRentals/BrowseRentals';
import PublicRoomDetail from './components/pages/BrowseRentals/PublicRoomDetail';
import PublicBookingForm from './components/pages/BrowseRentals/PublicBookingForm';
import { useUser } from './context/UserContext';
import Guide from './components/pages/Public/Guide';
import Contact from './components/pages/Public/Contact';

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
import TenantFavorites from './components/tenant/pages/Favorites/TenantFavorites';
import Tenants from './components/pages/Tenants/Tenants';
import Bookings from './components/pages/Bookings/Bookings';
import Contracts from './components/pages/Contracts/Contracts';
import Invoices from './components/pages/Invoices/Invoices';
import Payments from './components/pages/Payments/Payments';
import Maintenance from './components/pages/Maintenance/Maintenance';
import UsersPage from './components/pages/Users/Users';
import OwnersPage from './components/pages/Owners/Owners';
import RolesPage from './components/pages/Roles/Roles';
import PermissionsPage from './components/pages/Permissions/Permissions';
import NotificationsPage from './components/pages/Notifications/Notifications';
import Settings from './components/pages/Settings/Settings';
import ActivityLogs from './components/pages/ActivityLogs/ActivityLogs';

// Tenant Layout & Pages
import TenantLayout from './components/tenant/Layout/TenantLayout';
import QRScan from './components/tenant/pages/Scan/QRScan';
import Welcome from './components/tenant/pages/Welcome/Welcome';
import BookingForm from './components/tenant/pages/Booking/BookingForm';
import PaymentFlow from './components/tenant/pages/Payment/PaymentFlow';
import TenantPayments from './components/tenant/pages/Payment/TenantPayments';
import RoomDetails from './components/tenant/pages/Room/RoomDetails';
import BookingTracking from './components/tenant/pages/Track/BookingTracking';
import TrackDetail from './components/tenant/pages/Track/TrackDetail';
import TenantSettings from './components/tenant/pages/Settings/TenantSettings';
import TenantMaintenance from './components/tenant/pages/Maintenance/TenantMaintenance';
import TenantInvoices from './components/tenant/pages/Invoices/TenantInvoices';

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

  const isTenant = currentUser?.roles?.some(r => r.toLowerCase().includes('tenant'));
  if (isTenant) {
    return <Navigate to="/tenant" replace />;
  }
  
  return children;
};

const RequirePermission = ({ permission, children }) => {
  const { permissions, loading } = useUser();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const hasPermission = permissions.some(p => p.name === permission);
  if (!hasPermission) return <Navigate to="/dashboard" replace />;

  return children;
};

const TenantRoute = ({ children }) => {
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

  const isTenant = currentUser?.roles?.some(r => r.toLowerCase().includes('tenant'));
  if (!isTenant) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const SmartRedirect = () => {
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

  const isTenant = currentUser?.roles?.some(r => r.toLowerCase().includes('tenant'));
  return <Navigate to={isTenant ? '/tenant' : '/dashboard'} replace />;
};



function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<BrowseRentals />} />
      <Route path="/home" element={<BrowseRentals />} />
      <Route path="/browse" element={<BrowseRentals />} />
      <Route path="/rentals" element={<BrowseRentals />} />
      <Route path="/guide" element={<Guide />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/room/:id" element={<PublicRoomDetail />} />
      <Route path="/booking/:id" element={<PublicBookingForm />} />

      {/* Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/track-request" element={<PublicTrack />} />

      {/* Admin Dashboard (Protected) */}
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/buildings"  element={<RequirePermission permission="Buildings.View"><Buildings /></RequirePermission>} />
        <Route path="/rooms"       element={<RequirePermission permission="Rooms.View"><Rooms /></RequirePermission>} />
        <Route path="/rooms/:id"   element={<RequirePermission permission="Rooms.View"><RoomDetail /></RequirePermission>} />
        <Route path="/tenants"     element={<RequirePermission permission="Tenants.View"><Tenants /></RequirePermission>} />
        <Route path="/bookings"    element={<RequirePermission permission="Booking.View"><Bookings /></RequirePermission>} />
        <Route path="/maintenance" element={<RequirePermission permission="Maintenance.View"><Maintenance /></RequirePermission>} />
        <Route path="/contracts"   element={<RequirePermission permission="Contract.View"><Contracts /></RequirePermission>} />
        <Route path="/invoices"    element={<RequirePermission permission="Invoice.View"><Invoices /></RequirePermission>} />
        <Route path="/payments"    element={<RequirePermission permission="Payment.View"><Payments /></RequirePermission>} />
        <Route path="/users"       element={<RequirePermission permission="Users.View"><UsersPage /></RequirePermission>} />
        <Route path="/owners"      element={<RequirePermission permission="Users.View"><OwnersPage /></RequirePermission>} />
        <Route path="/roles"       element={<RequirePermission permission="Roles.View"><RolesPage /></RequirePermission>} />
        <Route path="/permissions" element={<RequirePermission permission="Permissions.View"><PermissionsPage /></RequirePermission>} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/activity-logs" element={<RequirePermission permission="ActivityLogs.View"><ActivityLogs /></RequirePermission>} />
        <Route path="/settings"    element={<Settings />} />
        <Route path="/scan"        element={<RequirePermission permission="Scan.View"><QRScan /></RequirePermission>} />
        <Route path="/track"       element={<RequirePermission permission="Track.View"><BookingTracking /></RequirePermission>} />
        <Route path="/track/:id"   element={<RequirePermission permission="Track.View"><TrackDetail /></RequirePermission>} />

        {/* Redirects for legacy routes */}
        <Route path="/user-profiles" element={<Navigate to="/settings" replace />} />
        <Route path="/profile"       element={<Navigate to="/settings" replace />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<SmartRedirect />} />

      {/* Tenant Interface */}
      <Route path="/tenant" element={<TenantRoute><TenantLayout /></TenantRoute>}>
        <Route index element={<Welcome />} />
        <Route path="welcome" element={<Welcome />} />
        <Route path="scan" element={<QRScan />} />
        <Route path="booking" element={<BookingForm />} />
        <Route path="payment" element={<TenantPayments />} />
        <Route path="payment/new" element={<PaymentFlow />} />
        <Route path="invoices" element={<TenantInvoices />} />
        <Route path="room/:id" element={<RoomDetails />} />
        <Route path="track" element={<BookingTracking />} />
        <Route path="track/:id" element={<TrackDetail />} />
        <Route path="maintenance" element={<TenantMaintenance />} />
        <Route path="favorites" element={<TenantFavorites />} />
        <Route path="settings" element={<TenantSettings />} />
      </Route>
    </Routes>
  );
}

export default App;
