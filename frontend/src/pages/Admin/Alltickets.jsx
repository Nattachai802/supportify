// src/pages/AllTickets.jsx
import { useEffect, useState, useMemo} from "react";
import axios from "../../api/axios";
import { Navigate, useNavigate } from "react-router-dom";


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
      const url = params ? `/api/tickets/all?${params}` : '/api/tickets/all';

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
        const res = await axios.get('/api/users?role=agent&limit=100');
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
      const res = await axios.patch(`/api/tickets/${ticketId}/assign`, {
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
    setSort(prev => {
      const [k,v] = String(prev || "").split(",");
      if (k === field) return `${field},${Number(v) === -1 ? 1 : -1}`;
      return `${field},-1`;
    });
  };

  // เพิ่มฟังก์ชันสำหรับแสดงประวัติการเปลี่ยนสถานะ
const renderStatusHistory = (ticket) => (
  Array.isArray(ticket.statusHistory) && ticket.statusHistory.length > 0 && (
    <div className="mt-4">
      <div className="font-semibold mb-1">ประวัติการเปลี่ยนสถานะ</div>
      <ul className="text-sm text-gray-700 space-y-1">
        {ticket.statusHistory.map((h, i) => (
          <li key={i}>
            {new Date(h.at).toLocaleString()} — {h.from} → {h.to}
            {h.reason ? ` (เหตุผล: ${h.reason})` : ''}
          </li>
        ))}
      </ul>
    </div>
  )
);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">📋 All Tickets (Admin Only)</h1>

      {/* ฟิลเตอร์แผนก */}
      <div className="mb-4">
        <input
          className="border rounded p-1 mr-2"
          placeholder="ค้นหา (title/description)"
          value={filters.q}
          onChange={(e) => { setPage(1); setFilters(f => ({ ...f, q: e.target.value })); }}
        />
        <select
          className="border rounded p-1 mr-2"
          value={filters.status}
          onChange={(e) => { setPage(1); setFilters(f => ({ ...f, status: e.target.value })); }}
        >
          <option value="">ทุกสถานะ</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="closed">Closed</option>
        </select>
        <select
          className="border rounded p-1 mr-2"
          value={filters.priority}
          onChange={(e) => { setPage(1); setFilters(f => ({ ...f, priority: e.target.value })); }}
        >
          <option value="">ทุก Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select
          value={filters.department}
          onChange={(e) => { setPage(1); setFilters((f) => ({ ...f, department: e.target.value })); }}
          className="border rounded p-1 mr-2"
        >
          <option value="">ทุกแผนก</option>
          {DEPARTMENTS.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-red-500">{error}</p>}

      {tickets.length === 0 ? (
        <p>ไม่พบ Ticket</p>
      ) : (
        <table className="min-w-full table-auto border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2 cursor-pointer" onClick={() => toggleSort('_id')}>ID</th>
              <th className="border px-4 py-2 cursor-pointer" onClick={() => toggleSort('title')}>Title</th>
              <th className="border px-4 py-2 cursor-pointer" onClick={() => toggleSort('category')}>Category</th>
              <th className="border px-4 py-2 cursor-pointer" onClick={() => toggleSort('priority')}>Priority</th>
              <th className="border px-4 py-2 cursor-pointer" onClick={() => toggleSort('status')}>Status</th>
              <th className="border px-4 py-2">Department</th>
              <th className="border px-4 py-2">Assignee</th>
              <th className="border px-4 py-2">User</th>
              <th className="border px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <>
                <tr key={t._id}>
                  <td className="border px-4 py-2">{t._id}</td>
                  <td className="border px-4 py-2">{t.title}</td>
                  <td className="border px-4 py-2">{t.category}</td>
                  <td className="border px-4 py-2">{t.priority}</td>
                  <td className="border px-4 py-2">{t.status}</td>
                  {/* Department */}
                  <td className="border px-4 py-2">
                    <select
                      value={t.department || "support"}
                      onChange={(e) =>
                        handleAssign(
                          t._id,
                          t.assignee?._id || null,
                          e.target.value
                        )
                      }
                      className="border rounded p-1"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d.value} value={d.value}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  {/* Assignee */}
                  <td className="border px-4 py-2">
                    <select
                      value={t.assignee?._id || ""}
                      onChange={(e) =>
                        handleAssign(
                          t._id,
                          e.target.value || null,
                          t.department
                        )
                      }
                      className="border rounded p-1"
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
                  <td className="border px-4 py-2">
                    {t.userId?.username || "-"} ({t.userId?.email || "-"})
                  </td>
                  {/* Go chat */}
                  <td className="border px-4 py-2">
                    <button
                      className="border px-3 py-1 rounded"
                      onClick={() => navigate(`/tickets/${t._id}/chat`)}
                    >
                      Open Chat
                    </button>
                  </td>
                </tr>
                <tr>
                  <td colSpan={9} className="bg-gray-50 px-4 py-2">
                    {renderStatusHistory(t)}
                  </td>
                </tr>
              </>
            ))}
          </tbody>
        </table>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-end gap-2 mt-3">
        <button
          className="border px-3 py-1 rounded"
          disabled={page <= 1}
          onClick={() => setPage(p => Math.max(p - 1, 1))}
        >
          ◀ Prev
        </button>
        <span className="text-sm text-gray-600">
          Page {page} / {totalPages}
        </span>
        <button
          className="border px-3 py-1 rounded"
          disabled={page >= totalPages}
          onClick={() => setPage(p => Math.min(p + 1, totalPages))}
        >
          Next ▶
        </button>
      </div>
    </div>
  );
}

export default AllTickets;
