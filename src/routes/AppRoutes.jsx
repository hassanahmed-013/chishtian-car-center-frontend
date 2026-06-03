import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import MainLayout from "../layouts/MainLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import AdminLayout from "../pages/admin/AdminLayout";

// Public Pages
import Home from "../pages/Home";
import Cars from "../pages/Cars";
import CarDetails from "../pages/CarDetails";
import Login from "../pages/Login";
import Register from "../pages/Register";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import Cart from "../pages/user/Cart";
import Favorites from "../pages/Favorites";
import Compare from "../pages/Compare";
import About from "../pages/About";
import Services from "../pages/Services";
import Contact from "../pages/Contact";
import NotFound from "../pages/NotFound";
import Checkout from "../pages/user/Checkout";
import OrderConfirmed from "../pages/user/OrderConfirmed";
import SmartMatch from "../pages/user/SmartMatch";
import MyBookings from "../pages/user/MyBookings";
import MyOrders from "../pages/user/MyOrders";
import MyWarranties from "../pages/user/MyWarranties";
import BuyParts from "../pages/user/BuyParts";

// User Dashboard
import Dashboard from "../pages/Dashboard";
import PriceAlerts from "../pages/user/PriceAlerts";
import ProfilePage from "../pages/account/ProfilePage";
import AccountSettingsPage from "../pages/account/AccountSettingsPage";
import PreferencesPage from "../pages/account/PreferencesPage";

// Admin Pages
import AdminLogin from "../pages/admin/AdminLogin";
import AdminDashboard from "../pages/admin/AdminDashboard";
import ManageCars from "../pages/admin/ManageCars";
import ManageOrders from "../pages/admin/ManageOrders";
import ManageUsers from "../pages/admin/ManageUsers";
import ManagePayments from "../pages/admin/ManagePayments";
import ManageAppointments from "../pages/admin/ManageAppointments";
import ManageServices from "../pages/admin/ManageServices";
import ManageInventory from "../pages/admin/ManageInventory";
import Analytics from "../pages/admin/Analytics";
import Reports from "../pages/admin/Reports";
import ManageInquiries from "../pages/admin/ManageInquiries";
import ManageEmployees from "../pages/admin/ManageEmployees";
import ManageExpenses from "../pages/admin/ManageExpenses";
import ManageSalaries from "../pages/admin/ManageSalaries";
import ManageLeads from "../pages/admin/ManageLeads";
import VehicleExpenseTracker from "../pages/admin/VehicleExpenseTracker";

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--bg-primary)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-[var(--text-secondary)] text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // Admin routes redirect to admin login, user routes to user login
    return <Navigate to={adminOnly ? '/admin/login' : '/login'} replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Admin Login - completely separate, no auth guard */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Public Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="cars" element={<Cars />} />
        <Route path="cars/:id" element={<CarDetails />} />
        <Route path="smartmatch" element={<SmartMatch />} />
        <Route path="cart" element={<Cart />} />
        <Route path="favorites" element={<Favorites />} />
        <Route path="compare" element={<Compare />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password/:token" element={<ResetPassword />} />
        <Route path="checkout" element={
          <ProtectedRoute>
            <Checkout />
          </ProtectedRoute>
        } />
        <Route path="order-confirmed/:orderId" element={
          <ProtectedRoute>
            <OrderConfirmed />
          </ProtectedRoute>
        } />
      </Route>

      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Dashboard />} />
        <Route path="price-alerts" element={<PriceAlerts />} />
      </Route>

      <Route path="/profile" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<ProfilePage title="My Profile" />} />
      </Route>

      <Route path="/settings" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<AccountSettingsPage title="Account Settings" />} />
      </Route>

      <Route path="/preferences" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<PreferencesPage />} />
      </Route>

      <Route path="/user" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route path="bookings" element={<MyBookings />} />
        <Route path="orders" element={<MyOrders />} />
        <Route path="warranties" element={<MyWarranties />} />
        <Route path="parts" element={<BuyParts />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute adminOnly={true}>
          <AdminLayout />
        </ProtectedRoute>
      }>
        {/* /admin → /admin/dashboard */}
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="cars" element={<ManageCars />} />
        <Route path="orders" element={<ManageOrders />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="payments" element={<ManagePayments />} />
        <Route path="appointments" element={<ManageAppointments />} />
        <Route path="services" element={<ManageServices />} />
        <Route path="inventory" element={<ManageInventory />} />
        <Route path="reports" element={<Reports />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="inquiries" element={<ManageInquiries />} />
        <Route path="employees" element={<ManageEmployees />} />
        <Route path="expenses" element={<ManageExpenses />} />
        <Route path="salaries" element={<ManageSalaries />} />
        <Route path="leads" element={<ManageLeads />} />
        <Route path="vehicle-expenses" element={<VehicleExpenseTracker />} />
        <Route path="profile" element={<ProfilePage title="My Profile" />} />
        <Route path="settings" element={<AccountSettingsPage title="Account Settings" />} />
        <Route path="preferences" element={<PreferencesPage title="Preferences" />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
