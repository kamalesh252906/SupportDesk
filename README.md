# Support Desk - Ticket Management System

A comprehensive MERN stack application for managing customer support tickets with role-based access control (Customer, Support, Manager).

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- MongoDB Atlas account (configured in `server/.env`)

### Installation

1. **Backend Setup**
   ```bash
   cd server
   npm install
   npm run dev
   ```

2. **Frontend Setup**
   ```bash
   cd client
   npm install
   npm run dev
   ```

## 📂 Project Structure

### Backend (server/)
- `config/db.js`: MongoDB connection using Mongoose.
- `models/`: Database schemas for `User` and `Ticket`.
- `controllers/`: Logic for authentication and ticket management.
- `routes/`: API endpoint definitions.
- `middleware/`: JWT verification and role-based access control.

### Frontend (client/)
- `context/AuthContext.jsx`: Manages user login state and localStorage.
- `services/api.js`: Centralized Axios instance with automatic token injection.
- `pages/`: Individual dashboard and ticket management views.
- `styles/global.css`: Custom design system with a premium White + Blue theme.

## 🔐 Authentication Flow
1. User submits login form.
2. Backend validates credentials and returns a **JWT Token**.
3. Frontend saves token and user info in **LocalStorage**.
4. Request Interceptor adds the token to all subsequent API calls.
5. `ProtectedRoute` ensures users can only access their specific role's dashboards.

## 📊 Data Flow
**React UI** → **API Service (Axios)** → **Express Route** → **Middleware (JWT Check)** → **Controller Logic** → **Mongoose/MongoDB** → **Response** → **UI Update**

## 🎨 Design Features
- **Glassmorphism**: Subtle shadows and borders for a modern feel.
- **Micro-animations**: Powered by `framer-motion` for smooth UI transitions.
- **Responsive Layout**: Sidebar + Navbar navigation that adapts to content.
- **Status Badges**: Visual indicators for ticket priorities and statuses.
