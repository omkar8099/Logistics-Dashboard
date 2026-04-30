import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UIProvider } from './context/UIContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import DistributorDetail from './pages/DistributorDetail';
import DistributorsList from './pages/DistributorsList';
import CreateDistributor from './pages/CreateDistributor';
import Reports from './pages/Reports';
import LiveMap from './pages/LiveMap';
import Trips from './pages/Trips';
import Settings from './pages/Settings';
import Companies from './pages/Companies';
import Users from './pages/Users';
import Permissions from './pages/Permissions';
import './App.css';

export default function App() {
  return (
    <AuthProvider>
      <UIProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<AdminDashboard />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/users" element={<Users />} />
            <Route path="/permissions" element={<Permissions />} />
            <Route path="/distributors" element={<DistributorsList />} />
            <Route path="/distributors/new" element={<CreateDistributor />} />
            <Route path="/distributor/:id" element={<DistributorDetail />} />
            <Route path="/live-map" element={<LiveMap />} />
            <Route path="/trips" element={<Trips />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      </UIProvider>
    </AuthProvider>
  );
}
