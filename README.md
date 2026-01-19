# Task Manager with OTP Authentication

A full-stack task management application with OTP-based email verification, built with the MERN stack.

## Features

### Authentication & Security
- User registration with email OTP verification
- Secure login with JWT tokens
- Password reset via OTP
- Only verified users can login
- Password hashing with bcrypt
- OTP expiration (10 minutes)

### Task Management
- Create, Read, Update, Delete tasks
- Mark tasks as completed/pending
- Task filtering (All, Pending, Completed)
- Task statistics dashboard
- User-specific task management

## Tech Stack

### Backend
- Node.js + Express
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing
- Nodemailer for email delivery
- CORS enabled

### Frontend
- React with React Router
- Axios for API calls
- Context API for state management
- Responsive CSS design

## Project Structure

```
task-manager/
├── backend/
│   ├── models/          # MongoDB models (User, Task)
│   ├── routes/          # API routes (auth, tasks, dashboard)
│   ├── middleware/      # JWT authentication middleware
│   ├── utils/           # OTP generation and email utilities
│   ├── config/          # Database configuration
│   └── server.js        # Express server entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── context/     # Auth context
│   │   ├── services/    # API service
│   │   └── App.jsx      # Main app component
│   └── package.json
└── README.md
```

## Setup Instructions

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?appName=Cluster0
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
PORT=5000
```

   **Note:** For MongoDB Atlas, replace `username` and `password` with your Atlas credentials. URL-encode special characters in the password (e.g., `@` becomes `%40`).

5. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/verify-otp` - Verify OTP for email verification
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Request password reset OTP
- `POST /api/auth/reset-password` - Reset password with OTP

### Tasks (Protected - requires JWT token)
- `GET /api/tasks` - Get all tasks for logged-in user
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

### Dashboard (Protected)
- `GET /api/dashboard/stats` - Get task statistics

## Usage

1. **Register**: Create a new account with name, email, and password
2. **Verify Email**: Check your email for OTP and verify your account
3. **Login**: Login with your verified email and password
4. **Dashboard**: View your task statistics and manage tasks
5. **Create Tasks**: Add new tasks with title and description
6. **Manage Tasks**: Edit, delete, or mark tasks as completed

## Email Configuration

For Gmail, you'll need to:
1. Enable 2-Step Verification
2. Generate an App Password
3. Use the App Password in `EMAIL_PASS` in your `.env` file

For other email providers, update `EMAIL_HOST` and `EMAIL_PORT` accordingly.

## Security Notes

- Change `JWT_SECRET` to a strong random string in production
- Use environment variables for all sensitive data
- Ensure MongoDB is properly secured
- Use HTTPS in production
- Implement rate limiting for OTP requests

## License

ISC
