import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
 
// In the cloud, set VITE_API_URL to the backend address (without /api).
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API = `${API_URL.trim().replace(/\/+$/, "")}/api`;
 
// Styles for the pop-up boxes
const popupStyles = `
.popup-background {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: rgba(15, 35, 60, 0.55);
    z-index: 10;
}

.popup {
    width: 100%;
    max-width: 420px;
    max-height: 90vh;
    overflow-y: auto;
    box-sizing: border-box;
    padding: 24px;
    background: white;
    color: #333;
    text-align: left;
    border-radius: 10px;
    border-top: 6px solid #1769aa;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.popup h2 {
    margin: 0 0 12px;
}

.popup-details {
    margin: 12px 0;
    padding: 12px;
    background: #f1f4f9;
    border-radius: 5px;
}

.popup-form, .popup-form label {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.popup-form {
    gap: 14px;
}

.popup-error {
    margin: 0;
    color: #b3261e;
    font-weight: bold;
}

.popup-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 16px;
}

.popup-buttons button {
    margin: 0;
}

button.secondary {
    background: #e3e8ef;
    color: #174a87;
}

button.secondary:hover {
    background: #cfd8e3;
}
`;

// A box that opens on top of the page. The Escape key closes it.
function Popup({ title, onClose, children }) {
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [onClose]);

    return (
        <div className="popup-background">
            <style>{popupStyles}</style>
            <div
                className="popup"
                role="dialog"
                aria-modal="true"
                aria-label={title}
            >
                <h2>{title}</h2>
                {children}
            </div>
        </div>
    );
}

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");
    // The student who already exists (shows the alert pop-up)
    const [duplicate, setDuplicate] = useState(null);
    // The student being edited (shows the edit pop-up)
    const [editing, setEditing] = useState(null);
    const [editError, setEditError] = useState("");
 
    // Login and receive the JWT from Express
    const handleLogin = async (e) => {
        e.preventDefault();
 
        try {
            const response = await axios.post(
                `${API}/login`,
                { "username":username, "password":password }
            );
 
            const receivedToken = response.data.token;
 
            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            setMessage("Login successful!");
 
            await fetchStudents(receivedToken);
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Login failed"
            );
        }
    };
 
    // Call a protected API with the Bearer token
    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API}/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );
 
            setStudents(response.data.students);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to fetch students"
            );
        }
    };
 
    // Add a student
    const addStudent = async (e) => {
        e.preventDefault();
 
        try {
            await axios.post(
                `${API}/students`,
                { name, course },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
 
            setName("");
            setCourse("");
            setMessage("Student added successfully!");
            await fetchStudents();
        } catch (error) {
            const errorText =
                error.response?.data?.message ||
                "Unable to add student";

            // 409 means the student already exists: show the pop-up
            if (error.response?.status === 409) {
                setMessage("");
                setDuplicate(error.response.data.student);
            } else {
                setMessage(errorText);
            }
        }
    };
 
    // Open the edit pop-up with the student's current details
    const openEdit = (student) => {
        setDuplicate(null);
        setEditError("");
        setEditing({ ...student });
    };

    // Save the edited details
    const saveEdit = async (e) => {
        e.preventDefault();

        try {
            await axios.put(
                `${API}/students/${editing.id}`,
                { name: editing.name, course: editing.course },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setEditing(null);
            setName("");
            setCourse("");
            setMessage("Student updated successfully!");
            await fetchStudents();
        } catch (error) {
            setEditError(
                error.response?.data?.message ||
                "Unable to update student"
            );
        }
    };

    // Delete a student
    const deleteStudent = async (id) => {
        try {
            await axios.delete(
                `${API}/students/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
 
            await fetchStudents();
            setMessage("Student deleted successfully!");
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Delete failed"
            );
        }
    };
 
    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setMessage("Logged out successfully");
    };
 
    return (
        <div className="container">
            <h1>Secure Student Management</h1>
            <p className="message">{message}</p>
 
            {!token ? (
                <form onSubmit={handleLogin} className="login">
                    <h2>User Login</h2>
 
                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />
 
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />
 
                    <button type="submit">Login</button>
                </form>
            ) : (
                <div>
                    <h2>Student Dashboard</h2>
                    <p>JWT Authentication Successful!</p>
 
                    <button onClick={logout}>Logout</button>
                    <button onClick={() => fetchStudents()}>
                        Get Students
                    </button>
 
                    <form onSubmit={addStudent} className="add-form">
                        <h3>Add New Student</h3>
 
                        <input
                            placeholder="Student Name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />
 
                        <input
                            placeholder="Course"
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                            required
                        />
 
                        <button type="submit">Add Student</button>
                    </form>
 
                    <h3>Student List</h3>
 
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Action</th>
                            </tr>
                        </thead>
 
                        <tbody>
                            {students.map(student => (
                                <tr key={student.id}>
                                    <td>{student.id}</td>
                                    <td>{student.name}</td>
                                    <td>{student.course}</td>
                                    <td>
                                        <button
                                            onClick={() => openEdit(student)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() =>
                                                deleteStudent(student.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {duplicate && (
                <Popup
                    title="Student already exists"
                    onClose={() => setDuplicate(null)}
                >
                    <p>This student is already in the list:</p>
                    <p className="popup-details">
                        <strong>{duplicate.name}</strong>
                        <br />
                        {duplicate.course}
                    </p>
                    <div className="popup-buttons">
                        <button
                            className="secondary"
                            onClick={() => setDuplicate(null)}
                        >
                            Close
                        </button>
                        <button
                            autoFocus
                            onClick={() => openEdit(duplicate)}
                        >
                            Edit details
                        </button>
                    </div>
                </Popup>
            )}

            {editing && (
                <Popup
                    title="Edit student"
                    onClose={() => setEditing(null)}
                >
                    <form onSubmit={saveEdit} className="popup-form">
                        <label>
                            Name
                            <input
                                autoFocus
                                value={editing.name}
                                onChange={e =>
                                    setEditing({
                                        ...editing,
                                        name: e.target.value
                                    })
                                }
                                required
                            />
                        </label>
                        <label>
                            Course
                            <input
                                value={editing.course}
                                onChange={e =>
                                    setEditing({
                                        ...editing,
                                        course: e.target.value
                                    })
                                }
                                required
                            />
                        </label>
                        {editError && (
                            <p className="popup-error" role="alert">
                                {editError}
                            </p>
                        )}
                        <div className="popup-buttons">
                            <button
                                type="button"
                                className="secondary"
                                onClick={() => setEditing(null)}
                            >
                                Cancel
                            </button>
                            <button type="submit">Save changes</button>
                        </div>
                    </form>
                </Popup>
            )}
        </div>
    );
}
 
export default App;
