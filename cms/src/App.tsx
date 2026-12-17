import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AdminLayout } from './layouts/AdminLayout';
import { Login } from './pages/Login';
import { OAuthCallback } from './pages/OAuthCallback';
import { Dashboard } from './pages/Dashboard';
import { ProfileManager } from './pages/ProfileManager';
import { ProjectsManager } from './pages/ProjectsManager';
import { ExperiencesManager } from './pages/ExperiencesManager';
import { SkillsManager } from './pages/SkillsManager';
import { EducationManager } from './pages/EducationManager';
import { OrganizationsManager } from './pages/OrganizationsManager';
import { MediaLibraryPage } from './pages/MediaLibraryPage';
import { HeroPage } from './pages/sections/HeroPage';
import { AboutPage } from './pages/sections/AboutPage';
import { ContactPage } from './pages/sections/ContactPage';
import { NavigationPage } from './pages/sections/NavigationPage';

export default function Root() {
  return (
    <AuthProvider>
      <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          {/* The API redirects here with ?token=… after GitHub login. It must
              stay outside AdminLayout, which sends signed-out visitors to /login
              before the token could be read. */}
          <Route path="/callback" element={<OAuthCallback />} />
          
          <Route element={<AdminLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<ProfileManager />} />
            <Route path="/projects" element={<ProjectsManager />} />
            <Route path="/experiences" element={<ExperiencesManager />} />
            <Route path="/skills" element={<SkillsManager />} />
            <Route path="/education" element={<EducationManager />} />
            <Route path="/organizations" element={<OrganizationsManager />} />
            <Route path="/sections/hero" element={<HeroPage />} />
            <Route path="/sections/about" element={<AboutPage />} />
            <Route path="/sections/contact" element={<ContactPage />} />
            <Route path="/sections/navigation" element={<NavigationPage />} />
            <Route path="/media" element={<MediaLibraryPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
