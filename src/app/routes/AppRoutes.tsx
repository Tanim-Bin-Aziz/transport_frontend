import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "../layout/DashboardLayout";
import TransportFeesPage from "../../pages/fees/TransportFeesPage";
import PickupPointsPage from "../../pages/pickup/PickupPointsPage";
import RoutesPage from "../../pages/routes/RoutesPage";
import VehiclesPage from "../../pages/vehicles/VehiclesPage";
import AssignVehiclePage from "../../pages/assign-vehicle/AssignVehiclePage";
import RoutePickupPage from "../../pages/route-pickup/RoutePickupPage";
import StudentTransportPage from "../../pages/student-transport/StudentTransportPage";
import type { JSX } from "react";
import LoginPage from "../../pages/LoginPage";

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/" />;
};

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route path="/dashboard" element={<TransportFeesPage />} />
        <Route path="/pickup-points" element={<PickupPointsPage />} />
        <Route path="/routes" element={<RoutesPage />} />
        <Route path="/vehicles" element={<VehiclesPage />} />
        <Route path="/assign-vehicle" element={<AssignVehiclePage />} />
        <Route path="/route-pickup" element={<RoutePickupPage />} />
        <Route path="/student-transport" element={<StudentTransportPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
