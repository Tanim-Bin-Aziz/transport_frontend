/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Pencil, Trash2 } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { Badge } from "../../components/ui/badge";
import AddTransportFeeModal from "./AddTransportFeeModal";
import EditTransportFeeModal from "./EditTransportFeeModal";

export default function TransportFeesPage() {
  const [open, setOpen] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState<any | null>(null);

  const [fees, setFees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  const fetchFees = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        "https://transport-backend-murex.vercel.app/transport-fees",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await res.json();
      setFees(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch transport fees", err);
      setFees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleEdit = (fee: any) => {
    setSelectedFee(fee);
    setEditOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this transport fee?")) return;

    try {
      const res = await fetch(
        `https://transport-backend-murex.vercel.app/transport-fees/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to delete transport fee");
      }

      fetchFees();
    } catch (err: any) {
      alert(err.message || "Something went wrong");
    }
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
        title="Transport Fees Master"
        subtitle="Configure route-based monthly transport fees"
        actionText="+ Add Transport Fee"
        onAction={() => setOpen(true)}
      />

      <div className="bg-white rounded-xl border border-gray-200 p-4 mt-4">
        <h2 className="font-semibold mb-4">All Transport Fees</h2>

        {loading ? (
          <p className="text-gray-500 text-center py-4">Loading...</p>
        ) : fees.length === 0 ? (
          <p className="text-gray-500 text-center py-4">
            No transport fees found.
          </p>
        ) : (
          <table className="w-full text-sm ">
            <thead className="border-b border-gray-200">
              <tr className="text-left text-black ">
                <th>Fee Name</th>
                <th>Route</th>
                <th>Amount</th>
                <th>Billing Cycle</th>
                <th>Fee Type</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {fees.map((f) => (
                <tr key={f.id} className="border-b border-gray-200">
                  <td className="py-3">{f.feeName}</td>
                  <td>{f.route?.routeName || "-"}</td>
                  <td>TK {Number(f.amount).toFixed(2)}</td>
                  <td>
                    <Badge variant="secondary">{f.billingCycle}</Badge>
                  </td>
                  <td>
                    <Badge>{f.feeType}</Badge>
                  </td>
                  <td>
                    <Badge
                      className={
                        f.status === "ACTIVE"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-300 text-gray-700"
                      }
                    >
                      {f.status}
                    </Badge>
                  </td>

                  <td className="flex justify-end gap-2 py-3">
                    <Pencil
                      size={16}
                      className="cursor-pointer"
                      onClick={() => handleEdit(f)}
                    />
                    <Trash2
                      size={16}
                      className="text-red-500 cursor-pointer"
                      onClick={() => handleDelete(f.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <AddTransportFeeModal
        open={open}
        onClose={() => setOpen(false)}
        onSuccess={fetchFees}
      />

      <EditTransportFeeModal
        open={editOpen}
        fee={selectedFee}
        onClose={() => {
          setEditOpen(false);
          setSelectedFee(null);
        }}
        onSuccess={fetchFees}
      />
    </>
  );
}
