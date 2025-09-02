import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import axios from "../../api/axios";
import FloatingNavFab from "../../components/FloatingNavFab";
import Particles from '../../components/Particles';

const ROLES = [
  { value: "customer", label: "Customer" },
  { value: "agent", label: "Agent" },
  { value: "admin", label: "Admin" },
];
const DEPARTMENTS = [
  { value: "support", label: "Support" },
  { value: "technical", label: "Technical" },
  { value: "billing", label: "Billing" },
  { value: "sales", label: "Sales" },
  { value: "other", label: "Other" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [role, setRole] = useState(""); // filter role
  const [department, setDepartment] = useState(""); // filter dept
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(null);

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (role) p.set("role", role);
    if (department) p.set("department", department);
    p.set("page", String(page));
    p.set("limit", String(limit));
    return p.toString();
  }, [q, role, department, page, limit]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const url = params
        ? `http://localhost:5000/api/users?${params}`
        : "http://localhost:5000/api/users";
      const res = await axios.get(url);
      setUsers(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      if (err.response?.status === 403 || err.response?.status === 401) {
        setError("unauthorized");
      } else {
        setError("failed");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const handleChangeRole = async (userId, newRole) => {
    try {
      const res = await axios.patch(
        `http://localhost:5000/api/users/${userId}/role`,
        { role: newRole }
      );
      const updated = res.data.user;
      setUsers((prev) =>
        prev.map((u) => {
          if (u._id === userId) {
            return {
              ...u,
              ...updated,
              canEditDepartment: updated.role !== "customer",
              department:
                updated.role === "customer"
                  ? null
                  : updated.department ?? null,
            };
          }
          return u;
        })
      );
      showSuccess("สิทธิ์ถูกเปลี่ยนเรียบร้อยแล้ว");
    } catch (err) {
      showError(err.response?.data?.error?.message || "เปลี่ยนสิทธิ์ไม่สำเร็จ");
    }
  };

  const handleChangeDepartment = async (userId, newDepartment) => {
    try {
      const res = await axios.patch(
        `http://localhost:5000/api/users/${userId}/department`,
        { department: newDepartment }
      );
      const updated = res.data.user;

      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, ...updated } : u))
      );
      showSuccess("แผนกถูกเปลี่ยนเรียบร้อยแล้ว");
    } catch (err) {
      showError(err.response?.data?.error?.message || "เปลี่ยนแผนกไม่สำเร็จ");
    }
  };

  const showSuccess = (message) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3000);
  };

  const showError = (message) => {
    setError(message);
    setTimeout(() => setError(null), 3000);
  };

  if (error === "unauthorized") return <Navigate to="/login" />;

  const totalPages = Math.max(Math.ceil(total / limit), 1);

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-800";
      case "agent":
        return "bg-blue-100 text-blue-800";
      case "customer":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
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
      <div className="max-w-7xl mx-auto bg-white shadow-xl rounded-2xl p-6 border border-gray-100 transition-all duration-300 hover:shadow-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-4 mb-4 bg-blue-50 py-2 px-4 rounded-full">
            <div className="w-12 h-12 bg-gradient-to-r from-[#1E40AF] to-[#3B82F6] rounded-full flex items-center justify-center shadow-md">
              <span className="text-white text-xl">👤</span>
            </div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#1E40AF] to-[#3B82F6]">
              จัดการผู้ใช้ (Admin)
            </h1>
          </div>
        </div>

        {/* Notification */}
        {success && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-md animate-fadeIn">
            <div className="flex items-center">
              <svg
                className="h-5 w-5 text-green-500 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <p className="text-green-700">{success}</p>
            </div>
          </div>
        )}

        {error && error !== "unauthorized" && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-md animate-fadeIn">
            <div className="flex items-center">
              <svg
                className="h-5 w-5 text-red-500 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-8 bg-gray-50 p-4 rounded-xl shadow-inner">
          <div className="flex-1">
            <label
              htmlFor="search"
              className="block text-xs font-medium text-gray-500 mb-1 ml-1"
            >
              ค้นหาผู้ใช้
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg
                  className="h-4 w-4 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <input
                id="search"
                className="block w-full pl-10 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent transition-all"
                placeholder="ค้นหา username/email"
                value={q}
                onChange={(e) => {
                  setPage(1);
                  setQ(e.target.value);
                }}
              />
            </div>
          </div>

          <div className="w-full sm:w-auto">
            <label
              htmlFor="role-filter"
              className="block text-xs font-medium text-gray-500 mb-1 ml-1"
            >
              บทบาท
            </label>
            <select
              id="role-filter"
              className="block w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent transition-all appearance-none bg-white"
              value={role}
              onChange={(e) => {
                setPage(1);
                setRole(e.target.value);
              }}
              style={{
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: `right 0.5rem center`,
                backgroundRepeat: `no-repeat`,
                backgroundSize: `1.5em 1.5em`,
                paddingRight: `2.5rem`,
              }}
            >
              <option value="">ทุก Role</option>
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-auto">
            <label
              htmlFor="dept-filter"
              className="block text-xs font-medium text-gray-500 mb-1 ml-1"
            >
              แผนก
            </label>
            <select
              id="dept-filter"
              className="block w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent transition-all appearance-none bg-white"
              value={department}
              onChange={(e) => {
                setPage(1);
                setDepartment(e.target.value);
              }}
              style={{
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: `right 0.5rem center`,
                backgroundRepeat: `no-repeat`,
                backgroundSize: `1.5em 1.5em`,
                paddingRight: `2.5rem`,
              }}
            >
              <option value="">ทุกแผนก</option>
              {DEPARTMENTS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-gray-200 shadow">
          <table className="min-w-full table-auto">
            <thead className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Username
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Role
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center">
                    <div className="flex justify-center items-center">
                      <svg
                        className="animate-spin h-8 w-8 text-blue-600"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    className="px-6 py-10 text-center text-gray-500"
                    colSpan={4}
                  >
                    <div className="flex flex-col items-center justify-center">
                      <svg
                        className="h-12 w-12 text-gray-400 mb-3"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                      <p className="text-gray-500 font-medium">ไม่พบผู้ใช้</p>
                      <p className="text-gray-400 text-xs mt-1">
                        ลองเปลี่ยนเงื่อนไขในการค้นหา
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u._id}
                    className="transition-colors hover:bg-blue-50"
                  >
                    <td className="px-6 py-3 whitespace-nowrap text-sm font-medium text-gray-800">
                      {u.username}
                    </td>
                    <td className="px-6 py-3 whitespace-nowrap text-sm text-gray-600">
                      {u.email}
                    </td>
                    <td className="px-6 py-3 whitespace-nowrap">
                      {u.canEditDepartment ? (
                        <div className="relative group">
                          <select
                            value={u.department ?? ""}
                            onChange={(e) =>
                              handleChangeDepartment(u._id, e.target.value)
                            }
                            className="bg-white appearance-none border border-gray-300 rounded-lg px-3 py-1.5 pr-8 text-sm transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none group-hover:border-blue-400"
                            style={{
                              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                              backgroundPosition: `right 0.25rem center`,
                              backgroundRepeat: `no-repeat`,
                              backgroundSize: `1.25em 1.25em`,
                              paddingRight: `2rem`,
                            }}
                          >
                            <option value="">—</option>
                            {DEPARTMENTS.map((d) => (
                              <option key={d.value} value={d.value}>
                                {d.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-3 whitespace-nowrap">
                      <div className="relative">
                        <select
                          value={u.role}
                          onChange={(e) => handleChangeRole(u._id, e.target.value)}
                          className={`appearance-none border rounded-lg px-3 py-1.5 pr-8 text-sm transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${getRoleColor(
                            u.role
                          )}`}
                          style={{
                            backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                            backgroundPosition: `right 0.25rem center`,
                            backgroundRepeat: `no-repeat`,
                            backgroundSize: `1.25em 1.25em`,
                            paddingRight: `2rem`,
                          }}
                        >
                          {ROLES.map((r) => (
                            <option key={r.value} value={r.value}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-8 bg-white rounded-xl p-2 shadow-sm">
          <button
            className="px-5 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 transition-colors flex items-center gap-1 hover:border-blue-300 hover:text-blue-600 disabled:hover:border-gray-300 disabled:hover:text-gray-400"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              />
            </svg>
            <span>ก่อนหน้า</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 px-3 py-1 rounded-md bg-blue-50">
              {total} รายการ
            </span>
            <span className="text-sm text-gray-600">
              หน้า{" "}
              <span className="font-medium text-blue-700">{page}</span> /{" "}
              {totalPages}
            </span>
          </div>
          <button
            className="px-5 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 transition-colors flex items-center gap-1 hover:border-blue-300 hover:text-blue-600 disabled:hover:border-gray-300 disabled:hover:text-gray-400"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
          >
            <span>ถัดไป</span>
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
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
