/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import axios from "axios";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Dialog } from "../components/ui/dialog";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const [openRegister, setOpenRegister] = useState(false);
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regFullName, setRegFullName] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await axios.post(
        "https://transport-backend-murex.vercel.app/auth/login",
        {
          email,
          password,
        },
      );

      const token = res.data.token;
      localStorage.setItem("token", token);

      toast.success("Login successful!");
      navigate("/dashboard");
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await axios.post(
        "https://transport-backend-murex.vercel.app/auth/create-admin",
        {
          email: regEmail,
          password: regPassword,
          fullName: regFullName,
        },
      );

      setMessage("Admin registered successfully. You can login now!");
      setOpenRegister(false);
    } catch (err: any) {
      setMessage(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">
          Student Transport Management Module
        </h1>
        <p className="text-center mb-2">
          email: admin@gmail.com <br /> password: admin@123
        </p>
        {message && <div className="mb-4 text-red-600">{message}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm">
          Don't have an account?{" "}
          <span
            className="text-blue-600 cursor-pointer"
            onClick={() => setOpenRegister(true)}
          >
            Register
          </span>
        </p>
      </div>

      <Dialog
        open={openRegister}
        onClose={() => setOpenRegister(false)}
        title="Register Admin"
      >
        <form onSubmit={handleRegister} className="space-y-4">
          <Input
            type="text"
            placeholder="Full Name"
            value={regFullName}
            onChange={(e) => setRegFullName(e.target.value)}
          />
          <Input
            type="email"
            placeholder="Email"
            value={regEmail}
            onChange={(e) => setRegEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Password"
            value={regPassword}
            onChange={(e) => setRegPassword(e.target.value)}
            required
          />

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setOpenRegister(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
