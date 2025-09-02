import { useState } from 'react';
import axios from '../../api/axios.js';
import { useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, Key, ArrowLeft, Save } from 'lucide-react';
import FloatingNavFab from "../../components/FloatingNavFab"; 
import Particles from '../../components/Particles';


export default function ChangePassword() {
  const nav = useNavigate();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [err, setErr] = useState('');
  const [ok, setOk] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); 
    setOk('');
    setIsLoading(true);
    
    if (form.newPassword !== form.confirm) {
      setErr('รหัสผ่านใหม่ไม่ตรงกัน');
      setIsLoading(false);
      return;
    }
    if (form.newPassword.length < 8) {
      setErr('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร');
      setIsLoading(false);
      return;
    }
    
    try {
      await axios.patch('http://localhost:5000/api/me/password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      setOk('เปลี่ยนรหัสผ่านสำเร็จ');
      setTimeout(() => nav('/profile'), 800);
    } catch (e) {
      setErr(e?.response?.data?.message || 'การอัปเดตล้มเหลว');
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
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
      <div className="relative z-10 min-h-screen px-6 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-[#1E40AF] flex items-center gap-3">
              <div className="w-8 h-8 bg-[#1E40AF] rounded-lg flex items-center justify-center">
                <Key className="w-5 h-5 text-white" />
              </div>
              เปลี่ยนรหัสผ่าน
            </h1>
            <p className="text-gray-600 mt-2">อัปเดตรหัสผ่านเพื่อความปลอดภัยของบัญชี</p>
          </div>

          {/* Main Card */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Card Header */}
            <div className="bg-gradient-to-r from-[#1E40AF] to-[#3B82F6] px-6 py-6 relative">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <Lock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">ความปลอดภัย</h2>
                  <p className="text-blue-100 text-sm">จัดการรหัสผ่านของคุณ</p>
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
                {/* Current Password Field */}
                <Field 
                  label="รหัสผ่านปัจจุบัน" 
                  type={showPasswords.current ? "text" : "password"}
                  value={form.currentPassword}
                  onChange={v => setForm(f => ({...f, currentPassword: v}))} 
                  placeholder="กรอกรหัสผ่านปัจจุบัน"
                  showPassword={showPasswords.current}
                  onTogglePassword={() => togglePasswordVisibility('current')}
                />

                {/* New Password Field */}
                <Field 
                  label="รหัสผ่านใหม่" 
                  type={showPasswords.new ? "text" : "password"}
                  value={form.newPassword}
                  onChange={v => setForm(f => ({...f, newPassword: v}))} 
                  placeholder="กรอกรหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร)"
                  showPassword={showPasswords.new}
                  onTogglePassword={() => togglePasswordVisibility('new')}
                />

                {/* Confirm Password Field */}
                <Field 
                  label="ยืนยันรหัสผ่านใหม่" 
                  type={showPasswords.confirm ? "text" : "password"}
                  value={form.confirm}
                  onChange={v => setForm(f => ({...f, confirm: v}))} 
                  placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                  showPassword={showPasswords.confirm}
                  onTogglePassword={() => togglePasswordVisibility('confirm')}
                />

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
                        กำลังอัปเดต...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 group-hover:scale-110 transition-transform" />
                        อัปเดตรหัสผ่าน
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>

      {/* Floating FAB */}
      <div className="relative z-20">
        <FloatingNavFab
          items={[
            { label: "ข้อมูลผู้ใช้งาน", to: "/profile", icon: "👤" },
            { label: "ดูรายการ Ticket", to: "/tickets", icon: "📋" },
            { label: "สร้าง Ticket ใหม่", to: "/create-ticket", icon: "📝" },
          ]}
        />
      </div>
    </div>
  );
}

function Field({ label, type = 'text', value, onChange, placeholder, showPassword, onTogglePassword }) {
  return (
    <div className="group">
      <label className="flex items-center gap-2 text-sm font-medium text-[#374151] mb-3">
        <Lock className="w-4 h-4 text-[#1E40AF]" />
        {label}
      </label>
      <div className="relative">
        <input
          className="w-full px-4 py-3 rounded-xl border border-gray-200 
                    focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent
                    transition-all duration-200 bg-gray-50 group-hover:bg-white
                    placeholder:text-gray-400 pr-12"
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          required
        />
        {/* Password Toggle Button */}
        <button
          type="button"
          onClick={onTogglePassword}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 
                    hover:text-[#1E40AF] transition-colors"
        >
          {showPassword ? (
            <EyeOff className="w-5 h-5" />
          ) : (
            <Eye className="w-5 h-5" />
          )}
        </button>
      </div>
    </div>
  );
}
