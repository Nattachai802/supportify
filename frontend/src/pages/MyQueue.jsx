import { useEffect, useMemo, useState } from "react";
import axios from "../api/axios";
import { Navigate, useNavigate } from "react-router-dom";

function MyQueue() {
  const [tickets, setTickets] = useState([]);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({ q: "", status: "" });
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [sort, setSort] = useState("updatedAt,-1");
  const navigate = useNavigate();

  const params = useMemo(() => { //ใช้ useMemo เพื่อสร้าง query string สำหรับการเรียก API
    const p = new URLSearchParams(); // สร้าง instance ของ URLSearchParams
    if (filters.q) p.set("q", filters.q); // ถ้ามีการกรอกคำค้นหาให้เพิ่มลงใน query string
    if (filters.status) p.set("status", filters.status); // ถ้ามีการเลือกสถานะให้เพิ่มลงใน query string
    p.set("page", String(page));  // เพิ่มหมายเลขหน้าลงใน query string
    p.set("limit", String(limit)); // เพิ่มจำนวนรายการต่อหน้าลงใน query string
    if (sort) p.set("sort", sort); // ถ้ามีการเลือกการจัดเรียงให้เพิ่มลงใน query string
    return p.toString(); // แปลง query string เป็น string และส่งกลับ
  }, [filters, page, limit, sort]);

  const fetchTickets = async () => { // ฟังก์ชันสำหรับดึงรายการตั๋ว
    try {
        const url = params ? `/api/tickets/agent_assign?${params}` : '/api/tickets/agent_assign'; // สร้าง URL สำหรับเรียก API
        const res = await axios.get(url); // เรียก API
        setTickets(res.data.data || []); // ตั้งค่ารายการตั๋ว
        setTotal(res.data.total || 0); // ตั้งค่าจำนวนรวมของตั๋ว
    } catch (err) {
      if (err.response?.status === 401) setError("unauthorized");
      else if (err.response?.status === 403) setError("forbidden");
      else setError("failed");
    }
  }

  useEffect(() => { // ดึงข้อมูลตั๋วเมื่อมีการเปลี่ยนแปลง params
    fetchTickets();
    }, [params]);

  if (error === "unauthorized") return <Navigate to="/login" />;
  if (error === "forbidden") return <div className="p-6 text-red-600">ต้องเป็น Agent หรือ Admin</div>;

  const totalPages = Math.max(Math.ceil(total / limit), 1); // คำนวณจำนวนหน้าทั้งหมด
  const toggleSort = (field) => { // ฟังก์ชันสำหรับเปลี่ยนการจัดเรียง
    setPage(1); // รีเซ็ตหน้าเป็น 1
    setSort((prev) => {
        const [k, v] = String(prev || "").split(","); // แยก key และ value
        if (k === field) return `${field},${Number(v) === -1 ? 1 : -1}`; // สลับระหว่าง 1 และ -1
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
      const res = await axios.patch(`/api/tickets/${ticketId}/status`, body);
      // สมมติ server คืน ticket แบบ populated
      const updated = res.data.ticket || res.data;
      setTickets(prev => prev.map(t => (t._id === ticketId ? updated : t)));
    } catch (e) {
      console.error(e);
      alert(e.response?.data?.message || 'เปลี่ยนสถานะไม่สำเร็จ');
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">🧑‍💻 My Queue</h1>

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
      </div>

      {tickets.length === 0 ? (
        <p>ยังไม่มีคิวงานที่มอบหมายให้คุณ</p>
      ) : (
        <table className="min-w-full table-auto border-collapse border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2 cursor-pointer" onClick={() => toggleSort('updatedAt')}>Updated</th>
              <th className="border px-4 py-2 cursor-pointer" onClick={() => toggleSort('title')}>Title</th>
              <th className="border px-4 py-2">User</th>
              <th className="border px-4 py-2">Priority</th>
              <th className="border px-4 py-2 cursor-pointer" onClick={() => toggleSort('status')}>Status</th>
              <th className="border px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map(t => (
              <tr key={t._id}>
                <td className="border px-4 py-2">{new Date(t.updatedAt).toLocaleString()}</td>
                <td className="border px-4 py-2">{t.title}</td>
                <td className="border px-4 py-2">{t.userId?.username || '-'}</td>
                <td className="border px-4 py-2">{t.priority}</td>
                <td className="border px-4 py-2">
                  <select
                    value={t.status}
                    onChange={(e) => handleChangeStatus(t._id, e.target.value)}
                    className="border rounded p-1"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                </td>
                <td className="border px-4 py-2">
                  <button
                    className="border px-3 py-1 rounded"
                    onClick={() => navigate(`/tickets/${t._id}/chat`)}
                  >
                    Open Chat
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="flex items-center justify-end gap-2 mt-3">
        <button
          className="border px-3 py-1 rounded"
          disabled={page <= 1}
          onClick={() => setPage(p => Math.max(p - 1, 1))}
        >
          ◀ Prev
        </button>
        <span className="text-sm text-gray-600">
          Page {page} / {Math.max(Math.ceil(total / limit), 1)}
        </span>
        <button
          className="border px-3 py-1 rounded"
          disabled={page >= Math.max(Math.ceil(total / limit), 1)}
          onClick={() => setPage(p => p + 1)}
        >
          Next ▶
        </button>
      </div>
    </div>
  );
}

export default MyQueue