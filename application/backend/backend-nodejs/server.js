require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const PORT = process.env.PORT || 8001;

app.use(cors({
  origin: process.env.FRONTEND_URL
}));

app.use(express.json());

app.use("/api", require("./routes/healthRoutes"));
app.use("/api", require("./routes/courseRoutes"));
app.use("/api", require("./routes/professorRoutes"));
app.use("/api", require("./routes/tutorRoutes"));
app.use("/api", require("./routes/authRoutes"));
app.use("/api", require("./routes/roleRequestRoutes"));
app.use("/api", require("./routes/sessionRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use('/api/conversations', require("./routes/conversationRoutes"));
app.use('/api/messages', require("./routes/messageRoutes"));
app.use("/api/tutor", require("./routes/tutorPostRoutes"));
app.use("/api", require("./routes/postRequestRoutes"));

app.listen(PORT, () => {
  console.log(`Server running → http://localhost:${PORT}`);
});

