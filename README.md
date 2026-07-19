# RepairDesk – Electronic Device Repair Management System

A full-stack **MERN** application for managing electronic device repairs end-to-end: customers submit requests, admins assign technicians, technicians update progress, and invoices are generated automatically.

## Tech Stack

- **Frontend:** React (Vite), React Router DOM, Tailwind CSS, Framer Motion, Recharts, Lucide React, React Hot Toast, Axios
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT auth, bcryptjs, Multer, PDFKit
- **Architecture:** MVC on the backend; component/context/service layers on the frontend

## Project Structure

```
repairdesk/
├── backend/
│   ├── config/db.js
│   ├── controllers/        # authController, userController, technicianController,
│   │                       # repairController, invoiceController, dashboardController
│   ├── middleware/         # auth, roleCheck, errorHandler, upload, validate
│   ├── models/              # User, Technician, RepairRequest, Invoice
│   ├── routes/               # authRoutes, userRoutes, technicianRoutes,
│   │                         # repairRoutes, invoiceRoutes, dashboardRoutes
│   ├── utils/                # generateToken, apiResponse, apiError, paginate, invoicePdf, seed
│   ├── uploads/               # uploaded device images (created at runtime)
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/        # Navbar, Footer, Sidebar, DashboardLayout, ProtectedRoute
    │   │   ├── common/        # StatusBadge, RepairTimeline, Modal, StatCard, EmptyState, etc.
    │   │   └── tables/        # DataTable (search/sort/filter/pagination)
    │   ├── context/            # AuthContext, ThemeContext
    │   ├── hooks/               # useFetch, useDebounce
    │   ├── pages/
    │   │   ├── customer/        # Dashboard, NewRequest, MyRequests, RequestDetail, Invoices, Profile
    │   │   ├── technician/      # Dashboard, AssignedRepairs, RepairDetail
    │   │   ├── admin/           # Dashboard, Repairs, RepairDetail, Customers, Technicians, Invoices, Categories
    │   │   └── Landing, Login, Register, ForgotPassword, ResetPassword
    │   ├── services/             # api.js + one service module per resource
    │   ├── App.jsx, main.jsx, index.css
    ├── .env.example
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

## Local Setup

### 1. Prerequisites
- Node.js 18+
- A MongoDB Atlas cluster (or local MongoDB instance)

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env with your MongoDB URI and a strong JWT_SECRET
npm run seed    # optional: creates demo admin/technician/customer accounts
npm run dev     # starts on http://localhost:5000
```

Demo accounts created by `npm run seed`:

| Role       | Email                     | Password     |
|------------|---------------------------|--------------|
| Admin      | admin@repairdesk.com      | Admin@123    |
| Technician | tech@repairdesk.com       | Tech@123     |
| Customer   | customer@repairdesk.com   | Customer@123 |

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
# set VITE_API_URL to your backend URL, e.g. http://localhost:5000/api
npm run dev     # starts on http://localhost:5173
```

## Environment Variables

**backend/.env**
```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/repairdesk
JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
MAX_FILE_SIZE_MB=5
```

**frontend/.env**
```
VITE_API_URL=http://localhost:5000/api
```

## Repair Workflow

```
Submitted → Accepted → Assigned → Diagnosing → Repairing → Quality Check → Completed → Delivered
```
(with a separate `Cancelled` state a customer can trigger before a repair is accepted).

## Key Features

- JWT authentication with role-based access control (customer / technician / admin)
- Forgot / reset password flow (reset link returned in the API response in dev since no email
  provider is wired up — swap in Nodemailer or a transactional email API for production)
- Multi-image upload for repair requests (Multer, disk storage)
- Full repair lifecycle management with status history and repair notes
- Technician assignment and workload dashboards
- Admin analytics dashboard (Recharts: revenue bar chart, status distribution pie chart)
- Invoice generation with tax/discount calculation and PDF export (PDFKit)
- Every data table supports search, sort, filter, and pagination
- Fully responsive UI, light/dark theme toggle, loading skeletons, empty states, toast notifications

## Deployment

### MongoDB Atlas
1. Create a free cluster at https://www.mongodb.com/cloud/atlas
2. Create a database user and allow network access (0.0.0.0/0 for simplicity, or your host's IP)
3. Copy the connection string into `MONGO_URI`

### Backend on Render
1. Push this repo to GitHub
2. Create a new **Web Service** on Render, pointing at the `backend/` directory
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables from `backend/.env.example` in Render's dashboard
6. Set `CLIENT_URL` to your deployed frontend URL (for CORS)

### Frontend on Vercel
1. Import the repo into Vercel, set the root directory to `frontend/`
2. Build command: `npm run build`
3. Output directory: `dist`
4. Add environment variable `VITE_API_URL` pointing at your Render backend, e.g.
   `https://your-backend.onrender.com/api`

### Post-deploy checklist
- [ ] Run `npm run seed` against production Mongo (or register an admin manually) to get an initial admin account
- [ ] Confirm `CLIENT_URL` on the backend matches the deployed frontend origin (CORS)
- [ ] Confirm uploaded images persist — Render's local disk is ephemeral on redeploys, so for
      production swap the `multer` disk storage in `middleware/upload.js` for a cloud storage
      provider (e.g. Cloudinary or S3) if you need images to survive redeploys
- [ ] Wire up a real email provider in `authController.forgotPassword` before going live

## Notes on Scope

This project favors a clean, correct, and fully wired implementation of every feature requested
over speculative extras. Two things you may want to extend before treating this as a finished
commercial product:
1. **Email delivery** for password resets and repair status notifications (currently the reset
   link is returned directly in the API response for local testing).
2. **Cloud file storage** for uploaded device images if deploying to a host with an ephemeral
   filesystem (Render, Heroku, etc.).
