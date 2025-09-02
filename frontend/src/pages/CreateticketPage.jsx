import { useState } from "react";
import axios from "../api/axios";
import FloatingNavFab from "../components/FloatingNavFab";
import { useNavigate } from "react-router-dom";
import Particles from '../components/Particles';

function CreateticketPage() {
  const [TicketData, setTicketData] = useState({
    title: "",
    description: "",
    category: "",
    priority: "",
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTicketData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/tickets", TicketData);
      console.log("Ticket created:", TicketData);
      navigate("/tickets");
    } catch (error) {
      console.error("Error creating ticket:", error);
    }
  };

  return (
    <div className="min-h-screen  flex items-center justify-center px-4 py-8">
      <div className="fixed inset-0 w-full h-full z-0">
        <Particles
          particleColors={["#1E40AF", "#3B82F6", "#60A5FA"]}
          particleCount={150}
          particleSpread={10}
          speed={0.05}
          particleBaseSize={80}
          moveParticlesOnHover={true}
          alphaParticles={true}
          disableRotation={false}
        />
      </div>

        <div className="relative z-10">
        <div className="w-full max-w-4xl bg-white border border-gray-200 shadow-lg rounded-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-[#1E40AF] rounded-xl flex items-center justify-center">
              <span className="text-white text-xl">📝</span>
            </div>
            <h2 className="text-3xl font-bold text-[#1E40AF]">
              สร้าง Ticket ใหม่
            </h2>
          </div>
          <p className="text-[#374151] text-sm">
            สร้างคำขอสนับสนุนใหม่เพื่อรับความช่วยเหลือ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title + Priority + Category ในบรรทัดเดียวกัน */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-2">
                📝 หัวข้อ
              </label>
              <input
                type="text"
                name="title"
                value={TicketData.title}
                onChange={handleChange}
                placeholder="ใส่หัวข้อปัญหา"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm
                                           focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent
                                           transition-all duration-200"
                required
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-2">
                🔥 ความสำคัญ
              </label>
              <select
                name="priority"
                value={TicketData.priority}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm
                                           focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent
                                           bg-white transition-all duration-200"
                required
              >
                <option value="">-- เลือกความสำคัญ --</option>
                <option value="low">🟢 ต่ำ (Low)</option>
                <option value="medium">🟡 กลาง (Medium)</option>
                <option value="high">🔴 สูง (High)</option>
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-2">
                📂 หมวดหมู่
              </label>
              <select
                name="category"
                value={TicketData.category}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm
                                           focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent
                                           bg-white transition-all duration-200"
                required
              >
                <option value="">-- เลือกหมวดหมู่ --</option>
                <option value="bug">🐛 Bug</option>
                <option value="feature">✨ Feature</option>
                <option value="support">🤝 Support</option>
                <option value="other">📋 Other</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-[#374151] mb-2">
              📄 รายละเอียด
            </label>
            <textarea
              name="description"
              value={TicketData.description}
              onChange={handleChange}
              rows={5}
              placeholder="อธิบายปัญหาหรือคำขอของคุณอย่างละเอียด..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm
                                       focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent
                                       transition-all duration-200 resize-none"
              required
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6 border-t border-gray-100">
            <button
              type="button"
              onClick={() => navigate("/tickets")}
              className="px-6 py-3 rounded-lg border-2 border-gray-300 text-[#374151] font-medium
                                       hover:bg-gray-50 hover:border-gray-400 transition-all duration-200
                                       flex items-center justify-center gap-2"
            >
              ← ยกเลิก
            </button>
            <button
              type="submit"
              className="px-8 py-3 rounded-lg bg-[#1E40AF] text-white font-medium
                                       hover:bg-[#1E3A8A] transition-all duration-200 shadow-lg hover:shadow-xl
                                       flex items-center justify-center gap-2 transform hover:scale-105"
            >
              ✅ สร้าง Ticket
            </button>
          </div>
        </form>
      </div>
      </div>

      {/* Floating Navigation */}
      <FloatingNavFab
        items={[
          { label: "ข้อมูลผู้ใช้งาน", to: "/profile", icon: "👤" },
          { label: "ดูรายการ Ticket", to: "/tickets", icon: "📋" },
          { label: "สร้าง Ticket ใหม่", to: "/create-ticket", icon: "📝" },
        ]}
      />
    </div>
  );
}

export default CreateticketPage;
