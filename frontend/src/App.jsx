import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import VehiclePage from './pages/vehicles/VehiclePage';

function App() {
  return (
    <Router>
      <Routes>
        {/* Default route redirects to vehicles */}
        <Route path="/" element={<Navigate to="/vehicles" replace />} />
        
        {/* Vehicle Management Route */}
        <Route path="/vehicles" element={<VehiclePage />} />
        
        {/* Catch all - redirect to vehicles */}
        <Route path="*" element={<Navigate to="/vehicles" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
