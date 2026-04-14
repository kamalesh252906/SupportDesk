import { Toaster } from 'react-hot-toast';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import SupportDashboard from './pages/SupportDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import TicketDetails from './pages/TicketDetails';

function App() {
  return (
    <Router>
      <Toaster position="top-right" reverseOrder={false} />
      <AuthProvider>
        <div className="app-container">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/login" />} />
            
            {/* Protected Routes */}
            <Route path="/*" element={
              <div className="dashboard-layout">
                <Navbar />
                <div className="main-content">
                  <Sidebar />
                  <div className="page-view">
                    <Routes>
                      {/* Support Routes */}
                      <Route path="/support/dashboard" element={
                        <ProtectedRoute role="support">
                          <SupportDashboard />
                        </ProtectedRoute>
                      } />

                      {/* Manager Routes */}
                      <Route path="/manager/dashboard" element={
                        <ProtectedRoute role="manager">
                          <ManagerDashboard />
                        </ProtectedRoute>
                      } />
                      
                      {/* Shared Routes */}
                      <Route path="/ticket/:id" element={
                         <ProtectedRoute>
                           <TicketDetails />
                         </ProtectedRoute>
                      } />
                    </Routes>
                  </div>
                </div>
              </div>
            } />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
