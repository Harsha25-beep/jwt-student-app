// server.js
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();
 
const app = express();
 
// Websites allowed to call this API. In the cloud, set FRONTEND_URL.
// Use commas for more than one address.
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map(url => url.trim().replace(/\/+$/, ""));

app.use(cors({
    origin: allowedOrigins
}));
app.use(express.json());

// GET / - open this in a browser to check that the backend is running
app.get("/", (req, res) => {
    res.json({ message: "Student API is running" });
});
 
// Demo user store. In a real application, use a database.
let users = [];
let students = [
    { id: 1, name: "Ravi", course: "Java Full Stack" },
    { id: 2, name: "Kiran", course: "ReactJS" },
    { id: 3, name: "Suresh", course: "Angular" }
];
 
async function initializeUser() {
    const hashedPassword = await bcrypt.hash(
        process.env.ADMIN_PASSWORD || "admin123",
        10
    );
    users.push({
        id: 1,
        username: "admin",
        password: hashedPassword
    });
}
 
// Start creating the admin user now; login waits until it is ready.
const usersReady = initializeUser();

// POST /api/login - public login endpoint
app.post("/api/login", async (req, res) => {
    const { username, password } = req.body || {};

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    await usersReady;
 
    const user = users.find(u => u.username === username);
 
    if (!user) {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }
 
    const validPassword = await bcrypt.compare(
        password,
        user.password
    );
 
    if (!validPassword) {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }
 
    const token = jwt.sign(
        {
            id: user.id,
            username: user.username
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1h"
        }
    );
 
    res.json({
        message: "Login successful",
        token: token,
        username: user.username
    });
});
 
// JWT authentication middleware
function verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;
 
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Token missing."
        });
    }
 
    const token = authHeader.split(" ")[1];
 
    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );
 
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({
            message: "Invalid or expired token"
        });
    }
}
 
// GET /api/students - protected endpoint
app.get("/api/students", verifyToken, (req, res) => {
    res.json({
        message: "Students retrieved successfully",
        user: req.user.username,
        students: students
    });
});
 
// POST /api/students - protected endpoint
app.post("/api/students", verifyToken, (req, res) => {
    const { name, course } = req.body;
 
    if (!name || !course) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }
 
    const newStudent = {
        id: Date.now(),
        name,
        course
    };
 
    students.push(newStudent);
 
    res.status(201).json({
        message: "Student added successfully",
        student: newStudent
    });
});
 
// DELETE /api/students/:id - protected endpoint
app.delete("/api/students/:id", verifyToken, (req, res) => {
    const id = Number(req.params.id);
    const initialLength = students.length;
 
    students = students.filter(s => s.id !== id);
 
    if (students.length === initialLength) {
        return res.status(404).json({
            message: "Student not found"
        });
    }
 
    res.json({
        message: "Student deleted successfully"
    });
});
 
const PORT = process.env.PORT || 5000;
 
// "node server.js" (your computer or Render) starts a server here.
// Vercel imports the exported app instead.
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
