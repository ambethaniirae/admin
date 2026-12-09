import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminProtectedRoute } from '../components/admin/AdminProtectedRoute';
import { AdminLayout } from '../layouts/AdminLayout';

import { LoginPage } from '../pages/admin/Auth/LoginPage';
import { DashboardPage } from '../pages/admin/Dashboard/DashboardPage';
import { UsersPage } from '../pages/admin/Users/UsersPage';
import { UserDetailsPage } from '../pages/admin/Users/UserDetailsPage';
import { HomepagePage } from '../pages/admin/SiteModules/HomepagePage';
import { AboutPage } from '../pages/admin/SiteModules/AboutPage';
import { GalleryPage } from '../pages/admin/SiteModules/GalleryPage';
import { RatesPage } from '../pages/admin/SiteModules/RatesPage';
import { DepositPolicyPage } from '../pages/admin/SiteModules/DepositPolicyPage';
import { ContractPage } from '../pages/admin/SiteModules/ContractPage';
import { PrivateDelightsProfilePage } from '../pages/admin/SiteModules/PrivateDelightsProfilePage';
import { ProfilePage } from '../pages/admin/Profile/ProfilePage';
import { NotFoundPage } from '../pages/admin/NotFound/NotFoundPage';

export function AdminRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/admin/login" element={<LoginPage />} />

      <Route element={<AdminProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<DashboardPage />} />

          <Route path="users" element={<UsersPage />} />
          <Route path="users/:id" element={<UserDetailsPage />} />

          <Route path="homepage" element={<HomepagePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="rates" element={<RatesPage />} />
          <Route path="deposit-policy" element={<DepositPolicyPage />} />
          <Route path="contract" element={<ContractPage />} />
          <Route path="private-delights-profile" element={<PrivateDelightsProfilePage />} />

          <Route path="profile" element={<ProfilePage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
