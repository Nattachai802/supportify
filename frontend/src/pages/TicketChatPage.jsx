// src/pages/TicketChatPage.jsx
import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import axios from "../api/axios";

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

  const [pendingFiles , setPendingFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const fetchTicket = async () => {
    try {
      const res = await axios.get(`/api/tickets/${id}`); // ลูกค้าใช้เส้นนี้
      setTicket(res.data);
    } finally {
      setLoading(false);
      // scroll to bottom หลังโหลด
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
      const res = await axios.post(`/api/tickets/${id}/comments`, { comment });
      setTicket(res.data.ticket);
      setComment("");
      setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 0);
    } catch (err) {
      alert("ส่งข้อความไม่สำเร็จ");
    }
  };

  if (loading) return <div className="p-6">กำลังโหลด…</div>;
  if (!ticket) return <div className="p-6">ไม่พบ Ticket</div>;

  const handleSelectFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const form = new FormData();
    files.forEach(f => form.append('attachments', f));

    try {
      const res = await axios.post(`/api/tickets/${id}/comments/attachments`, form, {
        headers : {'Content-Type' : 'multipart/form-data'}
      });
      // normalize ก่อนใส่ state
      const incoming = (res.data?.files || [])
        .map(normalizeAttachment)
        .filter(Boolean);
      setPendingFiles(prev => [...prev, ...incoming]);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.comment || 'อัปโหลดไฟล์ไม่สำเร็จ');
    } finally {
      setUploading(false);
      e.target.value = ""; // เคลียร์ input
    }
  };

  const handleSendComment = async () => {
    if (!comment.trim() && pendingFiles.length === 0) return;

    try {
      const res = await axios.post(`/api/tickets/${id}/comments`, {
        comment : comment,
        attachments : pendingFiles, 
      });
      const updatedTicket = res.data.ticket;
      // อัปเดต ticket และเคลียร์ไฟล์ที่ pending
      setTicket(updatedTicket);
      setPendingFiles([]);
      setComment("");
      setTimeout(() => listRef.current?.scrollTo(0, listRef.current.scrollHeight), 0);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.comment || 'ส่งข้อความไม่สำเร็จ');
    }
  }

  const renderPending = () => (
    pendingFiles.length > 0 && (
      <div className="my-2 p-2 border rounded bg-gray-50">
        <div className="font-semibold mb-1">ไฟล์ที่จะส่ง:</div>
        <div className="flex flex-wrap gap-2">
          {pendingFiles.map((f, i) => (
            isImageAtt(f) ? (
              <a key={i} href={f.url} target="_blank" rel="noreferrer">
                <img src={f.url} alt={f.name} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 6 }} />
              </a>
            ) : (
              <a key={i} href={f.url} target="_blank" rel="noreferrer" className="px-2 py-1 border rounded">
                {f.name} ({Math.round((f.size||0)/1024)} KB)
              </a>
            )
          ))}
        </div>
      </div>
    )
  );

  // renderComment ใช้ isImageAtt
  const renderComment = (c) => (
    <div key={c._id || c.createdAt} className="mb-3">
      <div className="text-sm text-gray-600">{c.userId?.username} • {new Date(c.createdAt).toLocaleString()}</div>
      {c.comment && <div className="py-1">{c.comment}</div>}
      {Array.isArray(c.attachments) && c.attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-1">
          {c.attachments.map((f, idx) => (
            isImageAtt(f) ? (
              <a key={idx} href={f.url} target="_blank" rel="noreferrer">
                <img src={f.url} alt={f.name} style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 6 }} />
              </a>
            ) : (
              <a key={idx} href={f.url} target="_blank" rel="noreferrer" className="px-2 py-1 border rounded">
                ⬇ {f.name} ({Math.round((f.size||0)/1024)} KB)
              </a>
            )
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-xl font-semibold mb-2">Ticket: {ticket.title}</h1>
      {ticket.status === 'closed' && ticket.closingReason && (
        <div className="mb-3 rounded-md bg-red-50 border border-red-200 p-2 text-sm text-red-700"> ปิดทิกเก็ต • เหตุผล: {ticket.closingReason} </div>
      )}
      <p className="text-gray-600 mb-4">{ticket.description}</p>

      {/* Thread */}
      <div
        ref={listRef}
        className="border rounded-lg p-4 h-[60vh] overflow-y-auto bg-white"
      >
        {ticket.comments?.length
          ? ticket.comments
              .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
              .map(renderComment)
          : <div className="text-gray-500 italic">ยังไม่มีข้อความ</div>
        }
      </div>

      {renderPending()}

      {/* Composer */}
      <form
        onSubmit={e => { e.preventDefault(); handleSendComment(); }}
        className="mt-4 flex gap-2"
      >
        <input
          type="file"
          multiple
          onChange={handleSelectFiles}
          accept="image/*,application/pdf,text/plain"
          disabled={uploading}
        />
        <textarea
          className="flex-1 border rounded-lg p-3 min-h-[60px]"
          placeholder="พิมพ์ข้อความ… (Shift+Enter ขึ้นบรรทัดใหม่)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-blue-600 text-white"
          disabled={uploading}
        >
          ส่ง
        </button>
      </form>
      {uploading && <div className="text-sm text-gray-500 mt-1">กำลังอัปโหลดไฟล์…</div>}
      {/* ปุ่มส่งคอมเมนต์พร้อมไฟล์ (ถ้าใช้ handleSendComment แทน handleSubmit) */}
      {/* <button onClick={handleSendComment}>ส่งพร้อมไฟล์</button> */}
    </div>
  );
}
