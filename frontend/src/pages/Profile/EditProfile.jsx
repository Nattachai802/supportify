import { useEffect, useState } from 'react';
import axios from '../../api/axios.js';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Building, Save, ArrowLeft, Edit3 } from 'lucide-react';
import FloatingNavFab from "../../components/FloatingNavFab"; 
import Particles from '../../components/Particles';


export default function EditProfile() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    username: '',
    email: '',
    department: ''
  });
  const [me, setMe] = useState(null);
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/me');
        setMe(res.data);
        setForm({
          username: res.data.username || '',
          email: res.data.email || '',
          department: res.data.department || ''
        });
      } catch (err) {
        setErr(err?.response?.data?.message || 'Failed to load profile');
      }
    })();
  }, []);

  const canEditDept = me && me.role !== 'customer';

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setOk('');
    setIsLoading(true);
    
    try {
      const payload = {
        username: form.username.trim(),
        email: form.email.trim()
      };
      if (canEditDept) payload.department = form.department;
      
      const res = await axios.patch('http://localhost:5000/api/me', payload);
      setOk('Profile updated successfully');
      setTimeout(() => nav('/profile'), 800);
    } catch (e) {
      setErr(e?.response?.data?.message || 'Update failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Particles Background */}
      <div className="fixed inset-0 w-full h-full z-0">
        <Particles
          particleColors={['#1E40AF', '#3B82F6', '#60A5FA']}
          particleCount={150}
          particleSpread={10}
          speed={0.05}
          particleBaseSize={80}
          moveParticlesOnHover={true}
          alphaParticles={true}
          disableRotation={false}
        />
      </div>

      {/* Content */}
      <div className="relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#1E40AF] flex items-center gap-3">
              <div className="w-8 h-8 bg-[#1E40AF] rounded-lg flex items-center justify-center">
                <Edit3 className="w-5 h-5 text-white" />
              </div>
              แก้ไขข้อมูลส่วนตัว
            </h1>
            <p className="text-gray-600 mt-2">อัปเดตข้อมูลส่วนตัวของคุณ</p>
          </div>

          {/* Main Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Card Header */}
            <div className="bg-gradient-to-r from-[#1E40AF] to-[#3B82F6] px-6 py-6 relative">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">ข้อมูลผู้ใช้งาน</h2>
                  <p className="text-blue-100 text-sm">จัดการข้อมูลส่วนตัวของคุณ</p>
                </div>
              </div>
              
              {/* Decorative Pattern */}
              <div className="absolute top-0 right-0 w-32 h-32 opacity-10">
                <div className="absolute top-4 right-4 w-6 h-6 border-2 border-white rounded-full"></div>
                <div className="absolute top-8 right-12 w-4 h-4 border border-white rounded-full"></div>
                <div className="absolute top-6 right-16 w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-6">
              {/* Alert Messages */}
              {err && (
                <div className="mb-6 bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 p-4 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">!</span>
                    </div>
                    <p className="text-red-700 font-medium">{err}</p>
                  </div>
                </div>
              )}

              {ok && (
                <div className="mb-6 bg-gradient-to-r from-green-50 to-green-100 border-l-4 border-green-500 p-4 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <p className="text-green-700 font-medium">{ok}</p>
                  </div>
                </div>
              )}

              {/* Form */}
              <form onSubmit={submit} className="space-y-6">
                {/* Username Field */}
                <div className="group">
                  <label htmlFor="username" className="flex items-center gap-2 text-sm font-medium text-[#374151] mb-3">
                    <User className="w-4 h-4 text-[#1E40AF]" />
                    ชื่อผู้ใช้งาน
                  </label>
                  <div className="relative">
                    <input
                      id="username"
                      type="text"
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 
                                focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent
                                transition-all duration-200 bg-gray-50 group-hover:bg-white
                                placeholder:text-gray-400"
                      placeholder="กรอกชื่อผู้ใช้งาน"
                      required
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <div className="w-2 h-2 bg-[#1E40AF] rounded-full opacity-50"></div>
                    </div>
                  </div>
                </div>

                {/* Email Field */}
                <div className="group">
                  <label htmlFor="email" className="flex items-center gap-2 text-sm font-medium text-[#374151] mb-3">
                    <Mail className="w-4 h-4 text-[#1E40AF]" />
                    อีเมล
                  </label>
                  <div className="relative">
                    <input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 
                                focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent
                                transition-all duration-200 bg-gray-50 group-hover:bg-white
                                placeholder:text-gray-400"
                      placeholder="กรอกที่อยู่อีเมล"
                      required
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <div className="w-2 h-2 bg-[#1E40AF] rounded-full opacity-50"></div>
                    </div>
                  </div>
                </div>

                {/* Department Field */}
                {canEditDept && (
                  <div className="group">
                    <label htmlFor="department" className="flex items-center gap-2 text-sm font-medium text-[#374151] mb-3">
                      <Building className="w-4 h-4 text-[#1E40AF]" />
                      แผนก
                    </label>
                    <div className="relative">
                      <select
                        id="department"
                        value={form.department}
                        onChange={(e) => setForm({ ...form, department: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 
                                  focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent
                                  transition-all duration-200 bg-gray-50 group-hover:bg-white
                                  appearance-none cursor-pointer"
                      >
                        <option value="">เลือกแผนก</option>
                        <option value="support">ฝ่ายสนับสนุน (Support)</option>
                        <option value="technical">ฝ่ายเทคนิค (Technical)</option>
                        <option value="billing">ฝ่ายการเงิน (Billing)</option>
                        <option value="sales">ฝ่ายขาย (Sales)</option>
                        <option value="other">อื่น ๆ (Other)</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-100 gap-4">
                  <button
                    type="button"
                    onClick={() => nav('/profile')}
                    className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 font-medium 
                              rounded-xl hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 
                              focus:ring-gray-300 transition-all duration-200 group"
                  >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    ย้อนกลับ
                  </button>
                  
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#1E40AF] to-[#3B82F6] 
                              text-white font-medium rounded-xl hover:from-[#1E3A8A] hover:to-[#2563EB] 
                              focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1E40AF] 
                              transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                              shadow-lg hover:shadow-xl group"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        กำลังบันทึก...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        บันทึกการเปลี่ยนแปลง
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Additional Info Card */}
          {me && (
            <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600 text-sm">ℹ️</span>
                </div>
                <div className='justify-start'>
                  <p className="text-sm text-blue-800">
                    <span className="font-medium">บทบาท:</span> {me.role === 'customer' ? 'ลูกค้า' : me.role}
                  </p>
                  {me.role === 'customer' && (
                    <p className="text-xs text-blue-600 mt-1">
                      * ลูกค้าไม่สามารถแก้ไขแผนกได้
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating FAB */}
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