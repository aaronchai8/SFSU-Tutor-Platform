// server.js
require("dotenv").config();
const express = require("express");
const app = express();
const PORT = process.env.PORT || 8001;

app.use(express.json());

// Routes
app.use("/api", require("./routes/healthRoutes"));
app.use("/api", require("./routes/courseRoutes"));
app.use("/api", require("./routes/professorRoutes"));
app.use("/api", require("./routes/tutorRoutes"));

app.listen(PORT, () => {
  console.log(`Server running → http://localhost:${PORT}`);
});
