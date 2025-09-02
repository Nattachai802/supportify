import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import FloatingNavFab from "../components/FloatingNavFab";
import Particles from '../components/Particles';

function EditTicketPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [formData, setFormData] = useState({
    title: '', 
    description: '', 
    category: ''
    // ลบ priority ออก
  });

  useEffect(() => {
    console.log("Ticket ID:", id);
    const fetchTicket = async () => {
      try {
        const res = await axios.get(`/api/tickets/${id}`);
        setTicket(res.data);
        setFormData({
          title: res.data.title || '',
          description: res.data.description || '',
          category: res.data.category || ''
          // ลบ priority ออก
        });
      } catch (error) {
        console.error("Error fetching ticket:", error);
        if (error.response?.status === 403) {
          alert('คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้');
          navigate('/tickets');
        } else if (error.response?.status === 404) {
          alert('ไม่พบข้อมูล Ticket นี้');
          navigate('/tickets');
        }
      }
    };
    
    if (id) {
      fetchTicket();
    }
  }, [id, navigate]);

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      // ใช้ relative URL แทน absolute URL
      await axios.put(`/api/tickets/${id}`, formData);
      alert('แก้ไขข้อมูล Ticket สำเร็จ!');
      navigate('/tickets');
    } catch (error) {
      console.error("Error updating ticket:", error);
      if (error.response?.status === 403) {
        alert('คุณไม่มีสิทธิ์แก้ไขข้อมูลนี้');
      } else {
        alert('เกิดข้อผิดพลาดในการแก้ไขข้อมูล');
      }
    }
  };

  if (!ticket) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-[#1E40AF] rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white text-xl">⏳</span>
          </div>
          <p className="text-[#374151] text-lg">กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4 py-8">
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
              <span className="text-white text-xl">✏️</span>
            </div>
            <h2 className="text-3xl font-bold text-[#1E40AF]">
              แก้ไข Ticket
            </h2>
          </div>
          <p className="text-[#374151] text-sm">
            ID: {ticket._id?.slice(-6)} | อัปเดตข้อมูล Ticket ของคุณ
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title + Category ในบรรทัดเดียวกัน */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-2">
                📝 หัวข้อ
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="ใส่หัวข้อปัญหา"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm
                           focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent
                           transition-all duration-200"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-2">
                📂 หมวดหมู่
              </label>
              <select
                name="category"
                value={formData.category}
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

          {/* Created Date (Read-only) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-[#374151] mb-2">
                📅 วันที่สร้าง
              </label>
              <input
                type="text"
                value={ticket.createdAt ? new Date(ticket.createdAt).toLocaleDateString('th-TH') : 'ไม่ระบุ'}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm
                           bg-gray-50 text-gray-600 cursor-not-allowed"
                disabled
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-[#374151] mb-2">
              📄 รายละเอียด
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={5}
              placeholder="อธิบายปัญหาหรือคำขอของคุณ"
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
              onClick={() => navigate('/tickets')}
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
              ✅ บันทึกการแก้ไข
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

export default EditTicketPage;
