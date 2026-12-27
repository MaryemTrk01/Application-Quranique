const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const os = require("os");

const app = express();

// CORS configuration
app.use(cors());

// Request logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Get local IP address for LAN access
const getLocalIpAddress = () => {
  const interfaces = os.networkInterfaces();
  for (const iface of Object.values(interfaces)) {
    for (const config of iface) {
      if (config.family === "IPv4" && !config.internal) {
        return config.address;
      }
    }
  }
  return "localhost";
};

// Serve Quran page data
app.get("/api/page/:number", (req, res) => {
  const pageNumber = parseInt(req.params.number);
  if (isNaN(pageNumber) || pageNumber < 1 || pageNumber > 604) {
    return res.status(400).json({ error: "Invalid page number (1-604)" });
  }

  const filePath = path.join(__dirname, "data", "pages", `${pageNumber}.json`);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "Page not found" });
  }

  const data = fs.readFileSync(filePath, "utf8");
  res.json(JSON.parse(data));
});

// Serve surah info
app.get("/api/surah-info", (req, res) => {
  const filePath = path.join(__dirname, "data", "surah-info.json");

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "Surah info not found" });
  }

  const data = fs.readFileSync(filePath, "utf8");
  res.json(JSON.parse(data));
});

app.get("/api/audio/:surahNum/:ayahNum", (req, res) => {
  const { surahNum, ayahNum } = req.params;
  console.log(`Audio request for: ${surahNum}_${ayahNum}.mp3`); // Add this

  const fileName = `${surahNum}_${ayahNum}.mp3`;
  const filePath = path.join(__dirname, "data", "quran_audio", fileName);
  
  console.log(`Looking for file at: ${filePath}`); // Add this

  if (!fs.existsSync(filePath)) {
    console.error(`FILE NOT FOUND: ${filePath}`);
    return res.status(404).json({ error: "File not found" });
  }

  res.sendFile(filePath);
});
// Start server
const PORT = process.env.PORT || 3000;
const HOST = "0.0.0.0";

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`LAN access: http://${getLocalIpAddress()}:${PORT}`);
});