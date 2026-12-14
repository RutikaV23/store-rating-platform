import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute, { homeForRole } from './components/layout/ProtectedRoute';
import Navbar from './components/layout/Navbar';
import AdminLayout from './components/layout/AdminLayout';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ChangePassword from './pages/ChangePassword';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminUserDetail from './pages/admin/UserDetail';
import AddUser from './pages/admin/AddUser';
import AdminStores from './pages/admin/Stores';
import AddStore from './pages/admin/AddStore';
import UserStores from './pages/user/Stores';
import OwnerDashboard from './pages/owner/Dashboard';

function HomeRedirect() {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <div className="page-loading">Loading...</div>;
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  return <Navigate to={homeForRole(user.role)} replace />;
}

function AppLayout() {
  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Signup />} />

          <Route element={<ProtectedRoute roles={['SYSTEM_ADMIN', 'NORMAL_USER', 'STORE_OWNER']} />}>
            <Route path="/change-password" element={<ChangePassword />} />
          </Route>

          <Route element={<ProtectedRoute roles={['SYSTEM_ADMIN']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="users/new" element={<AddUser />} />
              <Route path="users/:id" element={<AdminUserDetail />} />
              <Route path="stores" element={<AdminStores />} />
              <Route path="stores/new" element={<AddStore />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={['NORMAL_USER']} />}>
            <Route path="/stores" element={<UserStores />} />
          </Route>

          <Route element={<ProtectedRoute roles={['STORE_OWNER']} />}>
            <Route path="/owner" element={<OwnerDashboard />} />
          </Route>

          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}
