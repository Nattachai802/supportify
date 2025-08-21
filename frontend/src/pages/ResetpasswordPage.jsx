// src/pages/ResetPasswordPage.jsx
import { useParams } from 'react-router-dom';
import { useState } from 'react';
import axios from 'axios';

function ResetPasswordPage() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async e => {
    e.preventDefault();

    if (password !== confirm) {
      setMessage('รหัสผ่านไม่ตรงกัน');
      return;
    }

    try {
      const res = await axios.post(`http://localhost:5000/auth/reset-password/${token}`, { password });
      setMessage('Reset password successful! You can now log in with your new password.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Invalid or expired token');
    }
  };

  return (
    <div>
      <h2>ตั้งรหัสผ่านใหม่</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="New Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          required
        />
        <button type="submit">Reset Password</button>
      </form>
      <p>{message}</p>
    </div>
  );
}

export default ResetPasswordPage;
