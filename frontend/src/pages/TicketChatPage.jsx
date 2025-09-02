// src/pages/TicketChatPage.jsx
import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "../api/axios";
import { Upload, Send, Paperclip, X, FileText, Image } from "lucide-react";
import FloatingNavFab from "../components/FloatingNavFab"; 
import Particles from '../components/Particles';

// ---------- Helper functions (วางบนสุดของไฟล์) ----------
const guessMimeFromNameOrUrl = (s = "") => {
  const lower = String(s).toLowerCase();
  const ext = lower.split(".").pop() || "";
  const map = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    pdf: "application/pdf",
    txt: "text/plain",
  };
  return map[ext] || "application/octet-stream";
};

const normalizeAttachment = (a) => {
  if (!a) return null;
  const name = a.name || "file";
  const url = a.url || "";
  const mimeType = a.mimeType || guessMimeFromNameOrUrl(a.name || a.url);
  const size = typeof a.size === "number" ? a.size : 0;
  return url ? { name, url, mimeType, size } : null;
};

const isImageAtt = (att) =>
  ((att?.mimeType) || guessMimeFromNameOrUrl(att?.name || att?.url)).startsWith("image/");
// ---------------------------------------------------------

export default function TicketChatPage() {
  const { id } = useParams(); // ticketId จาก URL
  const [ticket, setTicket] = useState(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const listRef = useRef(null);
  const fileInputRef = useRef(null);

  const [pendingFiles , setPendingFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const fetchTicket = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/tickets/${id}`);
      setTicket(res.data);
    } finally {
      setLoading(false);
      setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 0);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const res = await axios.post(`http://localhost:5000/api/tickets/${id}/comments`, { comment });
      setTicket(res.data.ticket);
      setComment("");
      setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 0);
    } catch (err) {
      alert("ส่งข้อความไม่สำเร็จ", err.response?.data?.comment || 'Unknown error');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
  
  if (!ticket) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h2 className="text-xl font-semibold text-gray-700">ไม่พบ Ticket</h2>
        <p className="text-gray-500 mt-2">ไม่สามารถโหลดข้อมูล ticket ได้</p>
      </div>
    </div>
  );

  const handleSelectFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploading(true);
    const form = new FormData();
    files.forEach(f => form.append('attachments', f));

    try {
      const res = await axios.post(`http://localhost:5000/api/tickets/${id}/comments/attachments`, form, {
        headers : {'Content-Type' : 'multipart/form-data'}
      });
      const incoming = (res.data?.files || [])
        .map(normalizeAttachment)
        .filter(Boolean);
      setPendingFiles(prev => [...prev, ...incoming]);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.comment || 'อัปโหลดไฟล์ไม่สำเร็จ');
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSendComment = async () => {
    if (!comment.trim() && pendingFiles.length === 0) {
      alert('กรุณาเพิ่มข้อความหรือไฟล์แนบ');
      return;
    }

    try {
      const res = await axios.post(`http://localhost:5000/api/tickets/${id}/comments`, {
        comment: comment.trim() || 'Picture Attachment',
        attachments: pendingFiles,
      });

      const updatedTicket = res.data.ticket;
      setTicket(updatedTicket);
      setPendingFiles([]);
      setComment("");
      setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 0);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'ส่งข้อความไม่สำเร็จ');
    }
  }

  const removePendingFile = (index) => {
    setPendingFiles(prev => prev.filter((_, i) => i !== index));
  };

  const renderPending = () => (
    pendingFiles.length > 0 && (
      <div className="my-3 p-3 border rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-center gap-2 font-semibold mb-2 text-blue-700">
          <Paperclip className="h-4 w-4" />
          ไฟล์ที่จะส่ง:
        </div>
        <div className="flex flex-wrap gap-2">
          {pendingFiles.map((f, i) => (
            <div key={i} className="relative group">
              {isImageAtt(f) ? (
                <div className="relative">
                  <img 
                    src={f.url} 
                    alt={f.name} 
                    className="w-20 h-20 object-cover rounded-lg border-2 border-white shadow-md hover:shadow-lg transition-shadow"
                  />
                  <button
                    onClick={() => removePendingFile(i)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <div className="relative flex items-center gap-2 px-3 py-2 bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">{f.name}</span>
                  <span className="text-xs text-gray-400">({Math.round((f.size||0)/1024)} KB)</span>
                  <button
                    onClick={() => removePendingFile(i)}
                    className="ml-2 text-red-500 hover:text-red-700"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  );

  const renderComment = (c) => (
    <div key={c._id || c.createdAt} className="mb-4 group">
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-xs">
          {c.userId?.username?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <span className="font-medium">{c.userId?.username}</span>
        <span className="text-gray-400">•</span>
        <span>{new Date(c.createdAt).toLocaleString()}</span>
      </div>
      {c.comment && c.comment !== 'Picture Attachment' && (
        <div className="ml-10 py-2 px-3 bg-gray-50 rounded-lg border">{c.comment}</div>
      )}
      {Array.isArray(c.attachments) && c.attachments.length > 0 && (
        <div className="ml-10 flex flex-wrap gap-2 mt-2">
          {c.attachments.map((f, idx) => (
            isImageAtt(f) ? (
              <a key={idx} href={f.url} target="_blank" rel="noreferrer">
                <img
                  src={f.url}
                  alt={f.name}
                  className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-colors shadow-sm hover:shadow-md"
                />
              </a>
            ) : (
              <a
                key={idx}
                href={f.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 px-3 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <FileText className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{f.name}</span>
                <span className="text-xs text-gray-400">({Math.round((f.size || 0) / 1024)} KB)</span>
              </a>
            )
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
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
      <div className="bg-white rounded-xl shadow-sm border p-6">
        {/* Header */}
        <div className="border-b pb-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Ticket: {ticket.title}
          </h1>
          {ticket.status === 'closed' && ticket.closingReason && (
            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              <X className="h-4 w-4" />
              ปิดทิกเก็ต • เหตุผล: {ticket.closingReason}
            </div>
          )}
          <p className="text-gray-600 mt-3 leading-relaxed">{ticket.description}</p>
        </div>

        {/* Chat Thread */}
        <div
          ref={listRef}
          className="border rounded-xl p-4 h-[60vh] overflow-y-auto bg-gradient-to-b from-white to-gray-50 mb-4"
        >
          {ticket.comments?.length
            ? ticket.comments
                .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
                .map(renderComment)
            : <div className="flex items-center justify-center h-full">
                <div className="text-center text-gray-500">
                  <div className="text-4xl mb-2">💬</div>
                  <p className="italic">ยังไม่มีข้อความ</p>
                </div>
              </div>
          }
        </div>

        {renderPending()}

        {/* Message Composer */}
        <form
          onSubmit={e => { e.preventDefault(); handleSendComment(); }}
          className="bg-white border rounded-xl p-4 shadow-sm"
        >
          <div className="flex gap-3 items-end">
            {/* File Upload Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex-shrink-0 p-2 rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50 transition-colors disabled:opacity-50"
            >
              <Upload className="h-5 w-5 text-gray-500" />
            </button>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleSelectFiles}
              accept="image/*,application/pdf,text/plain"
              disabled={uploading}
              className="hidden"
            />

            {/* Message Input */}
            <textarea
              className="flex-1 border-2 border-gray-200 rounded-lg p-3 min-h-[60px] focus:border-blue-400 focus:outline-none resize-none transition-colors"
              placeholder="พิมพ์ข้อความ… (Shift+Enter ขึ้นบรรทัดใหม่)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendComment();
                }
              }}
            />

            {/* Send Button */}
            <button
              type="submit"
              className="flex-shrink-0 p-3 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={uploading || (!comment.trim() && pendingFiles.length === 0)}
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
          
          {uploading && (
            <div className="flex items-center gap-2 text-sm text-blue-600 mt-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              กำลังอัปโหลดไฟล์…
            </div>
          )}
        </form>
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
