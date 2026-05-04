/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import PageHeader from "../../components/ui/PageHeader";
import { Badge } from "../../components/ui/badge";
import AddVehicleModal from "./AddVehicleModal";

export default function VehiclePage() {
  const [open, setOpen] = useState(false);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [editingVehicle, setEditingVehicle] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        "https://transport-backend-murex.vercel.app/vehicles",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await res.json();
      setVehicles(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch vehicles", err);
      toast.error("Failed to fetch vehicles");
      setVehicles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEdit = (vehicle: any) => {
    setEditingVehicle(vehicle);
    setOpen(true);
  };

  const handleDelete = async (v: any) => {
    if (v.assignment) {
      const routeName = v.assignment?.route?.routeName;
      toast(
        `This vehicle is assigned${
          routeName ? ` (${routeName})` : ""
        }. Unassign first.`,
      );
      return;
    }

    const ok = confirm(`Delete vehicle "${v.vehicleNumber}"?`);
    if (!ok) return;

    await toast.promise(
      (async () => {
        const res = await fetch(
          `https://transport-backend-murex.vercel.app/vehicles/${v.id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );

        let data: any = null;
        try {
          data = await res.json();
        } catch {
          /* empty */
        }

        if (!res.ok) {
          throw new Error(data?.message || data?.error || "Failed to delete");
        }

        await fetchVehicles();
      })(),
      {
        loading: `Deleting "${v.vehicleNumber}"...`,
        success: `"${v.vehicleNumber}" deleted successfully`,
        error: (err) => err?.message || "Delete failed",
      },
    );
  };

  if (!token) {
    return (
      <div className="p-6 text-center text-gray-600">
        Token not found. Please login again.
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Vehicles"
        subtitle="Manage transport vehicles and details"
        actionText="+ Add Vehicle"
        onAction={() => {
          setEditingVehicle(null);
          setOpen(true);
        }}
      />

      <div className="bg-white rounded-xl border border-gray-200 p-4 mt-4">
        <h2 className="font-semibold mb-4">All Vehicles</h2>

        {loading ? (
          <p className="text-gray-500 text-center py-4">Loading...</p>
        ) : vehicles.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No vehicles found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr className="text-left text-black">
                <th>Vehicle No</th>
                <th>Driver</th>
                <th>Helper</th>
                <th>Contact</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {vehicles.map((v) => {
                const routeName = v.assignment?.route?.routeName;
                const isAssigned = Boolean(v.assignment);

                return (
                  <tr key={v.id} className="border-b border-gray-200">
                    <td className="py-3 font-medium">{v.vehicleNumber}</td>
                    <td>{v.driverName}</td>
                    <td>{v.helperName || "-"}</td>
                    <td>{v.contactNumber}</td>

                    <td>
                      <Badge
                        className={
                          v.status === "INACTIVE"
                            ? "bg-gray-300 text-gray-700"
                            : isAssigned
                              ? "bg-blue-100 text-blue-700"
                              : "bg-green-100 text-green-700"
                        }
                      >
                        {v.status === "INACTIVE"
                          ? "INACTIVE"
                          : isAssigned
                            ? `ASSIGNED${routeName ? ` (${routeName})` : ""}`
                            : "AVAILABLE"}
                      </Badge>
                    </td>

                    <td className="flex justify-end gap-2 py-3">
                      <Pencil
                        size={16}
                        className="cursor-pointer"
                        onClick={() => handleEdit(v)}
                      />

                      <span
                        title={
                          isAssigned
                            ? "Assigned vehicles cannot be deleted"
                            : "Delete"
                        }
                        className="inline-flex"
                      >
                        <Trash2
                          size={16}
                          className={`cursor-pointer ${
                            isAssigned ? "text-gray-400" : "text-red-500"
                          }`}
                          onClick={() => handleDelete(v)}
                        />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <AddVehicleModal
        open={open}
        onClose={() => setOpen(false)}
        vehicle={editingVehicle}
        onSuccess={() => {
          toast.success(editingVehicle ? "Vehicle updated" : "Vehicle created");
          fetchVehicles();
        }}
      />
    </>
  );
}
