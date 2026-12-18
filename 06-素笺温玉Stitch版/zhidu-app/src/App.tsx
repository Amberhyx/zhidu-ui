import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ZhiduProvider } from './hooks/AppContext';
import { AppliancePage } from './pages/AppliancePage';
import { CallPage } from './pages/CallPage';
import { FraudPracticePage } from './pages/FraudPracticePage';
import { GuidePage } from './pages/GuidePage';
import { HomePage } from './pages/HomePage';
import { MePage } from './pages/MePage';
import { PermissionsPage } from './pages/PermissionsPage';
import { PhoneAidPage } from './pages/PhoneAidPage';
import { SearchPage } from './pages/SearchPage';
import { ServicesPage } from './pages/ServicesPage';

export interface AppProps {
  readonly className?: string;
}

export const App: React.FC<Readonly<AppProps>> = () => {
  return (
    <ZhiduProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/call" element={<CallPage />} />
          <Route path="/fraud" element={<FraudPracticePage />} />
          <Route path="/phone-aid" element={<PhoneAidPage />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/appliance" element={<AppliancePage />} />
          <Route path="/me" element={<MePage />} />
          <Route path="/permissions" element={<PermissionsPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ZhiduProvider>
  );
};

export default App;
