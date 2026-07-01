const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();

app.use(express.json()); // so we can read req.body in JSON format
app.use(express.static("public")); // serves our simple HTML/CSS/JS frontend

// routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/groups", require("./routes/groupRoutes"));
app.use("/api/spend", require("./routes/spendRoutes"));
app.use("/api/chores", require("./routes/choreRoutes"));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));

// simple test route to check server is running
app.get("/", (req, res) => {
  res.send("Hostel Fund Manager API is running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
