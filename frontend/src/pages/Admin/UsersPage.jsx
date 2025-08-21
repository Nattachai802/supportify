import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import axios from "../../api/axios";

const ROLES = [
  { value: 'customer', label: 'Customer' },
  { value: 'agent',    label: 'Agent' },
  { value: 'admin',    label: 'Admin' },
];
const DEPARTMENTS = [
  { value: 'support',   label: 'Support' },
  { value: 'technical', label: 'Technical' },
  { value: 'billing',   label: 'Billing' },
  { value: 'sales',     label: 'Sales' },
  { value: 'other',     label: 'Other' },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');          // filter role
  const [department, setDepartment] = useState(''); // filter dept
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState(null);

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (role) p.set('role', role);
    if (department) p.set('department', department);
    p.set('page', String(page));
    p.set('limit', String(limit));
    return p.toString();
  }, [q, role, department, page, limit]);

  const fetchUsers = async () => {
    try {
      const url = params ? `/api/users?${params}` : '/api/users';
      const res = await axios.get(url);
      setUsers(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 401) {
        setError('unauthorized');
      } else {
        setError('failed');
      }
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const handleChangeRole = async (userId, newRole) => {
    try {
      const res = await axios.patch(`/api/users/${userId}/role`, { role: newRole });
      const updated = res.data.user;
      setUsers(prev => prev.map(u => {
        if (u._id === userId) {
          // คำนวณค่าใหม่ทันที
          return {
            ...u,
            ...updated,
            canEditDepartment: updated.role !== 'customer',
            department: updated.role === 'customer' ? null : (updated.department ?? null),
          };
        }
        return u;
      }));
    } catch (err) {
      alert(err.response?.data?.error?.message || 'เปลี่ยนสิทธิ์ไม่สำเร็จ');
    }
  };

  const handleChangeDepartment = async (userId, newDepartment) => {
    try {
      const res = await axios.patch(`/api/users/${userId}/department`, { department: newDepartment });
      const updated = res.data.user;

      setUsers(prev => prev.map(u => (u._id === userId ? { ...u, ...updated } : u)));
    } catch (err) {
      alert(err.response?.data?.error?.message || 'เปลี่ยนแผนกไม่สำเร็จ');
    }
  };


  if (error === 'unauthorized') return <Navigate to="/login" />;

  const totalPages = Math.max(Math.ceil(total / limit), 1);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">👤 User Management (Admin)</h1>

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        <input
          className="border rounded p-2 flex-1"
          placeholder="ค้นหา username/email"
          value={q}
          onChange={(e) => { setPage(1); setQ(e.target.value); }}
        />
        <select
          className="border rounded p-2"
          value={role}
          onChange={(e) => { setPage(1); setRole(e.target.value); }}
        >
          <option value="">ทุก Role</option>
          {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        <select
          className="border rounded p-2"
          value={department}
          onChange={(e) => { setPage(1); setDepartment(e.target.value); }}
        >
          <option value="">ทุกแผนก</option>
          {DEPARTMENTS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
        </select>
      </div>

      {/* Table */}
      <table className="min-w-full table-auto border-collapse border border-gray-300">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-3 py-2 text-left">Username</th>
            <th className="border px-3 py-2 text-left">Email</th>
            <th className="border px-3 py-2 text-left">Department</th>
            <th className="border px-3 py-2 text-left">Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u._id}>
              <td className="border px-3 py-2">{u.username}</td>
              <td className="border px-3 py-2">{u.email}</td>
              <td className="border px-3 py-2">
                < select
                  value={u.department ?? ''}
                  disabled={!u.canEditDepartment} 
                  onChange={(e) => handleChangeDepartment(u._id, e.target.value)}
                  className="border rounded p-1 disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    <option value="">—</option>
                    {DEPARTMENTS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                  </select>
              </td>
              <td className="border px-3 py-2">
                <select
                  value={u.role}
                  onChange={(e) => handleChangeRole(u._id, e.target.value)}
                  className="border rounded p-1"
                >
                  {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </td>
            </tr>
          ))}
          {users.length === 0 && (
            <tr>
              <td className="border px-3 py-4 text-center text-gray-500" colSpan={4}>
                ไม่พบผู้ใช้
              </td>
            </tr>
          )}
        </tbody>
      </table>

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
