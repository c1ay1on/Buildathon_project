import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AppSettingsProvider } from './hooks/useAppSettings';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { AnalyzePage } from './pages/AnalyzePage';
import { ResultPage } from './pages/ResultPage';
import { QRScannerPage } from './pages/QRScannerPage';
import { SafePayPage } from './pages/SafePayPage';
import { CommunityPage } from './pages/CommunityPage';
import { LinkXrayPage } from './pages/LinkXrayPage';
import { ReviewPage } from './pages/ReviewPage';
import { SharePage } from './pages/SharePage';
import { SettingsPage } from './pages/SettingsPage';
import { SignInPage, SignUpPage } from './pages/AuthPages';

export default function App() {
  return (
    <ErrorBoundary>
      <AppSettingsProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/analyze" element={<AnalyzePage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="/qr" element={<QRScannerPage />} />
            <Route path="/verify" element={<SafePayPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/link-xray" element={<LinkXrayPage />} />
            <Route path="/review" element={<ReviewPage />} />
            <Route path="/share" element={<SharePage />} />
            <Route path="/sign-in/*" element={<SignInPage />} />
            <Route path="/sign-up/*" element={<SignUpPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppSettingsProvider>
    </ErrorBoundary>
  );
}
