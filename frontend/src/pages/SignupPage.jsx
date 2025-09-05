import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function SignupPage() {
  const [UserData, setUserData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Function to handle form submission
  const handleChange = (e) => {
    setUserData({
      ...UserData,
      [e.target.name]: e.target.value, // Update the state with the new value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    if (UserData.password !== UserData.confirmPassword) {
      setError("รหัสผ่านไม่ตรงกัน");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/auth/signup",
        UserData
      );
      console.log("สมัครสำเร็จ", res.data);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border border-gray-200 shadow-lg rounded-2xl p-8">
        {/* Logo */}
        <div className="flex flex-col items-center mb-6">
          <div className="flex justify-center">
            <img 
              src="/Supportify.png" 
              alt="Supportify Logo" 
              className="h-16 w-auto"
            />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-[#1E40AF]">
            สมัครสมาชิก
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            สร้างบัญชีเพื่อใช้งาน Supportify
          </p>
        </div>
        {error && (
          <div className="mb-4 text-sm text-[#EF4444] bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-center">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              ชื่อผู้ใช้งาน
            </label>
            <input
              name="username"
              placeholder="Username"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-[#1E40AF] placeholder:text-gray-400"
              autoComplete="username"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              อีเมล
            </label>
            <input
              name="email"
              type="email"
              placeholder="Email"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-[#1E40AF] placeholder:text-gray-400"
              autoComplete="email"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              รหัสผ่าน
            </label>
            <input
              name="password"
              type="password"
              placeholder="Password"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-[#1E40AF] placeholder:text-gray-400"
              autoComplete="new-password"
              required
              minLength={6}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-left">
              ยืนยันรหัสผ่าน
            </label>
            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm Password"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-[#1E40AF] placeholder:text-gray-400"
              autoComplete="new-password"
              required
              minLength={6}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#1E40AF] text-white rounded-lg px-4 py-2 font-medium hover:bg-blue-900 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? "กำลังสมัคร..." : "สมัครสมาชิก"}
          </button>
        </form>
        <div className="mt-6 text-center">
          <span className="text-sm text-gray-600">มีบัญชีอยู่แล้ว?</span>
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="ml-2 text-sm text-[#1E40AF] hover:underline font-medium"
          >
            ลงชื่อเข้าสู่ระบบ
          </button>
        </div>
        <p className="text-center text-xs text-gray-500 mt-6">
          © {new Date().getFullYear()} Supportify. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default SignupPage;
