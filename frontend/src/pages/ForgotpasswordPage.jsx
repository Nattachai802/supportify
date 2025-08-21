import { useState } from "react";
import axios from "axios";

function ForgotPasswordPage() {
    const [email , setEmail] = useState('');
    const [msg , setMsg] = useState('');

    const handleChange = e => {
        e.preventDefault();
        try {
            const res = axios.post('http://localhost:5000/auth/forgot-password', { email });
            setMsg('Password reset link sent to your email!');

        } catch (err) {
            setMsg(err.response?.data?.message || 'Something went wrong!');
        }
    }

    return (
        <div>
            <h2>Forgot Password</h2>
            <form onSubmit={handleChange}>
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />
                <button type="submit">Send Reset Link</button>
            </form>
            {msg && <p>{msg}</p>}
        </div>
    );
}

export default ForgotPasswordPage;