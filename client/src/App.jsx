import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import SidebarLayout from './components/SidebarLayout';
import PortalLanding from './pages/PortalLanding';
import AuthPage from './pages/AuthPage';
import AdminDashboard from './pages/AdminDashboard';
import StudentCatalog from './pages/StudentCatalog';
import AcademicAiPreview from './pages/AcademicAiPreview';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PortalLanding />} />

          {/* Separate Role-Based Login/Signup Flows */}
          <Route path="/auth/student" element={<AuthPage portalRole="student" />} />
          <Route path="/auth/admin" element={<AuthPage portalRole="admin" />} />

          {/* Admin Protected Routes */}
          <Route element={<ProtectedRoute allowedRole="admin" />}>
            <Route element={<SidebarLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
          </Route>

          {/* Student Protected Routes */}
          <Route element={<ProtectedRoute allowedRole="student" />}>
            <Route element={<SidebarLayout />}>
              <Route path="/student/catalog" element={<StudentCatalog />} />
              <Route path="/student/academic-ai" element={<AcademicAiPreview />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
