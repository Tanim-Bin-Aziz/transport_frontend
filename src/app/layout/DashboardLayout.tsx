import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";

export default function DashboardLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar onLogout={handleLogout} />

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
