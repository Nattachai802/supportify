import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../api/axios";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/auth/login", { email, password });
      const { token, user } = res.data || {};
      if (!token) throw new Error("No token received");

      // ถ้า remember = true เก็บยาว (localStorage) ไม่งั้น sessionStorage
      const storage = remember ? window.localStorage : window.sessionStorage;
      storage.setItem("token", token);
      storage.setItem("user", JSON.stringify(user || {}));

      // ไปหน้าแอดมินหรือยูสเซอร์
      if (user?.role === "admin") {
        navigate("/admin/all-tickets");
      } 
      if (user?.role === "agent") {
        navigate("/my-queue");
      } else {
        navigate("/tickets");
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* โลโก้/ชื่อระบบ */}
        <div className="text-center mb-6">
          <div className="flex justify-center">
            <img 
              src="/Supportify.png" 
              alt="Supportify Logo" 
              className="h-16 w-auto"
            />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-[#1E40AF]">
            Supportify
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            เข้าสู่ระบบเพื่อจัดการทิกเก็ตของคุณ
          </p>
        </div>

        {/* การ์ดฟอร์ม */}
        <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-6">
          {error && (
            <div
              role="alert"
              className="mb-4 text-sm text-[#EF4444] bg-red-50 border border-red-200 rounded-lg px-3 py-2"
            >
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1 text-left"
              >
                อีเมล
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2
                           focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-[#1E40AF]
                           placeholder:text-gray-400"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700"
                >
                  รหัสผ่าน
                </label>
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="text-xs text-[#1E40AF] hover:underline"
                >
                  {showPwd ? "ซ่อน" : "แสดง"}
                </button>
              </div>
              <input
                id="password"
                type={showPwd ? "text" : "password"}
                autoComplete="current-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2
                           focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-[#1E40AF]
                           placeholder:text-gray-400"
                placeholder="••••••••"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <label className="flex items-center gap-2 text-sm text-gray-700 select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-[#1E40AF] focus:ring-[#1E40AF]"
                />
                จำฉันไว้
              </label>
              <div className="flex items-center gap-2">
                <a
                  href="/forgot-password"
                  className="text-sm text-[#1E40AF] hover:underline"
                >
                  ลืมรหัสผ่าน?
                </a>
                <span className="text-sm text-gray-400 hidden sm:inline">|</span>
                <a
                  href="/signup"
                  className="text-sm text-[#1E40AF] hover:underline"
                >
                  สมัครสมาชิก
                </a>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1E40AF] text-white py-2.5 font-medium
                         hover:bg-blue-900 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
            </button>
          </form>
        </div>

        {/* ฟุตเตอร์เล็ก ๆ */}
        <p className="text-center text-xs text-gray-500 mt-6">
          © {new Date().getFullYear()} Supportify. All rights reserved.
        </p>
      </div>
      </div>
  );
}