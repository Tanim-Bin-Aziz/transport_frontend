import { NavLink } from "react-router-dom";
import {
  Bus,
  DollarSign,
  MapPin,
  Route,
  Truck,
  Link2,
  Users,
  LogOut,
} from "lucide-react";

interface SidebarProps {
  onLogout: () => void;
}

const menu = [
  { name: "Fees Master", path: "/dashboard", icon: DollarSign },
  { name: "Pickup Points", path: "/pickup-points", icon: MapPin },
  { name: "Routes", path: "/routes", icon: Route },
  { name: "Vehicles", path: "/vehicles", icon: Truck },
  { name: "Assign Vehicle", path: "/assign-vehicle", icon: Link2 },
  { name: "Route Pickup Points", path: "/route-pickup", icon: MapPin },
  { name: "Student Transport", path: "/student-transport", icon: Users },
];

export default function Sidebar({ onLogout }: SidebarProps) {
  return (
    <aside className="w-64 bg-white border-r border-gray-300 flex flex-col min-h-screen">
      <div className="p-4 flex items-center gap-2 font-bold text-lg border-b border-b-gray-300">
        <Bus className="text-black size-12" />
        Transport Management
      </div>

      <nav className="px-3 py-4 flex-1 space-y-1">
        {menu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md text-sm
               ${isActive ? "bg-black text-white" : "text-gray-700 hover:bg-gray-100"}`
            }
          >
            <item.icon size={18} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={onLogout}
        className="flex items-center gap-2 px-3 py-2 m-3 text-sm text-red-600 rounded-md hover:bg-gray-100"
      >
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}
