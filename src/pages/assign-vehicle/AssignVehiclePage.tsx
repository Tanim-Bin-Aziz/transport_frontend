/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Pencil, Trash2 } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { Badge } from "../../components/ui/badge";
import AssignVehicleModal from "./AssignVehicleModal";

interface AssignedVehicle {
  id: number;
  vehicle: {
    vehicleNumber: string;
    driverName: string;
    helperName?: string;
  };
  route: {
    routeName: string;
  };
  status: string;
  createdAt: string;
}

export default function AssignVehiclesPage() {
  const [open, setOpen] = useState(false);
  const [assignedVehicles, setAssignedVehicles] = useState<AssignedVehicle[]>(
    [],
  );

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        "https://transport-backend-murex.vercel.app/vehicle-assignments",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await res.json();
      setAssignedVehicles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setAssignedVehicles([]);
    }
  };

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(
          "https://transport-backend-murex.vercel.app/vehicle-assignments",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const data = await res.json();
        setAssignedVehicles(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        setAssignedVehicles([]);
      }
    };

    fetchAssignments();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this assignment?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `https://transport-backend-murex.vercel.app/vehicle-assignments/${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert((data as any)?.error || "Failed to delete assignment");
        return;
      }

      fetchAssignments();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <PageHeader
        title="Assign Vehicles"
        subtitle="Assign vehicles to routes efficiently"
        actionText="+ Assign Vehicle"
        onAction={() => setOpen(true)}
      />

      <div className="bg-white rounded-xl border border-gray-200 p-4 mt-4">
        <h2 className="font-semibold mb-4">All Vehicle Assignments</h2>

        {assignedVehicles.length ? (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr className="text-left text-gray-500">
                <th>Vehicle Number</th>
                <th>Driver Name</th>
                <th>Route</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignedVehicles.map((a) => (
                <tr key={a.id} className="border-b border-gray-200">
                  <td className="py-3">{a.vehicle.vehicleNumber}</td>
                  <td>{a.vehicle.driverName}</td>
                  <td>{a.route.routeName}</td>
                  <td>
                    <Badge variant={"secondary"}>{a.status}</Badge>
                  </td>
                  <td className="flex justify-end gap-2 py-3">
                    <Pencil size={16} className="cursor-pointer" />
                    <Trash2
                      size={16}
                      className="text-red-500 cursor-pointer"
                      onClick={() => handleDelete(a.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500 text-center py-4">
            No vehicle assignments found.
          </p>
        )}
      </div>

      <AssignVehicleModal
        open={open}
        onClose={() => setOpen(false)}
        onSuccess={fetchAssignments}
      />
    </>
  );
}
