/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { Button } from "../../components/ui/button";
import { Dialog } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  fee: any | null;
};

export default function EditTransportFeeModal({
  open,
  onClose,
  onSuccess,
  fee,
}: Props) {
  const [feeName, setFeeName] = useState("");
  const [routeId, setRouteId] = useState<number | "">("");
  const [amount, setAmount] = useState<number | "">("");
  const [billingCycle, setBillingCycle] = useState("MONTHLY");
  const [feeType, setFeeType] = useState("TRANSPORT");
  const [status, setStatus] = useState("ACTIVE");
  const [routes, setRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !fee) return;
    setFeeName(fee.feeName ?? "");
    setRouteId(fee.routeId ?? "");
    setAmount(fee.amount ?? "");
    setBillingCycle(fee.billingCycle ?? "MONTHLY");
    setFeeType(fee.feeType ?? "TRANSPORT");
    setStatus(fee.status ?? "ACTIVE");
  }, [open, fee]);

  useEffect(() => {
    if (!open) return;

    const fetchRoutes = async () => {
      try {
        const token = localStorage.getItem("token");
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
        setRoutes([]);
      }
    };

    fetchRoutes();
  }, [open]);

  const handleUpdate = async () => {
    if (!fee?.id) return;

    if (!feeName || !routeId || amount === "" || amount === null) {
      alert("Please fill all required fields");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `https://transport-backend-murex.vercel.app/transport-fees/${fee.id}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            feeName,
            routeId: Number(routeId),
            amount: Number(amount),
            billingCycle,
            feeType,
            status,
          }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Failed to update fee");
        return;
      }

      await onSuccess();
      onClose();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Update Transport Fee"
      description="Update route-based transport fee"
    >
      <div className="space-y-4">
        <Input
          placeholder="Fee Name"
          value={feeName}
          onChange={(e) => setFeeName(e.target.value)}
        />

        <select
          className="w-full border rounded px-3 py-2"
          value={routeId}
          onChange={(e) => setRouteId(Number(e.target.value))}
        >
          <option value="">Select Route</option>
          {routes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.routeName}
            </option>
          ))}
        </select>

        <Input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />

        <select
          className="w-full border rounded px-3 py-2"
          value={billingCycle}
          onChange={(e) => setBillingCycle(e.target.value)}
        >
          <option value="MONTHLY">Monthly</option>
          <option value="YEARLY">Yearly</option>
        </select>

        <select
          className="w-full border rounded px-3 py-2"
          value={feeType}
          onChange={(e) => setFeeType(e.target.value)}
        >
          <option value="TRANSPORT">Transport</option>
          <option value="OTHER">Other</option>
        </select>

        <select
          className="w-full border rounded px-3 py-2"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleUpdate} disabled={loading}>
            {loading ? "Updating..." : "Update"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
