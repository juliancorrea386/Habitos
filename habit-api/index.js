const express = require("express");
const cors = require("cors");
const habitsRoutes = require("./routes/habits");
const authRoutes = require("./routes/auth");
const usersRoutes = require("./routes/users");
const statsRoutes = require("./routes/stats");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/habits", habitsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/stats", statsRoutes);

app.listen(process.env.PORT, () => {
  console.log(`API running on http://localhost:${process.env.PORT}`);
});
