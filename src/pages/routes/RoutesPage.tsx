/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import PageHeader from "../../components/ui/PageHeader";
import { Badge } from "../../components/ui/badge";
import AddRouteModal from "./AddRouteModal";

export default function RoutePage() {
  const [open, setOpen] = useState(false);
  const [routes, setRoutes] = useState<any[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        "https://transport-backend-murex.vercel.app/routes",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await res.json();
      setRoutes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch routes", err);
      toast.error("Failed to fetch routes");
      setRoutes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEdit = (route: any) => {
    setSelectedRoute(route);
    setOpen(true);
  };

  const handleDelete = async (routeId: number, routeName?: string) => {
    const ok = confirm("Are you sure you want to delete this route?");
    if (!ok) return;

    await toast.promise(
      (async () => {
        const res = await fetch(
          `https://transport-backend-murex.vercel.app/routes/${routeId}`,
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
          // ignore json parse error
        }

        if (!res.ok) {
          throw new Error(
            data?.message || data?.error || "Failed to delete route",
          );
        }

        await fetchRoutes();
      })(),
      {
        loading: `Deleting${routeName ? ` "${routeName}"` : ""}...`,
        success: `Route${routeName ? ` "${routeName}"` : ""} deleted`,
        error: (err) => err?.message || "Something went wrong",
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
        title="Transport Routes"
        subtitle="Manage transport pickup & drop routes"
        actionText="+ Add Route"
        onAction={() => {
          setSelectedRoute(null);
          setOpen(true);
        }}
      />

      <div className="bg-white rounded-xl border border-gray-200 p-4 mt-4">
        <h2 className="font-semibold mb-4">All Routes</h2>

        {loading ? (
          <p className="text-gray-500 text-center py-4">Loading...</p>
        ) : routes.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No routes found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr className="text-left text-black">
                <th>Route Name</th>
                <th>Start Point</th>
                <th>End Point</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {routes.map((r) => (
                <tr key={r.id} className="border-b border-gray-200">
                  <td className="py-3 font-medium">{r.routeName}</td>
                  <td>{r.startPoint}</td>
                  <td>{r.endPoint}</td>

                  <td>
                    <Badge
                      className={
                        r.status === "ACTIVE"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-300 text-gray-700"
                      }
                    >
                      {r.status}
                    </Badge>
                  </td>

                  <td className="flex justify-end gap-2 py-3">
                    <Pencil
                      size={16}
                      className="cursor-pointer"
                      onClick={() => handleEdit(r)}
                    />

                    <Trash2
                      size={16}
                      className="text-red-500 cursor-pointer"
                      onClick={() => handleDelete(r.id, r.routeName)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <AddRouteModal
        open={open}
        onClose={() => setOpen(false)}
        onSuccess={() => {
          toast.success(selectedRoute ? "Route updated" : "Route created");
          fetchRoutes();
        }}
        route={selectedRoute}
      />
    </>
  );
}
