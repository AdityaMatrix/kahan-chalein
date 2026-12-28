const express = require("express");
const cors = require("cors");
require("dotenv").config({ path: "../.env.local" });
require("dotenv").config();

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const friendshipRoutes = require("./routes/friendships");
const planRoutes = require("./routes/plans");
const venueRoutes = require("./routes/venues");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/friendships", friendshipRoutes);
app.use("/plans", planRoutes);
app.use("/venues", venueRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "kahan-chalein-server" });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
