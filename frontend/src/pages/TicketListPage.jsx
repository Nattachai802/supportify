import { useEffect, useState } from 'react';
import axios from '../api/axios'; 
import { useNavigate } from 'react-router-dom';
import { Edit3, Trash2, MessageCircle, Clock, User, Calendar } from 'lucide-react';
import FloatingNavFab from "../components/FloatingNavFab"; 
import Particles from '../components/Particles';


function TicketListPage() {
  const [tickets, setTickets] = useState([]);
  const [comments, setComments] = useState({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const navigate = useNavigate();

  // ย้ายออกมา
  const fetchTickets = async () => {
    const res = await axios.get(`http://localhost:5000/api/tickets?page=${page}&limit=10`);
    setTickets(res.data.data);
    setTotalPages(res.data.totalPages);
  };

  useEffect(() => {
    fetchTickets();
  }, [page]);

  const handleDelete = async (id) => {
    if (!window.confirm('คุณแน่ใจว่าต้องการลบ Ticket นี้?')) return;
    await axios.delete(`้http://localhost:5000/api/tickets/${id}`);
    fetchTickets();
  };

  const handleCommentChange = (ticketId, value) => {
    setComments({ ...comments, [ticketId]: value });
  };
  const handleCommentSubmit = async (e, ticketId) => {
    e.preventDefault();
    const comment = comments[ticketId];
    if (!comment) return;

    await axios.post(`http://localhost:5000/api/tickets/${ticketId}/comments`, { comment });
    setComments({ ...comments, [ticketId]: '' });
    fetchTickets(); // โหลดใหม่ (ถ้าอยากโชว์ comment ทันที)
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case "open":
        return {
          bg: "bg-[#10B981]",
          text: "text-white",
          label: "เปิด",
          dotColor: "bg-green-400"
        };
      case "in_progress":
        return {
          bg: "bg-[#1E40AF]",
          text: "text-white", 
          label: "กำลังดำเนินการ",
          dotColor: "bg-blue-400"
        };
      default:
        return {
          bg: "bg-[#374151]",
          text: "text-white",
          label: "ปิด",
          dotColor: "bg-gray-400"
        };
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen  px-6 py-8">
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
        <h2 className="text-3xl font-bold text-[#1E40AF] mb-8 flex items-center gap-3">
          <div className="w-8 h-8 bg-[#1E40AF] rounded-lg flex items-center justify-center">
            <span className="text-white text-lg">🎫</span>
          </div>
          รายการ Ticket
        </h2>

        {(!tickets || tickets.length === 0) && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📋</span>
            </div>
            <p className="text-[#374151] text-lg">ไม่พบ Ticket</p>
            <p className="text-gray-500 text-sm mt-1">เริ่มต้นสร้าง Ticket แรกของคุณ</p>
          </div>
        )}

        {/* Grid Layout - Responsive */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {(Array.isArray(tickets) ? tickets : []).map((ticket) => {
            const statusConfig = getStatusConfig(ticket.status);
            
            return (
              <div
                key={ticket._id}
                className="group relative bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100"
              >
                {/* Ticket Header */}
                <div className={`${statusConfig.bg} px-6 py-4 relative`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-2 h-2 rounded-full ${statusConfig.dotColor} animate-pulse`}></div>
                        <span className={`text-xs font-medium ${statusConfig.text} opacity-90`}>
                          {statusConfig.label}
                        </span>
                      </div>
                      <h3 className={`font-bold text-lg ${statusConfig.text} leading-tight`}>
                        {ticket.title}
                      </h3>
                    </div>
                    <div className="text-right">
                      <div className={`text-xs ${statusConfig.text} opacity-75`}>
                        ID: {ticket._id?.slice(-6)}
                      </div>
                    </div>
                  </div>
                  
                  {/* Decorative Pattern */}
                  <div className="absolute top-0 right-0 w-20 h-20 opacity-10">
                    <div className="absolute top-2 right-2 w-3 h-3 border-2 border-white rounded-full"></div>
                    <div className="absolute top-6 right-6 w-2 h-2 border border-white rounded-full"></div>
                    <div className="absolute top-3 right-8 w-1 h-1 bg-white rounded-full"></div>
                  </div>
                </div>

                {/* Ticket Body */}
                <div className="p-6">
                  {/* Meta Info */}
                  <div className="flex items-center gap-4 text-sm text-[#374151] mb-4">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>{ticket.createdAt ? formatDate(ticket.createdAt) : 'ไม่ระบุ'}</span>
                    </div>
                    {ticket.assignedTo && (
                      <div className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        <span>{ticket.assignedTo}</span>
                      </div>
                    )}
                  </div>

                  {/* Description Preview */}
                  {ticket.description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {ticket.description}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 mb-4">
                    <button
                      onClick={() => navigate(`/edit-ticket/${ticket._id}`)}
                      className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border border-yellow-200 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                      แก้ไข
                    </button>
                    <button
                      onClick={() => handleDelete(ticket._id)}
                      className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      ลบ
                    </button>
                    <button
                      onClick={() => navigate(`/tickets/${ticket._id}/chat`)}
                      className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm bg-[#1E40AF] text-white hover:bg-blue-700 transition-colors flex-1 justify-center"
                    >
                      <MessageCircle className="w-4 h-4" />
                      แชท
                    </button>
                  </div>

                  {/* Comment Form */}
                  <form
                    onSubmit={(e) => handleCommentSubmit(e, ticket._id)}
                    className="border-t border-gray-100 pt-4"
                  >
                    <label className="block text-sm font-medium text-[#374151] mb-2">
                      💬 แสดงความคิดเห็น
                    </label>
                    <textarea
                      value={comments[ticket._id] || ""}
                      onChange={(e) => handleCommentChange(ticket._id, e.target.value)}
                      rows={2}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm
                                focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent
                                placeholder:text-gray-400 resize-none"
                      placeholder="พิมพ์ความคิดเห็นของคุณ..."
                    />
                    <div className="flex justify-end mt-3">
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg text-sm bg-[#10B981] text-white hover:bg-green-600 
                                  transition-colors font-medium flex items-center gap-1"
                      >
                        ส่งความคิดเห็น
                      </button>
                    </div>
                  </form>
                </div>

                {/* Ticket Perforation */}
                <div className="absolute left-0 top-20 w-full h-4 flex justify-center">
                  <div className="flex gap-2">
                    {[...Array(12)].map((_, i) => (
                      <div key={i} className="w-1 h-1 bg-gray-200 rounded-full"></div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination Controls - Enhanced Version */}
        <div className="flex flex-col items-center gap-4 mt-10 mb-6">
          {/* Page Information */}
          <div className="text-sm text-[#6B7280]">
            แสดง <span className="font-medium text-[#1E40AF]">{tickets.length}</span> รายการ
            จากทั้งหมด <span className="font-medium text-[#1E40AF]">{totalPages * 10}</span> รายการ
          </div>
          
          {/* Pagination Buttons */}
          <div className="inline-flex items-center justify-center gap-1 rounded-lg border border-gray-200 bg-white shadow-sm p-1">
            {/* First Page Button */}
            <button 
              onClick={() => setPage(1)} 
              disabled={page === 1}
              className={`w-9 h-9 flex items-center justify-center rounded-md text-sm ${
                page === 1 
                  ? 'text-gray-400 cursor-not-allowed' 
                  : 'text-gray-700 hover:bg-blue-50 hover:text-[#1E40AF]'
              }`}
              aria-label="First page"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="11 17 6 12 11 7"></polyline><polyline points="18 17 13 12 18 7"></polyline></svg>
            </button>
            
            {/* Previous Button */}
            <button 
              onClick={() => setPage(page - 1)} 
              disabled={page === 1}
              className={`w-9 h-9 flex items-center justify-center rounded-md text-sm ${
                page === 1 
                  ? 'text-gray-400 cursor-not-allowed' 
                  : 'text-gray-700 hover:bg-blue-50 hover:text-[#1E40AF]'
              }`}
              aria-label="Previous page"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            
            {/* Page Numbers */}
            {[...Array(Math.min(5, totalPages))].map((_, i) => {
              // Calculate which page numbers to show
              let pageNum;
              if (totalPages <= 5) {
                // If 5 or fewer pages, show all
                pageNum = i + 1;
              } else if (page <= 3) {
                // If near start, show 1,2,3,4,5
                pageNum = i + 1;
              } else if (page >= totalPages - 2) {
                // If near end, show last 5 pages
                pageNum = totalPages - 4 + i;
              } else {
                // Otherwise show current and 2 on each side
                pageNum = page - 2 + i;
              }
              
              return (
                <button
                  key={i}
                  onClick={() => setPage(pageNum)}
                  className={`w-9 h-9 flex items-center justify-center rounded-md text-sm font-medium ${
                    page === pageNum 
                      ? 'bg-[#1E40AF] text-white shadow-sm' 
                      : 'text-gray-700 hover:bg-blue-50 hover:text-[#1E40AF]'
                  }`}
                  aria-label={`Page ${pageNum}`}
                  aria-current={page === pageNum ? 'page' : undefined}
                >
                  {pageNum}
                </button>
              );
            })}
            
            {/* Next Button */}
            <button 
              onClick={() => setPage(page + 1)} 
              disabled={page === totalPages}
              className={`w-9 h-9 flex items-center justify-center rounded-md text-sm ${
                page === totalPages 
                  ? 'text-gray-400 cursor-not-allowed' 
                  : 'text-gray-700 hover:bg-blue-50 hover:text-[#1E40AF]'
              }`}
              aria-label="Next page"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
            
            {/* Last Page Button */}
            <button 
              onClick={() => setPage(totalPages)} 
              disabled={page === totalPages}
              className={`w-9 h-9 flex items-center justify-center rounded-md text-sm ${
                page === totalPages 
                  ? 'text-gray-400 cursor-not-allowed' 
                  : 'text-gray-700 hover:bg-blue-50 hover:text-[#1E40AF]'
              }`}
              aria-label="Last page"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="13 17 18 12 13 7"></polyline><polyline points="6 17 11 12 6 7"></polyline></svg>
            </button>
          </div>
          
          {/* Page Selector Dropdown (optional) */}
          {totalPages > 5 && (
            <div className="flex items-center gap-2 text-sm text-[#374151] mt-2">
              <span>ไปที่หน้า:</span>
              <select
                value={page}
                onChange={(e) => setPage(Number(e.target.value))}
                className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF] focus:border-transparent"
              >
                {[...Array(totalPages)].map((_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Floating FAB */}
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

export default TicketListPage;
