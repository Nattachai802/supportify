import { useEffect, useState } from "react";
import axios from "../../api/axios";
import Particles from '../../components/Particles';
import { FiSearch, FiRefreshCw, FiDownload, FiFilter } from 'react-icons/fi';
import FloatingNavFab from "../../components/FloatingNavFab";

function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [total, setTotal] = useState(0);
  const [action, setAction] = useState("");
  const [actorId, setActorId] = useState("");
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [ticketDetails, setTicketDetails] = useState({});

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (action) params.action = action;
      if (actorId) params.actorId = actorId;
      const res = await axios.get("http://localhost:5000/api/audit", { params });
      
      // Get unique ticket IDs from the logs
      const ticketIds = [...new Set(
        res.data.data
          .filter(log => log.target?.ticketId)
          .map(log => log.target.ticketId)
      )];
      
      // If there are ticket IDs, fetch their details
      const ticketDetailsMap = {};
      if (ticketIds.length > 0) {
        try {
          // For each ticket ID, fetch the ticket details
          const ticketPromises = ticketIds.map(id => 
            axios.get(`http://localhost:5000/api/tickets/${id}`)
              .then(response => {
                ticketDetailsMap[id] = response.data;
                return response.data;
              })
              .catch(error => {
                console.error(`Error fetching ticket ${id}:`, error);
                return null;
              })
          );
          
          await Promise.all(ticketPromises);
          setTicketDetails(ticketDetailsMap);
        } catch (error) {
          console.error("Error fetching ticket details:", error);
        }
      }
      
      setLogs(res.data.data);
      setTotal(res.data.total);
    } catch (err) {
      setLogs([]);
      console.error("Error fetching logs:", err);
    }
    setLoading(false);
  };

  const handleExport = () => {
    // สร้างข้อมูล CSV
    const headers = ["เวลา", "Action", "Actor", "Target", "รายละเอียด"];
    const csvData = logs.map(log => {
      // Format the ticket information with title if available
      let targetInfo = '';
      if (log.target?.ticketId) {
        const ticketId = log.target.ticketId;
        const ticket = ticketDetails[ticketId];
        if (ticket) {
          targetInfo += `Ticket: ${ticket.title} (${ticketId})`;
        } else {
          targetInfo += `Ticket: ${ticketId}`;
        }
      }
      
      if (log.target?.userId) {
        targetInfo += targetInfo ? ', ' : '';
        targetInfo += `User: ${log.target.userId}`;
      }
      
      return [
        new Date(log.at).toLocaleString("th-TH"),
        log.action,
        log.actor?.username || log.actor?.id || "-",
        targetInfo,
        log.reason || ''
      ];
    });
    
    // สร้าง CSV content
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');
    
    // Download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `audit-logs-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    fetchLogs();
    // eslint-disable-next-line
  }, [page, action, actorId]);

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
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
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-[#1E40AF]">Audit Log</h2>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
            >
              <FiDownload className="text-lg" />
              ดาวน์โหลด CSV
            </button>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
            >
              <FiFilter className="text-lg" />
              {showFilters ? 'ซ่อนตัวกรอง' : 'แสดงตัวกรอง'}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="bg-white p-4 rounded-lg shadow-md mb-6 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    className="border w-full pl-10 px-4 py-2 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="ค้นหาด้วย action"
                    value={action}
                    onChange={e => setAction(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Actor ID</label>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    className="border w-full pl-10 px-4 py-2 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="ค้นหาด้วย actorId"
                    value={actorId}
                    onChange={e => setActorId(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
                <th className="px-4 py-3 text-left">เวลา</th>
                <th className="px-4 py-3 text-left">Action</th>
                <th className="px-4 py-3 text-left">Actor</th>
                <th className="px-4 py-3 text-left">Target</th>
                <th className="px-4 py-3 text-left">รายละเอียด</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center">
                      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500 mb-2"></div>
                      <p>กำลังโหลดข้อมูล...</p>
                    </div>
                  </td>
                </tr>
              ) : !logs || logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12">
                    <div className="flex flex-col items-center justify-center text-gray-500">
                      <svg className="w-16 h-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-lg">ไม่พบข้อมูล</p>
                    </div>
                  </td>
                </tr>
              ) : (
                logs.map(log => (
                  <tr key={log._id} className="border-b hover:bg-blue-50 transition-colors">
                    <td className="px-4 py-3">{new Date(log.at).toLocaleString("th-TH")}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{log.actor?.username || log.actor?.id || "-"}</div>
                      {log.actor?.role && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                          {log.actor.role}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {log.target?.ticketId && (
                        <div className="mb-1">
                          <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs font-medium">
                            {ticketDetails[log.target.ticketId] 
                              ? `Ticket: ${ticketDetails[log.target.ticketId].title}`
                              : `Ticket: ${log.target.ticketId}`
                            }
                          </span>
                        </div>
                      )}
                      {log.target?.userId && (
                        <div>
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                            User: {log.target.userId}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {log.reason && (
                        <div className="mb-2 text-gray-700">{log.reason}</div>
                      )}
                      {log.from !== undefined && log.to !== undefined && (
                        <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 p-2 rounded">
                          <div className="p-1 bg-red-50 rounded">
                            <div className="font-medium text-red-700 mb-1">จาก:</div>
                            <div className="text-gray-700 break-all font-mono">
                              {JSON.stringify(log.from)}
                            </div>
                          </div>
                          <div className="p-1 bg-green-50 rounded">
                            <div className="font-medium text-green-700 mb-1">เป็น:</div>
                            <div className="text-gray-700 break-all font-mono">
                              {JSON.stringify(log.to)}
                            </div>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        <div className="flex justify-between items-center mt-6 bg-white p-3 rounded-lg shadow">
          <span className="text-gray-700">
            แสดง <span className="font-medium">{logs?.length || 0}</span> รายการ
            จากทั้งหมด <span className="font-medium">{total || 0}</span> รายการ
          </span>
          <div className="flex items-center">
            <span className="mr-4 text-gray-700">
              หน้า <span className="font-medium">{page}</span> / <span className="font-medium">{Math.ceil(total / limit) || 1}</span>
            </span>
            <div className="flex gap-2">
              <button
                className={`px-4 py-2 rounded-md flex items-center gap-1 ${page === 1 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                ก่อนหน้า
              </button>
              <button
                className={`px-4 py-2 rounded-md flex items-center gap-1 ${page * limit >= total 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                disabled={page * limit >= total}
                onClick={() => setPage(page + 1)}
              >
                ถัดไป
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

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

export default AuditLogPage;