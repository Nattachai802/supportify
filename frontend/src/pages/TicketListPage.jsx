import { useEffect, useState } from 'react';
import axios from '../api/axios'; // ✅ เปลี่ยนตรงนี้
import { useNavigate } from 'react-router-dom';

function TicketListPage() {
  const [tickets, setTickets] = useState([]);
  const [comments, setComments] = useState({});

  const navigate = useNavigate();

  const fetchTickets = async () => {
    const res = await axios.get('/api/tickets'); // ✅ ไม่ต้องใส่ headers
    setTickets(res.data);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('คุณแน่ใจว่าต้องการลบ Ticket นี้?')) return;
    await axios.delete(`/api/tickets/${id}`);
    fetchTickets();
  };

const handleCommentChange = (ticketId, value) => {
  setComments({ ...comments, [ticketId]: value });
};
const handleCommentSubmit = async (e, ticketId) => {
  e.preventDefault();
  const comment = comments[ticketId];
  if (!comment) return;

  await axios.post(`/api/tickets/${ticketId}/comments`, { comment });
  setComments({ ...comments, [ticketId]: '' });
  fetchTickets(); // โหลดใหม่ (ถ้าอยากโชว์ comment ทันที)
};

  useEffect(() => {
    fetchTickets();
  }, []);

  return (
    <div>
      <h2>รายการ Ticket</h2>
      {tickets.length === 0 && <p>ไม่พบ Ticket</p>}
      <ul>
        {tickets.map(ticket => (
          <li key={ticket._id}>
            <strong>{ticket.title}</strong> - {ticket.status}
            <button onClick={() => navigate(`/edit-ticket/${ticket._id}`)}>แก้ไข</button>
            <button onClick={() => handleDelete(ticket._id)}>ลบ</button>
            {/* ✅ ปุ่มเข้าแชท */}
            <button onClick={() => navigate(`/tickets/${ticket._id}/chat`)}>
              Open Chat
            </button>
            <form onSubmit={(e) => handleCommentSubmit(e, ticket._id)}>
              <textarea
                value={comments[ticket._id] || ''}
                onChange={(e) => handleCommentChange(ticket._id, e.target.value)}
              />
              <button type="submit">ส่งความคิดเห็น</button>
            </form>        
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TicketListPage;
