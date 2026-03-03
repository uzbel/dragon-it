const path = require("path");
const express = require("express");

const app = express();
const PUBLIC_DIR = path.join(__dirname, "public");

app.use(express.static(PUBLIC_DIR));

// 1) ROOT -> har doim auth
app.get("/", (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "auth.html"));
});

// 2) index route (xohlasang)
app.get("/feed", (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server ishladi: http://localhost:${PORT}`);
});