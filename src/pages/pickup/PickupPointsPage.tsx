/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import AddPickupPointModal from "./AddPickupPointModal";
import PageHeader from "../../components/ui/PageHeader";
import { Badge } from "../../components/ui/badge";

export default function PickupPointsPage() {
  const [open, setOpen] = useState(false);

  const [selectedPickup, setSelectedPickup] = useState<any | null>(null);

  const [pickupPoints, setPickupPoints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchPickupPoints = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        "https://transport-backend-murex.vercel.app/pickup-points",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await res.json();
      setPickupPoints(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch pickup points", err);
      toast.error("Failed to fetch pickup points");
      setPickupPoints([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPickupPoints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setSelectedPickup(null);
    setOpen(true);
  };

  const openEdit = (p: any) => {
    setSelectedPickup(p);
    setOpen(true);
  };

  const handleDelete = async (p: any) => {
    if (p.occupied) {
      toast(`Occupied (${p.assignedCount}). Unassign route first.`);
      return;
    }

    const ok = confirm(`Delete pickup point "${p.name}"?`);
    if (!ok) return;

    await toast.promise(
      (async () => {
        const res = await fetch(
          `https://transport-backend-murex.vercel.app/pickup-points/${p.id}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to delete");

        await fetchPickupPoints();
      })(),
      {
        loading: `Deleting "${p.name}"...`,
        success: `"${p.name}" deleted successfully`,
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
        title="Pickup Points"
        subtitle="Manage pickup locations for transport routes"
        actionText="+ Add Pickup Point"
        onAction={openCreate}
      />

      <div className="bg-white rounded-xl border border-gray-200 p-4 mt-4">
        <h2 className="font-semibold mb-4">All Pickup Points</h2>

        {loading ? (
          <p className="text-gray-500 text-center py-4">Loading...</p>
        ) : pickupPoints.length === 0 ? (
          <p className="text-gray-500 text-center py-4">
            No pickup points found.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr className="text-left text-black">
                <th>Name</th>
                <th>Address</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {pickupPoints.map((p) => (
                <tr key={p.id} className="border-b border-gray-200">
                  <td className="py-3">{p.name}</td>
                  <td>{p.location}</td>

                  <td>
                    <Badge
                      className={
                        p.status === "INACTIVE"
                          ? "bg-gray-300 text-gray-700"
                          : p.occupied
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                      }
                    >
                      {p.status === "INACTIVE"
                        ? "Inactive"
                        : p.occupied
                          ? `Occupied (${p.assignedCount})`
                          : "Available"}
                    </Badge>
                  </td>

                  <td className="flex justify-end gap-2 py-3">
                    <Pencil
                      size={16}
                      className="cursor-pointer"
                      onClick={() => openEdit(p)}
                    />

                    <Trash2
                      size={16}
                      className={`cursor-pointer ${
                        p.occupied ? "text-gray-400" : "text-red-500"
                      }`}
                      onClick={() => handleDelete(p)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <AddPickupPointModal
        open={open}
        onClose={() => setOpen(false)}
        onSuccess={() => {
          toast.success(
            selectedPickup ? "Pickup point updated" : "Pickup point created",
          );
          fetchPickupPoints();
        }}
        pickupPoint={selectedPickup}
      />
    </>
  );
}
