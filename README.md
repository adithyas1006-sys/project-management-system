# Taskflow — Project Management System

A MERN project-management workspace with account-based teammates, project membership, task assignments, deadlines, notifications and analytics.

## Features
- JWT authentication with bcrypt password hashing and role-based access.
- Admin/Project Manager can create teammate accounts (Team Member or Project Manager).
- Each teammate has an individual email/password login.
- Add a project manager and multiple registered teammates to each project.
- Project membership is stored as MongoDB User ObjectId references.
- Newly added teammates receive an in-app project notification.
- Kanban task board with assignees, priorities, statuses and due dates.
- Team directory displays each teammate's projects and open task workload.
- Dashboard date and greeting are calculated from the viewer's local browser date/time.
- Reports, CSV export, calendar and activity feed.

## Requirements
- Node.js 18+
- MongoDB Community Server or MongoDB Atlas
- VS Code (recommended)

## 1. Backend setup
```powershell
cd backend
npm install
copy .env.example .env
```
Set `MONGO_URI` and a long random `JWT_SECRET` in `backend/.env`.
```powershell
npm run seed
npm run dev
```
API health check: http://localhost:5000/api/health

## 2. Frontend setup
Open a second terminal:
```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```
Set `VITE_API_URL=http://localhost:5000/api` in `frontend/.env`.
Open the Vite URL printed in the terminal (usually http://localhost:5173).

## Demo account
- Email: `admin@taskflow.demo`
- Password: `Password123!`

The seed command resets demo users/projects/tasks/notifications. Do not run it against a database containing data you want to keep.

## Add teammates and connect projects
1. Sign in as the seeded Admin.
2. Open **Team** and choose **Add teammate**.
3. Create an account with a unique email and a temporary password (at least 8 characters).
4. Share the login credentials securely with that teammate; they can sign in with their own account.
5. Open **Projects**, create or edit a project, choose a Project Manager, and select one or more registered teammates in the multi-select field (Ctrl-click on Windows to select multiple).
6. Teammates added to a project receive an in-app notification. Team cards show their project memberships and open-task workload.
7. In **Tasks**, assign tasks to the appropriate teammate.

Public self-registration creates Team Member accounts. Admin/Project Manager roles should be granted by an authorized administrator.

## Security and configuration
- Never commit `.env` files. `.gitignore` excludes environment files while keeping `.env.example`.
- Use a unique, long JWT secret in production.
- Use MongoDB Atlas credentials in the backend environment only; never put database credentials in frontend variables.
- Configure `CLIENT_URL` to your deployed frontend origin for production.
- Configure `VITE_API_URL` to your deployed backend API URL.
- Enable HTTPS and restrict CORS to your deployed frontend domain in production.

## Deployment overview
- Database: create a MongoDB Atlas cluster and set `MONGO_URI` in Render.
- Backend: deploy `backend` on Render, build/start command not required; start command `npm start`. Set `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL`.
- Frontend: deploy `frontend` on Vercel. Set `VITE_API_URL` to `https://YOUR-RENDER-SERVICE.onrender.com/api`.
- Add the Vercel site origin to backend `CLIENT_URL`, then redeploy both services.

## Notes
The dashboard uses the browser's local timezone for its date and greeting. The project uses MongoDB references for managers, members, project tasks and user assignments.
