require("dotenv").config();
const express = require("express");
const cors = require("cors");  // ✅ import cors
const app = express();
const PORT = process.env.PORT || 8001;

// Enable CORS for your frontend
app.use(cors({
  origin: "http://localhost:5173"  // replace with your frontend URL
}));

app.use(express.json());

app.use("/api", require("./routes/healthRoutes"));
app.use("/api", require("./routes/courseRoutes"));
app.use("/api", require("./routes/professorRoutes"));
app.use("/api", require("./routes/tutorRoutes"));

app.listen(PORT, () => {
  console.log(`Server running → http://localhost:${PORT}`);
});

