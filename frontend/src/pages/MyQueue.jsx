import { useEffect, useMemo, useState } from "react";
import axios from "../api/axios";
import { Navigate, useNavigate } from "react-router-dom";
import { Edit3, MessageCircle, Filter, Search, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import FloatingNavFab from "../components/FloatingNavFab";
import Particles from '../components/Particles';
 
function MyQueue() {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ q: "", status: "" });
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [sort, setSort] = useState("updatedAt,-1");
  const navigate = useNavigate();

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (filters.q) p.set("q", filters.q);
    if (filters.status) p.set("status", filters.status);
    p.set("page", String(page));
    p.set("limit", String(limit));
    if (sort) p.set("sort", sort);
    return p.toString();
  }, [filters, page, limit, sort]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const url = params ? `http://localhost:5000/api/tickets/agent_assign?${params}` : 'http://localhost:5000/api/tickets/agent_assign';
      const res = await axios.get(url);
      setTickets(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      if (err.response?.status === 401) setError("unauthorized");
      else if (err.response?.status === 403) setError("forbidden");
      else setError("failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTickets();
  }, [params]);

  if (error === "unauthorized") return <Navigate to="/login" />;
  if (error === "forbidden") return <div className="p-6 text-red-600">ต้องเป็น Agent หรือ Admin</div>;

  const totalPages = Math.max(Math.ceil(total / limit), 1);
  
  const toggleSort = (field) => {
    setPage(1);
    setSort((prev) => {
        const [k, v] = String(prev || "").split(",");
        if (k === field) return `${field},${Number(v) === -1 ? 1 : -1}`;
        return `${field},-1`;
    });
  }

  const handleChangeStatus = async (ticketId, newStatus) => {
    const body = { status: newStatus };
    if (newStatus === 'closed') {
      const reason = prompt("กรุณาใส่เหตุผลในการปิดตั๋ว");
      if (!reason || !reason.trim()) {
        alert("กรุณาใส่เหตุผลในการปิดตั๋ว");
        return;
      }
      body.closingReason = reason.trim();
    }
    try {
      const res = await axios.patch(`http://localhost:5000/api/tickets/${ticketId}/status`, body);
      const updated = res.data.ticket || res.data;
      setTickets(prev => prev.map(t => (t._id === ticketId ? updated : t)));
    } catch (e) {
      console.error(e);
      alert(e.response?.data?.message || 'เปลี่ยนสถานะไม่สำเร็จ');
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case "open":
        return {
          bg: "bg-[#10B981]",
          text: "text-white",
          label: "เปิด",
          dotColor: "bg-green-400",
          selectClass: "bg-green-100 border-green-200 text-green-700"
        };
      case "in_progress":
        return {
          bg: "bg-[#1E40AF]",
          text: "text-white", 
          label: "กำลังดำเนินการ",
          dotColor: "bg-blue-400",
          selectClass: "bg-blue-100 border-blue-200 text-blue-700"
        };
      case "closed":
        return {
          bg: "bg-[#374151]",
          text: "text-white",
          label: "ปิด",
          dotColor: "bg-gray-400",
          selectClass: "bg-gray-100 border-gray-200 text-gray-700"
        };
      default:
        return {
          bg: "bg-[#374151]",
          text: "text-white",
          label: "ไม่ระบุ",
          dotColor: "bg-gray-400",
          selectClass: "bg-gray-100 border-gray-200 text-gray-700"
        };
    }
  };

  const getSortIcon = (field) => {
    const [sortField, sortDir] = sort.split(',');
    if (sortField !== field) return null;
    
    return sortDir === '-1' ? (
      <svg className="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L10 13.586l3.293-3.293a1 1 0 011.414 0z" clipRule="evenodd" />
      </svg>
    ) : (
      <svg className="w-3 h-3 ml-1" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L10 6.414l-3.293 3.293a1 1 0 01-1.414 0z" clipRule="evenodd" />
      </svg>
    );
  };

  const getPriorityConfig = (priority) => {
    switch (priority) {
      case "high":
        return "text-red-700 bg-red-50 border-red-200";
      case "medium":
        return "text-yellow-700 bg-yellow-50 border-yellow-200";
      case "low":
        return "text-green-700 bg-green-50 border-green-200";
      default:
        return "text-gray-700 bg-gray-50 border-gray-200";
    }
  };

  const getFormattedDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EFF6FF] to-[#F9FAFB] py-8 px-4">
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
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-4 mb-4 bg-blue-50 py-2 px-4 rounded-full">
            <div className="w-12 h-12 bg-gradient-to-r from-[#1E40AF] to-[#3B82F6] rounded-full flex items-center justify-center shadow-md">
              <span className="text-white text-xl">🧑‍💻</span>
            </div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#1E40AF] to-[#3B82F6]">
              My Queue
            </h1>
          </div>
          <p className="text-gray-600 text-sm max-w-md mx-auto">
            จัดการคิวงานและตั๋วที่ได้รับมอบหมายให้คุณทำงาน
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl p-4 shadow-md mb-6 border border-gray-100">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">ค้นหา</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={16} className="text-gray-400" />
                </div>
                <input
                  className="pl-10 w-full rounded-lg border border-gray-300 py-2 px-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  placeholder="ค้นหาตามชื่อหรือคำอธิบาย"
                  value={filters.q}
                  onChange={(e) => {
                    setPage(1);
                    setFilters(f => ({ ...f, q: e.target.value }));
                  }}
                />
              </div>
            </div>
            
            <div className="w-full sm:w-auto">
              <label className="block text-sm font-medium text-gray-700 mb-1">สถานะ</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Filter size={16} className="text-gray-400" />
                </div>
                <select
                  className="pl-10 rounded-lg border border-gray-300 py-2 px-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all appearance-none pr-10"
                  value={filters.status}
                  onChange={(e) => {
                    setPage(1);
                    setFilters(f => ({ ...f, status: e.target.value }));
                  }}
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: `right 0.5rem center`,
                    backgroundRepeat: `no-repeat`,
                    backgroundSize: `1.5em 1.5em`
                  }}
                >
                  <option value="">ทุกสถานะ</option>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>
            
            <button 
              onClick={fetchTickets}
              className="rounded-lg border border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-all py-2 px-4 text-sm font-medium flex items-center gap-2"
            >
              <RefreshCw size={16} />
              รีเฟรช
            </button>
          </div>
        </div>

        {/* Tickets Table */}
        {loading ? (
          <div className="bg-white rounded-xl p-10 shadow-md text-center border border-gray-100">
            <div className="inline-flex justify-center">
              <svg className="animate-spin h-8 w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <p className="text-gray-500 mt-3">กำลังโหลดข้อมูลตั๋ว...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="bg-white rounded-xl p-10 shadow-md text-center border border-gray-100">
            <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl">📋</span>
            </div>
            <h3 className="text-xl font-medium text-gray-800 mb-1">ยังไม่มีคิวงานที่มอบหมายให้คุณ</h3>
            <p className="text-gray-500">ตั๋วที่ถูกมอบหมายให้คุณจะแสดงที่นี่</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl p-5 shadow-md border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer" onClick={() => toggleSort('updatedAt')}>
                      <div className="flex items-center">
                        <span>อัพเดทเมื่อ</span>
                        {getSortIcon('updatedAt')}
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer" onClick={() => toggleSort('title')}>
                      <div className="flex items-center">
                        <span>หัวข้อ</span>
                        {getSortIcon('title')}
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      <span>ผู้ใช้</span>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      <span>ความสำคัญ</span>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer" onClick={() => toggleSort('status')}>
                      <div className="flex items-center">
                        <span>สถานะ</span>
                        {getSortIcon('status')}
                      </div>
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      <span>การดำเนินการ</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {tickets.map(t => {
                    const statusConfig = getStatusConfig(t.status);
                    const priorityClass = getPriorityConfig(t.priority);
                    
                    return (
                      <tr key={t._id} className="hover:bg-blue-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="text-sm text-gray-700">{getFormattedDate(t.updatedAt)}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-gray-800 line-clamp-1">{t.title}</div>
                          <div className="text-xs text-gray-500 mt-0.5">ID: {t._id?.slice(-6)}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-700">{t.userId?.username || '-'}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityClass} border`}>
                            {t.priority || 'normal'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={t.status}
                            onChange={(e) => handleChangeStatus(t._id, e.target.value)}
                            className={`appearance-none border rounded-lg px-3 py-1 text-sm transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${statusConfig.selectClass}`}
                            style={{
                              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                              backgroundPosition: `right 0.25rem center`,
                              backgroundRepeat: `no-repeat`,
                              backgroundSize: `1.25em 1.25em`,
                              paddingRight: `1.75rem`
                            }}
                          >
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => navigate(`/tickets/${t._id}/chat`)}
                            className="inline-flex items-center px-3 py-1 bg-[#1E40AF] text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <MessageCircle size={16} className="mr-1" />
                            <span>แชท</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6 bg-white rounded-xl p-3 shadow-md border border-gray-100">
          <button
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 transition-colors flex items-center gap-1 hover:border-blue-300 hover:text-blue-600 disabled:hover:border-gray-300 disabled:hover:text-gray-400"
            disabled={page <= 1 || loading}
            onClick={() => setPage(p => Math.max(p - 1, 1))}
          >
            <ChevronLeft size={16} />
            <span>ก่อนหน้า</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 px-3 py-1 rounded-md bg-blue-50">
              {total} รายการ
            </span>
            <span className="text-sm text-gray-600">
              หน้า <span className="font-medium text-blue-700">{page}</span> / {totalPages}
            </span>
          </div>
          <button
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 transition-colors flex items-center gap-1 hover:border-blue-300 hover:text-blue-600 disabled:hover:border-gray-300 disabled:hover:text-gray-400"
            disabled={page >= totalPages || loading}
            onClick={() => setPage(p => Math.min(p + 1, totalPages))}
          >
            <span>ถัดไป</span>
            <ChevronRight size={16} />
          </button>
        </div>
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

export default MyQueue;