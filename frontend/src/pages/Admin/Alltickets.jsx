// src/pages/AllTickets.jsx
import { useEffect, useState, useMemo} from "react";
import axios from "../../api/axios";
import { Navigate, useNavigate } from "react-router-dom";
import { MessageCircle, Filter, Search, SortAsc, SortDesc, Clipboard, ArrowLeft, ArrowRight } from "lucide-react";
import FloatingNavFab from "../../components/FloatingNavFab";
import Particles from '../../components/Particles';

const DEPARTMENTS = [
  { value: "support", label: "Support" },
  { value: "technical", label: "Technical" },
  { value: "billing", label: "Billing" },
  { value: "sales", label: "Sales" },
  { value: "other", label: "Other" },
];

function AllTickets() {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState(null);
  const [agents, setAgents] = useState([]);
  const [filters, setFilters] = useState({ 
    department: "",
    status: "",
    priority: "",
    q: "",
  });
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [sort, setSort] = useState("updatedAt,-1");
  const [sortField, setSortField] = useState("updatedAt");
  const [sortDirection, setSortDirection] = useState(-1);
  const navigate = useNavigate();

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (filters.q) p.set("q", filters.q);
    if (filters.status) p.set("status", filters.status);
    if (filters.priority) p.set("priority", filters.priority);
    if (filters.department) p.set("department", filters.department);

    p.set("page", String(page));
    p.set('limit', String(limit));
    if (sort) p.set('sort', sort);
    return p.toString();
  }, [filters,page,limit,sort]);

  // ดึง ticket ตาม filter
  const fetchTickets = async () => {
    try {
      const url = params ? `http://localhost:5000/api/tickets/all?${params}` : 'http://localhost:5000/api/tickets/all';

      const res = await axios.get(url);

      setTickets(res.data.data  || []);
      setTotal(res.data.total || 0);

    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 401) {
        setError("unauthorized");
      } else {
        setError("Failed to fetch tickets");
      }
    }
  };

  useEffect(() => {
    fetchTickets();
    const fetchAgents = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/users?role=agent&limit=100');
        setAgents(res.data.data || []);
      } catch (e) {
        console.error('fetch agents failed', e);
      }
    };
    fetchAgents();
    // eslint-disable-next-line
  }, [params]);

  const handleAssign = async (ticketId, assigneeId, department) => {
    try {
      const res = await axios.patch(`http://localhost:5000/api/tickets/${ticketId}/assign`, {
        assigneeId,
        department,
      });
      setTickets((prev) =>
       prev.map((t) => (t._id === ticketId ? res.data.ticket : t))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to assign ticket");
    }
  };

  if (error === "unauthorized") return <Navigate to="/login" />;

  const totalPages = Math.max(Math.ceil(total / limit),1);
  const toggleSort = (field) => {
    setPage(1);
    if (sortField === field) {
      const newDirection = sortDirection === -1 ? 1 : -1;
      setSortDirection(newDirection);
      setSort(`${field},${newDirection}`);
    } else {
      setSortField(field);
      setSortDirection(-1);
      setSort(`${field},-1`);
    }
  };

  // เพิ่มฟังก์ชันสำหรับแสดงประวัติการเปลี่ยนสถานะ
  const renderStatusHistory = (ticket) => (
    Array.isArray(ticket.statusHistory) && ticket.statusHistory.length > 0 && (
      <div className="mt-4">
        <div className="font-semibold mb-1 flex items-center gap-2">
          <span className="text-blue-600">
            <Clipboard className="h-4 w-4" />
          </span>
          ประวัติการเปลี่ยนสถานะ
        </div>
        <ul className="text-sm text-gray-700 space-y-1 pl-6">
          {ticket.statusHistory.map((h, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-200 rounded-full"></span>
              <span className="font-medium text-gray-600">
                {new Date(h.at).toLocaleString()}
              </span>
              <span className="text-gray-500">—</span>
              <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700">{h.from}</span>
              <span className="text-gray-500">→</span>
              <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700">{h.to}</span>
              {h.reason && (
                <span className="text-gray-500 italic">เหตุผล: {h.reason}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    )
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case "open":
        return <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium text-xs">Open</span>;
      case "in_progress":
        return <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-700 font-medium text-xs">In Progress</span>;
      case "closed":
        return <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-700 font-medium text-xs">Closed</span>;
      default:
        return <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-700 font-medium text-xs">{status}</span>;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "high":
        return <span className="px-2 py-1 rounded-full bg-red-100 text-red-700 font-medium text-xs">High</span>;
      case "medium":
        return <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-700 font-medium text-xs">Medium</span>;
      case "low":
        return <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium text-xs">Low</span>;
      default:
        return <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-700 font-medium text-xs">{priority}</span>;
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortDirection === -1 ? 
      <SortDesc className="inline h-4 w-4 ml-1" /> : 
      <SortAsc className="inline h-4 w-4 ml-1" />;
  };

  return (
    <div className="bg-gray-50 min-h-screen py-8">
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h1 className="text-2xl font-bold text-[#1E40AF] mb-6 flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1E40AF] rounded-lg flex items-center justify-center">
              <span className="text-white text-lg">📋</span>
            </div>
            All Tickets (Admin Only)
          </h1>

          {/* ฟิลเตอร์แบบสวยงาม */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  className="border rounded-lg pl-9 pr-3 py-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                  placeholder="ค้นหา (title/description)"
                  value={filters.q}
                  onChange={(e) => { setPage(1); setFilters(f => ({ ...f, q: e.target.value })); }}
                />
              </div>
              
              <div className="relative min-w-[150px]">
                <select
                  className="border rounded-lg p-2 w-full appearance-none pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                  value={filters.status}
                  onChange={(e) => { setPage(1); setFilters(f => ({ ...f, status: e.target.value })); }}
                >
                  <option value="">ทุกสถานะ</option>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="closed">Closed</option>
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                  <Filter className="h-4 w-4" />
                </div>
              </div>
              
              <div className="relative min-w-[150px]">
                <select
                  className="border rounded-lg p-2 w-full appearance-none pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                  value={filters.priority}
                  onChange={(e) => { setPage(1); setFilters(f => ({ ...f, priority: e.target.value })); }}
                >
                  <option value="">ทุก Priority</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                  <Filter className="h-4 w-4" />
                </div>
              </div>
              
              <div className="relative min-w-[150px]">
                <select
                  value={filters.department}
                  onChange={(e) => { setPage(1); setFilters((f) => ({ ...f, department: e.target.value })); }}
                  className="border rounded-lg p-2 w-full appearance-none pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none"
                >
                  <option value="">ทุกแผนก</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                  <Filter className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
              {error}
            </div>
          )}

          {tickets.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📋</span>
              </div>
              <p className="text-[#374151] text-lg">ไม่พบ Ticket</p>
              <p className="text-gray-500 text-sm mt-1">ลองปรับตัวกรองเพื่อดูผลลัพธ์เพิ่มเติม</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full table-auto border-collapse rounded-lg overflow-hidden">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleSort('_id')}>
                      ID {getSortIcon('_id')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleSort('title')}>
                      Title {getSortIcon('title')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleSort('category')}>
                      Category {getSortIcon('category')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleSort('priority')}>
                      Priority {getSortIcon('priority')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b cursor-pointer hover:bg-gray-100 transition-colors" onClick={() => toggleSort('status')}>
                      Status {getSortIcon('status')}
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                      Department
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                      Assignee
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                      User
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-b">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {tickets.map((t) => (
                    <tr key={t._id} className="hover:bg-blue-50 transition-colors group">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        <span className="font-mono">{t._id.slice(-6)}</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                        <div className="font-medium">{t.title}</div>
                        {renderStatusHistory(t)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {t.category}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {getPriorityBadge(t.priority)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {getStatusBadge(t.status)}
                      </td>
                      {/* Department */}
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        <select
                          value={t.department || "support"}
                          onChange={(e) =>
                            handleAssign(
                              t._id,
                              t.assignee?._id || null,
                              e.target.value
                            )
                          }
                          className="border rounded-lg p-2 w-full appearance-none pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-sm"
                        >
                          {DEPARTMENTS.map((d) => (
                            <option key={d.value} value={d.value}>
                              {d.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      {/* Assignee */}
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        <select
                          value={t.assignee?._id || ""}
                          onChange={(e) =>
                            handleAssign(
                              t._id,
                              e.target.value || null,
                              t.department
                            )
                          }
                          className="border rounded-lg p-2 w-full appearance-none pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-sm"
                        >
                          <option value="">— Unassigned —</option>
                          {agents.filter(u => u.department === t.department || !t.department)
                            .map((u) => (
                            <option key={u._id} value={u._id}>
                              {u.username}
                            </option>
                          ))}
                        </select>
                      </td>
                      {/* Owner user */}
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-xs font-medium">
                            {t.userId?.username?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <div className="font-medium">{t.userId?.username || "-"}</div>
                            <div className="text-xs text-gray-400">{t.userId?.email || "-"}</div>
                          </div>
                        </div>
                      </td>
                      {/* Go chat */}
                      <td className="px-4 py-3 whitespace-nowrap text-sm">
                        <button
                          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm bg-[#1E40AF] text-white hover:bg-blue-700 transition-colors"
                          onClick={() => navigate(`/tickets/${t._id}/chat`)}
                        >
                          <MessageCircle className="w-4 h-4" />
                          Chat
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 mt-6 rounded-lg">
            <div className="flex flex-1 items-center justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  แสดง <span className="font-medium">{tickets.length}</span> รายการ
                  จากทั้งหมด <span className="font-medium">{total}</span> รายการ
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  className={`relative inline-flex items-center gap-1 px-4 py-2 border ${page <= 1 ? 'border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed' : 'border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100'} rounded-md text-sm font-medium transition-colors`}
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(p - 1, 1))}
                >
                  <ArrowLeft className="h-4 w-4" />
                  ย้อนกลับ
                </button>
                <span className="text-sm text-gray-700">
                  หน้า <span className="font-medium">{page}</span> จาก <span className="font-medium">{totalPages}</span>
                </span>
                <button
                  className={`relative inline-flex items-center gap-1 px-4 py-2 border ${page >= totalPages ? 'border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed' : 'border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100'} rounded-md text-sm font-medium transition-colors`}
                  disabled={page >= totalPages}
                  onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                >
                  ถัดไป
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
      
      <FloatingNavFab
        items={[
          { label: "ดูรายการ Ticket", to: "/tickets", icon: "📋" },
          { label: "สร้าง Ticket ใหม่", to: "/create-ticket", icon: "📝" },

        ]}
      />
    </div>
  );
}

export default AllTickets;
