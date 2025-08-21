import { useState } from "react";
import axios from '../api/axios';

function CreateticketPage() {
    const [TicketData , setTicketData] = useState({
            title: "",
            description: "",
            category: "",
            priority: "",
    })

    const handleChange = (e) => {
        const { name, value } = e.target;
        setTicketData((prevData) => ({
            ...prevData,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/tickets', TicketData); // ไม่ต้องแนบ token
            console.log("Ticket created:", TicketData);
        } catch (error) {
            console.error("Error creating ticket:", error);
        }
    };

    return (
        <div>
            <h2>Create Ticket</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    name="title"
                    placeholder="Title"
                    value={TicketData.title}
                    onChange={handleChange}
                />
                <textarea
                    name="description"
                    placeholder="Description"
                    value={TicketData.description}
                    onChange={handleChange}
                />
                <select
                    name="category"
                    value={TicketData.category}
                    onChange={handleChange}
                >
                    <option value="">Select Category</option>
                    <option value="bug">Bug</option>
                    <option value="feature">Feature</option>
                </select>
                <select
                    name="priority"
                    value={TicketData.priority}
                    onChange={handleChange}
                >
                    <option value="">Select Priority</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select>
                <button type="submit">Create Ticket</button>
            </form>
        </div>
    );
}

export default CreateticketPage;
