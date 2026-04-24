const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Darshan@1234",
    database: "portfolio_db"
});

// Connect to DB with error handling
function connectDB() {
    db.connect(err => {
        if (err) {
            console.error("DB Connection Error:", err.message);
            console.log("Retrying in 5 seconds...");
            setTimeout(connectDB, 5000);
        } else {
            console.log("MySQL Connected ✅");
        }
    });
}

connectDB();

// Handle disconnects gracefully
db.on("error", err => {
    console.error("DB Error:", err);
    if (err.code === "PROTOCOL_CONNECTION_LOST") {
        connectDB();
    } else {
        throw err;
    }
});

// ─── Routes ───────────────────────────────────────────────

// POST /contact — Save contact form submission
app.post("/contact", (req, res) => {
    console.log("📩 POST /contact received:", req.body);
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ error: "All fields (name, email, message) are required." });
    }

    const sql = "INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)";

    db.query(sql, [name, email, message], (err, result) => {
        if (err) {
            console.error("Query Error:", err.message);
            return res.status(500).json({ error: "Failed to save data. Please try again." });
        }
        res.status(201).json({ success: true, message: "Message saved ✅", id: result.insertId });
    });
});

// GET /contacts — Fetch all contact submissions (for testing/admin)
app.get("/contacts", (req, res) => {
    db.query("SELECT * FROM contacts ORDER BY id DESC", (err, rows) => {
        if (err) {
            console.error("Query Error:", err.message);
            return res.status(500).json({ error: "Failed to fetch data." });
        }
        res.json(rows);
    });
});

// ─── Serve Frontend ───────────────────────────────────────
app.use(express.static(path.join(__dirname)));

// Catch-all: serve index.html for any unknown route (Express v5 syntax)
app.get("/{*path}", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// ─── Start Server ─────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT} 🚀`);
    console.log(`Open: http://localhost:${PORT}`);
});
