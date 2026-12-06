import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './hooks/useLanguage';
import MainLayout from './layouts/MainLayout';
import AssistantPage from './pages/AssistantPage';
import EligibilityFinderPage from './pages/EligibilityFinderPage';
import ExploreSchemesPage from './pages/ExploreSchemesPage';
import HomePage from './pages/HomePage';
import SchemeDetailPage from './pages/SchemeDetailPage';
import SimplifierPage from './pages/SimplifierPage';

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/schemes" element={<ExploreSchemesPage />} />
            <Route path="/schemes/:slug" element={<SchemeDetailPage />} />
            <Route path="/eligibility" element={<EligibilityFinderPage />} />
            <Route path="/assistant" element={<AssistantPage />} />
            <Route path="/simplifier" element={<SimplifierPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MainLayout>
      </BrowserRouter>
    </LanguageProvider>
  );
}
