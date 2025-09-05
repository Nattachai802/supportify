# Supportify

<div align="center">
  
![Supportify Logo](frontend/public/Supportify.png)

**Modern Customer Support Ticketing System**

</div>

Supportify is a comprehensive customer support ticketing system built with Node.js (Express) on the backend and React (Vite) on the frontend. It offers a complete solution for managing customer support requests, from ticket creation to resolution, with robust user management and analytics.

## ✨ Key Features

### User Management
- **Authentication**: Secure signup, login, and JWT-based authentication
- **Password Management**: Self-service password reset via email
- **Profile Management**: View and edit profile information
- **Role-Based Access**: Three user levels (Customer, Agent, Admin)

### Ticket Management
- **Create & Manage**: Create, view, edit, and delete support tickets
- **Role-Based Views**:
  - Customers: View their own tickets
  - Agents: View assigned tickets
  - Admins: View all tickets across the system
- **Status Tracking**: Track tickets as 'open', 'in progress', or 'closed'
- **Assignment System**: Assign tickets to specific agents and departments
- **Advanced Search**: Filter tickets by keyword, category, status, priority, etc.

### Communication
- **Comments**: Add and view comments on tickets
- **Attachments**: Upload multiple files to support ticket resolution
- **Notifications**: Receive alerts when ticket status changes or new comments are added

### Analytics & Dashboard
- **Ticket Metrics**: View key metrics on ticket volumes, resolution times, etc.
- **Data Visualization**: Charts and graphs for ticket status distribution
- **Department Analytics**: Track performance across different departments
- **Priority Analysis**: Visualize ticket priority distribution

### Administrative Tools
- **User Management**: Create, edit, and manage user accounts
- **Permission Control**: Fine-grained control over system access
- **Audit Logging**: Track system changes and user activities

## 🚀 Getting Started

### Prerequisites
- Node.js (v14+)
- MongoDB (v4.4+)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Nattachai802/supportify.git
   cd supportify
   ```

2. **Install dependencies**
   ```bash
   # Backend dependencies
   cd backend
   npm install

   # Frontend dependencies
   cd ../frontend
   npm install
   ```

3. **Configure environment**
   ```bash
   # In the backend directory
   cp .env.example .env
   # Edit .env with your settings
   ```

4. **Start the application**
   ```bash
   # Start backend (from backend directory)
   npm start
   
   # Start frontend (from frontend directory)
   npm run dev
   ```

5. **Access the application**
   Open your browser and navigate to `http://localhost:5173`

### Docker Setup
```bash
# Start all services
docker-compose up -d
```

## 📁 Project Structure

```
supportify/
├── backend/                # Node.js Express backend
│   ├── app.js              # Express app setup
│   ├── server.js           # Server entry point
│   ├── controller/         # Route controllers
│   ├── middleware/         # Authentication & authorization
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── uploads/            # File storage
│   └── utils/              # Utility functions
├── frontend/               # React Vite frontend
│   ├── src/
│   │   ├── api/            # API integration
│   │   ├── assets/         # Static assets
│   │   ├── components/     # Reusable UI components
│   │   ├── lib/            # Helper libraries
│   │   └── pages/          # Main application views
│   └── public/             # Public static files
└── docker-compose.yml      # Docker configuration
```

## 🔐 API Reference

### Authentication
- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset user password

### User Management
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update current user profile
- `PUT /api/users/me/password` - Change password

### Ticket Operations
- `GET /api/tickets` - Get user's tickets
- `GET /api/tickets/all` - Get all tickets (Admin)
- `GET /api/tickets/:id` - Get ticket details
- `POST /api/tickets` - Create new ticket
- `PUT /api/tickets/:id` - Update ticket
- `DELETE /api/tickets/:id` - Delete ticket
- `PATCH /api/tickets/:id/status` - Update ticket status
- `PATCH /api/tickets/:id/assign` - Assign ticket to agent

### Comments & Attachments
- `POST /api/tickets/:id/comments` - Add comment to ticket
- `POST /api/tickets/:id/comments/attachments` - Add attachments to comment

### Dashboard & Analytics
- `GET /api/dashboard/summary` - Get dashboard metrics and statistics

## 📊 Dashboard Features

The system includes a comprehensive dashboard that provides:

- Real-time status overview of all tickets
- Ticket distribution by priority levels
- Departmental performance metrics
- Daily ticket creation vs. resolution charts
- User activity tracking

## 🔒 Security Features

- JWT authentication and authorization
- Password hashing with bcrypt
- Protected routes for sensitive operations
- Input validation and sanitization
- Session management and token invalidation

## 🛠️ Technologies Used

- **Backend**: Node.js, Express, MongoDB, Mongoose
- **Frontend**: React, Vite, Tailwind CSS, Chart.js
- **Authentication**: JWT (JSON Web Tokens)
- **Deployment**: Docker, Docker Compose

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Developer

- Created by [Nattachai802](https://github.com/Nattachai802)

---

# Enjoy using Supportify!
