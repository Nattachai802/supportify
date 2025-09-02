import { useEffect, useState } from 'react';
import axios from '../../api/axios.js';
import { Link } from 'react-router-dom';
import FloatingNavFab from "../../components/FloatingNavFab"; 
import Particles from '../../components/Particles';

export default function UserProfile() {
  const [me, setMe] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/me');
        setMe(res.data);
      } catch (e) {
        setErr(e?.response?.data?.message || 'Failed to load profile');
      }
    })();
  }, []);

  if (err) return <div className="p-4 text-red-600">{err}</div>;
  if (!me) return <div className="p-4 text-gray-600">Loading...</div>;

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
      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="max-w-2xl mx-auto bg-gradient-to-r from-blue-100 to-yellow-100 shadow-lg rounded-lg p-4 border border-blue-200 relative overflow-hidden">
          {/* Header bar similar to Thai ID card */}
          <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-r from-blue-500 to-blue-600 flex items-center px-3">
            <div className="w-8 h-8 bg-yellow-300 rounded-full flex items-center justify-center mr-2">
              <span className="text-blue-800 font-bold text-xs">🇹🇭</span>
            </div>
            <h1 className="text-lg font-bold text-white">บัตรประจำตัวระบบ Supportify</h1>
          </div>
          
          <div className="mt-12 grid grid-cols-3 gap-4">
            {/* Left side - User information */}
            <div className="col-span-2 space-y-3">
              {/* Identification Number */}
              <div className="grid grid-cols-3 items-center">
                <span className="text-xs font-medium text-blue-800">ID Number</span>
                <span className="col-span-2 text-base font-bold text-blue-900">
                  {me._id || '0000'}
                </span>
              </div>

              {/* Name */}
              <div className="grid grid-cols-3 items-center">
                <span className="text-xs font-medium text-blue-800">ชื่อ-นามสกุล</span>
                <span className="col-span-2 text-base font-bold text-blue-900">{me.username}</span>
              </div>

              {/* Email */}
              <div className="grid grid-cols-3 items-center">
                <span className="text-xs font-medium text-blue-800">อีเมล</span>
                <span className="col-span-2 text-sm text-blue-800">{me.email}</span>
              </div>

              {/* Role */}
              <div className="grid grid-cols-3 items-center">
                <span className="text-xs font-medium text-blue-800">ตำแหน่ง</span>
                <span className="col-span-2 text-sm text-blue-800 uppercase">{me.role}</span>
              </div>

              {/* Department */}
              <div className="grid grid-cols-3 items-center">
                <span className="text-xs font-medium text-blue-800">แผนก</span>
                <span className="col-span-2 text-sm text-blue-800">{me.department || '-'}</span>
              </div>

              {/* Issue Date */}
              <div className="grid grid-cols-3 items-center">
                <span className="text-xs font-medium text-blue-800">วันออกบัตร</span>
                <span className="col-span-2 text-xs text-blue-700">
                  {new Date(me.createdAt).toLocaleDateString('th-TH')}
                </span>
              </div>
            </div>

            {/* Right side - Photo */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-24 bg-blue-50 border border-blue-200 flex items-center justify-center mb-1">
                <img
                  src={me.avatarUrl || `https://api.dicebear.com/7.x/shapes/svg?seed=${me.username}`}
                  alt="avatar"
                  className="w-18 h-22 object-cover"
                />
              </div>
              <div className="text-xs text-blue-600 text-center">รูปถ่าย</div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-between pt-3 border-t border-blue-200 mt-4">
            <div className="flex gap-2">
              <Link 
                to="/edit-profile" 
                className="px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md shadow hover:bg-blue-700"
              >
                แก้ไขข้อมูล
              </Link>
              <Link 
                to="/change-password" 
                className="px-3 py-1.5 bg-yellow-500 text-white text-sm font-medium rounded-md shadow hover:bg-yellow-600"
              >
                เปลี่ยนรหัสผ่าน
              </Link>
            </div>
            
            {/* Expiry date */}
            <div className="text-right">
              <div className="text-xs text-blue-600">วันหมดอายุ</div>
              <div className="text-xs font-bold text-blue-800">
                {new Date(new Date(me.createdAt).getTime() + 5 * 365 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB')}
              </div>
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
