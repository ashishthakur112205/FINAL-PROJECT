const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, "data.json");

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = { inquiries: [], users: [], logins: [] };
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "realestate-ranchi-api" });
});

app.get("/api/inquiries", (req, res) => {
  const db = readDB();
  res.json(db.inquiries);
});

app.post("/api/inquiries", (req, res) => {
  const { name, email, message, target } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email, and message are required." });
  }
  const db = readDB();
  const entry = {
    id: Date.now(),
    name,
    email,
    message,
    target: target || "General",
    createdAt: new Date().toISOString(),
  };
  db.inquiries.push(entry);
  writeDB(db);
  res.status(201).json({ success: true, inquiry: entry });
});

app.post("/api/auth/register", (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: "All fields are required." });
  }
  const db = readDB();
  const newUser = {
    id: Date.now(),
    username,
    email,
    createdAt: new Date().toISOString(),
  };
  db.users.push(newUser);
  writeDB(db);
  res.status(201).json({ success: true, user: newUser });
});

app.post("/api/auth/login", (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ error: "Username is required." });
  }
  const db = readDB();
  db.logins.push({ username, loggedInAt: new Date().toISOString() });
  writeDB(db);
  res.json({ success: true, username });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
