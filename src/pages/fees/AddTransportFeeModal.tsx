/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Dialog } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddTransportFeeModal({
  open,
  onClose,
  onSuccess,
}: Props) {
  const [feeName, setFeeName] = useState("");
  const [routeId, setRouteId] = useState<number | "">("");
  const [amount, setAmount] = useState<number | "">("");
  const [billingCycle, setBillingCycle] = useState("MONTHLY");
  const [feeType, setFeeType] = useState("TRANSPORT");
  const [routes, setRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async () => {
    if (!feeName || !routeId || !amount) {
      alert("Please fill all required fields");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        "https://transport-backend-murex.vercel.app/transport-fees",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            feeName,
            routeId,
            amount: Number(amount),
            billingCycle,
            feeType,
          }),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        if (data.code === "P2002") {
          alert("A transport fee for this route already exists.");
        } else {
          alert(data.error || "Failed to create fee");
        }
        return;
      }

      onSuccess();
      onClose();
      setFeeName("");
      setRouteId("");
      setAmount("");
      setBillingCycle("MONTHLY");
      setFeeType("TRANSPORT");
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
      title="Add Transport Fee"
      description="Define route-based transport fee"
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

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? "Creating..." : "Create"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
