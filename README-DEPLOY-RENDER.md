# Deploying to Render (one service for backend + frontend build served by backend)

1. Create a GitHub repo and push this project root (all files, including backend directory).
2. In Render, create a new **Web Service** and connect your GitHub repo.
3. For the **Build Command** use:
   ```bash
   npm install && cd backend && npm install && cd .. && npm run build
   ```
4. For the **Start Command** use:
   ```bash
   node backend/index.js
   ```
5. Set environment variables in Render's dashboard for the service:
   - `JWT_SECRET` (a random long string)
   - `ADMIN_PASSWORD` (optional; default: admin123)
   - `PORT` (Render sets this automatically; backend reads process.env.PORT)
6. Deploy. Render will run the build, which creates the frontend `dist/` folder. The backend serves `dist`.
7. After deploy, open the service URL and test Admin login (`admin` / `admin123`).

Notes:
- If you prefer two services, deploy backend as a Web Service and frontend as a Static Site (build command `npm install && npm run build`, publish `dist`). Then set `VITE_API_BASE` to your backend URL in Render.
