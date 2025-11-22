
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import AttendanceRecords from './pages/AttendanceRecords';
import WorkStatus from './pages/WorkStatus';
import CorrectionRequests from './pages/CorrectionRequests';
import { AppProvider } from './context/AppContext';

const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/records" element={<AttendanceRecords />} />
            <Route path="/status" element={<WorkStatus />} />
            <Route path="/requests" element={<CorrectionRequests />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
    </AppProvider>
  );
};

export default App;
