import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotpasswordPage';
import ResetPasswordPage from './pages/ResetpasswordPage';
import ProtectedRoute from './components/ProtectedRoute';
import CreateticketPage from './pages/CreateticketPage';
import TicketListPage from './pages/TicketListPage';
import EditTicketPage from './pages/EditTicketPage';
import AllTickets from './pages/Admin/Alltickets';
import TicketChatPage from './pages/TicketChatPage';
import AdminUsersPage from './pages/Admin/UsersPage';
import MyQueue from './pages/MyQueue';
import UserProfile from './pages/Profile/UserProfile';
import EditProfile from './pages/Profile/EditProfile';
import ChangePassword from './pages/Profile/ChangePassword';
import AuditLogPage from './pages/Admin/AuditLogPage';
import Dashboard from './pages/Dashboard';

import './App.css'

function App() {
  return (
      <Router>
        <Routes>
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path='/create-ticket' element={
            <ProtectedRoute>
              <CreateticketPage />
            </ProtectedRoute>
          }/>
          <Route path='/Dashboard' element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }/>
          <Route path='/admin/audit' element={
            <ProtectedRoute role="admin">
              <AuditLogPage />
            </ProtectedRoute>
          }/>
          <Route path='/profile' element={
            <ProtectedRoute>
              <UserProfile />
            </ProtectedRoute>
          }/>
          <Route path='/edit-profile' element={
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          }/>
          <Route path='/change-password' element={
            <ProtectedRoute>
              <ChangePassword />
            </ProtectedRoute>
          }/>
          <Route path="/tickets" element={
            <ProtectedRoute>
              <TicketListPage />
            </ProtectedRoute>
          }/>
          <Route path="/edit-ticket/:id" element={
            <ProtectedRoute>
              <EditTicketPage/>
            </ProtectedRoute>
          }/>
          <Route path='/admin/all-tickets' element={
            <ProtectedRoute>
              <AllTickets />
            </ProtectedRoute>
          }/>
          <Route path="/tickets/:id/chat" element={
            <ProtectedRoute>
              <TicketChatPage />
            </ProtectedRoute>
          }/>
          <Route path="/admin/users" element={
            <ProtectedRoute role="admin">
              <AdminUsersPage />
            </ProtectedRoute>
          } />
          <Route path="/my-queue" element={
            <ProtectedRoute>
              <MyQueue />
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
  );
}

export default App;