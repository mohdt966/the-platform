import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { ActivePatients } from './pages/ActivePatients';
import { Entlassungen } from './pages/Entlassungen';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/active" replace />} />
          <Route path="active" element={<ActivePatients />} />
          <Route path="follow-up" element={<Entlassungen />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
