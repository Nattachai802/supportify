import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";

export default function FloatingNavFab({ items = [] }) {
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null); // เก็บข้อมูล user
  const boxRef = useRef(null);

  useEffect(() => {
    // ดึงข้อมูล user จาก localStorage
    const fetchUser = () => {
      try {
        const userData = JSON.parse(localStorage.getItem("user"));
        setUser(userData);
      } catch (err) {
        console.error("Failed to fetch user data", err);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const visibleItems = [
    ...items,
    ...(user?.role === "admin"
      ? [
          { label: "ดู Ticket ทั้งหมด", to: "/admin/all-tickets", icon: "📑" },
          { label: "จัดการผู้ใช้", to: "/admin/users", icon: "👤" },
          { label: "ดู Audit Log", to: "/admin/audit", icon: "🕵️‍♂️" },
          { label: "Dashboard", to: "/dashboard", icon: "📊" },
        ]
      : []),
    ...(user?.role === "agent"
      ? [
          { label: "My Queue", to: "/my-queue", icon: "📋" },
        ]
      : []),
  ];

  // ฟังก์ชัน Logout
  const handleLogout = () => {
    localStorage.removeItem("token"); // ลบ token ออกจาก localStorage
    localStorage.removeItem("user"); // ลบข้อมูล user ออกจาก localStorage
    nav("/login"); // เปลี่ยนเส้นทางไปยังหน้า Login
  };

  return (
    <div
      ref={boxRef}
      className="fixed left-4 bottom-4 z-50 select-none"
      aria-live="polite"
    >
      {/* เมนูที่แตกออกมา */}
      <div
        className={`mb-4 origin-bottom transition-all duration-300 ease-out
        ${open 
          ? "opacity-100 scale-100 translate-y-0" 
          : "opacity-0 scale-95 pointer-events-none translate-y-3"
        }`}
      >
        <div className="bg-white rounded-xl shadow-2xl border border-gray-200 backdrop-blur-sm overflow-hidden">
          <div className="p-2">
            <ul className="space-y-1">
              {visibleItems.map((it, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => {
                      setOpen(false);
                      nav(it.to);
                    }}
                    className="group flex items-center gap-3 px-4 py-3 rounded-lg w-full
                               text-sm font-medium text-gray-700 bg-white
                               hover:bg-gray-50 hover:text-[#1E40AF] 
                               active:bg-gray-100 active:scale-[0.98]
                               transition-all duration-200 ease-out
                               border border-transparent hover:border-gray-200"
                  >
                    {/* ไอคอนพร้อมเอฟเฟกต์ */}
                    <span 
                      className="flex-shrink-0 w-8 h-8 rounded-lg bg-gray-100 
                                 flex items-center justify-center text-lg
                                 group-hover:bg-[#1E40AF] group-hover:text-white
                                 transition-all duration-200"
                      aria-hidden
                    >
                      {it.icon || "🎫"}
                    </span>
                    <span className="text-left whitespace-nowrap">{it.label}</span>
                  </button>
                </li>
              ))}
            </ul>

            {/* เส้นแบ่ง */}
            <div className="border-t border-gray-200 mt-4 pt-4">
              <button
                onClick={() => {
                  setOpen(false);
                  handleLogout(); // เรียกฟังก์ชัน Logout
                }}
                className="group flex items-center gap-3 px-4 py-3 rounded-lg w-full
                           text-sm font-medium text-red-600 bg-white
                           hover:bg-red-50 hover:text-red-700 
                           active:bg-red-100 active:scale-[0.98]
                           transition-all duration-200 ease-out
                           border border-transparent hover:border-red-200"
              >
                <span 
                  className="flex-shrink-0 w-8 h-8 rounded-lg bg-red-100 
                             flex items-center justify-center text-lg
                             group-hover:bg-red-600 group-hover:text-white
                             transition-all duration-200"
                  aria-hidden
                >
                  🔒
                </span>
                <span className="text-left whitespace-nowrap">Logout</span>
              </button>
            </div>
          </div>
          
          {/* ลูกศรชี้ */}
          <div className="absolute -bottom-1 left-6 w-3 h-3 bg-white border-r border-b 
                          border-gray-200 transform rotate-45 shadow-sm">
          </div>
        </div>
      </div>

      {/* ปุ่มหลักแบบกลม */}
      <button
        type="button"
        aria-expanded={open}
        aria-label="เมนูนำทางด่วน"
        onClick={() => setOpen((v) => !v)}
        className={`relative w-16 h-16 rounded-full shadow-2xl border-2
        flex items-center justify-center text-white
        transition-all duration-300 ease-out active:scale-90 hover:scale-105
        before:absolute before:inset-0 before:rounded-full before:transition-all before:duration-300
        ${open 
          ? "bg-[#10B981] border-[#10B981] shadow-[#10B981]/30 before:shadow-lg before:shadow-[#10B981]/40" 
          : "bg-[#1E40AF] border-[#1E40AF] shadow-[#1E40AF]/30 hover:bg-[#1E3A8A] before:shadow-lg before:shadow-[#1E40AF]/40"
        }`}
      >
        {/* ไอคอนพร้อมแอนิเมชั่น */}
        <span
          className={`transition-transform duration-300 ease-out ${open ? "rotate-180" : "rotate-0"}`}
          aria-hidden
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </span>
        
        {/* เอฟเฟกต์ Ripple */}
        <div className={`absolute inset-0 rounded-full transition-all duration-500
          ${open ? "animate-ping opacity-20" : "opacity-0"}
          ${open ? "bg-[#10B981]" : "bg-[#1E40AF]"}`
        }></div>
      </button>
    </div>
  );
}
