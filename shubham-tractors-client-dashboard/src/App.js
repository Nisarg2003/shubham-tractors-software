import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { useSelector } from "react-redux";
import Dashboard from "./pages/Dashboard";
import VehicleDetails from "./pages/VehicleDetails";
import SellHistory from "./pages/SellHistory";
import Reports from "./pages/Reports";

function App() {
  const user = useSelector((state) => state.user.user);

  return (
    <Routes>
      <Route path="/dashboard" element={user ? <Dashboard /> : <Login />} />
      <Route path="/login" element={user ? <Dashboard /> : <Login />} />
      <Route path="/register" element={user ? <Dashboard /> : <Register />} />
      <Route path="/vehicle/:id" element={<VehicleDetails />} />
      <Route path="/sell-history" element={<SellHistory />} />
      <Route path="/reports" element={<Reports />} />
    </Routes>
  );
}

export default App;
