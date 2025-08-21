import { useState } from "react";
import axios from "axios";


function SignupPage() {
    const [UserData , setUserData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [msg , setMsg] = useState('');

    // Function to handle form submission
    const handleChange = e => {
        setUserData({
            ...UserData,
            [e.target.name]: e.target.value // Update the state with the new value
        });
    };

    const handleSubmit = async e => {
        e.preventDefault();
        if (UserData.password !== UserData.confirmPassword) {
            setMsg('รหัสผ่านไม่ตรงกัน');
            return;
        }
        
        try {
            const res = await axios.post('http://localhost:5000/auth/signup', UserData);
            setMsg('Register Success!'); // Set the message from the response
        } catch (err) {
            setMsg(err.response?.data?.message || 'something went wrong!');
        }
    };

    return (
    <div>
      <h2>สมัครสมาชิก</h2>
      <form onSubmit={handleSubmit}>
        <input name="username" placeholder="Username" onChange={handleChange} />
        <input name="email" placeholder="Email" onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} />
        <input name="confirmPassword" type="password" placeholder="Confirm Password" onChange={handleChange} />
        <button type="submit">สมัครสมาชิก</button>
      </form>
      <p>{msg}</p>
    </div>
    );

}

export default SignupPage;
