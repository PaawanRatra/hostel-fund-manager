# Hostel Fund Manager (Backend)

A simple backend for managing a shared fund/pool between roommates or hostel-mates.
Instead of just splitting expenses after they happen (like normal splitwise-type apps),
this app works the other way around:

1. Everyone contributes money into a shared pool upfront
2. Whenever someone wants to spend money from the pool (e.g. buying groceries, gas cylinder etc),
   they raise a **spend request**
3. Another member of the group has to **approve** the request before the money actually leaves the pool
4. Members also get points for doing chores (cleaning, grocery runs, etc), and these points
   are used to calculate a fairer next contribution - people who do more chores are asked to
   contribute a little less next time

## Tech used
- Node.js + Express
- MongoDB with Mongoose
- JWT for login/auth
- bcrypt for password hashing
- Plain HTML/CSS/JavaScript frontend (no React yet - basic working UI, in `public/` folder)

## Folder structure
```
config/        - db connection
models/        - mongoose schemas
controllers/   - actual logic for each route
routes/        - express routes
middleware/    - auth check
public/        - simple frontend (login, dashboard, group page)
server.js      - entry point
```

## How to run
1. `npm install`
2. Copy `.env.example` to `.env` and fill in your own values (mongo uri, jwt secret)
3. `npm run dev` (uses nodemon) or `npm start`
4. Open browser at `http://localhost:5000` - this loads the frontend directly (login/signup page)

## Main API routes (tested with Thunder Client)

**Auth**
- POST `/api/auth/signup` - { name, email, password }
- POST `/api/auth/login` - { email, password }

**Groups** (all need Bearer token in headers)
- POST `/api/groups` - create a group - { name }
- GET `/api/groups/my-groups` - see groups you're part of
- POST `/api/groups/:groupId/add-member` - { userId }
- POST `/api/groups/:groupId/contribute` - { amount, note }

**Spend requests**
- POST `/api/spend/:groupId/request` - { amount, description }
- PUT `/api/spend/decide/:requestId` - { decision: "approved" or "rejected" }
- GET `/api/spend/:groupId/requests`

**Chores**
- POST `/api/chores/:groupId/add` - { task, points }
- GET `/api/chores/:groupId`

**Dashboard**
- GET `/api/dashboard/:groupId`
- GET `/api/dashboard/:groupId/suggested-contribution?targetAmount=1000`

## What's left to do
- Rebuild the frontend in React once I'm comfortable with it (current UI is plain HTML/CSS/JS as a working placeholder)
- Add proper input validation on the frontend side
- Maybe add email notifications when a spend request is raised
