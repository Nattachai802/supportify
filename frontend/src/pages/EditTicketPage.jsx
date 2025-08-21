import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';

function EditTicketPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [formData, setFormData] = useState({
    title: '', 
    description: '', 
    category: '', 
    priority: '', 
    status: ''
  });

  useEffect(() => {
    const fetchTicket = async () => {
      const res = await axios.get(`/api/tickets/${id}`);
      setTicket(res.data);
      setFormData(res.data);
    };
    fetchTicket();
  }, [id]);

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    await axios.put(`/api/tickets/${id}`, formData);
    navigate('/tickets');
  };

  if (!ticket) return <p>กำลังโหลด...</p>;

  return (
    <div>
      <h2>แก้ไข Ticket</h2>
      <form onSubmit={handleSubmit}>
        <input name="title" value={formData.title} onChange={handleChange} />
        <textarea name="description" value={formData.description} onChange={handleChange} />
        <input name="category" value={formData.category} onChange={handleChange} />
        <select name="priority" value={formData.priority} onChange={handleChange}>
          <option value="low">ต่ำ</option>
          <option value="medium">กลาง</option>
          <option value="high">สูง</option>
        </select>
        <select name="status" value={formData.status} onChange={handleChange}>
          <option value="open">เปิด</option>
          <option value="in_progress">กำลังดำเนินการ</option>
          <option value="closed">ปิด</option>
        </select>
        <button type="submit">บันทึก</button>
      </form>
    </div>
  );
}

export default EditTicketPage;
