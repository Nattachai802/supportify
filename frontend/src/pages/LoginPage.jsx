import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

function LoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate(); 

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/auth/login', formData);

      // ✅ เก็บ token และ redirect ไปหน้า create-ticket
  
      localStorage.setItem('token', res.data.token);
      setMessage('เข้าสู่ระบบสำเร็จ');

      // ✅ ไปหน้า /create-ticket
      console.log(res.data);
      if (res.data.role === 'admin') {
        navigate('/admin/all-tickets');
        return;
      }
      navigate('/create-ticket');
    } catch (err) {
      setMessage('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }
  };

  return (
    <div>
      <h2>เข้าสู่ระบบ</h2>
      <form onSubmit={handleSubmit}>
        <input name="email" placeholder="Email" onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} />
        <button type="submit">เข้าสู่ระบบ</button>
      </form>
      <p>{message}</p>
    </div>
  );
}

export default LoginPage;
