import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
 
// In the cloud, set VITE_API_URL to the backend address (without /api).
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API = `${API_URL.trim().replace(/\/+$/, "")}/api`;
 
// Your photo. Upload a picture named my-photo.jpg to the GitHub
// repository and it appears here. Until then, the drawing is shown.
const PHOTO_URL =
    "https://raw.githubusercontent.com/Harsha25-beep/jwt-student-app/main/my-photo.jpg";

// Drawing shown when there is no photo
function DemoPhoto({ shirt = "#0b5563", backdrop = "#f9d98b" }) {
    return (
        <svg
            className="photo"
            viewBox="0 0 210 250"
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label="Drawing of a student"
        >
            <rect width="210" height="250" fill={backdrop} />
            <path d="M14 250c0-46 36-66 91-66s91 20 91 66z" fill={shirt} />
            <path d="M80 150h50v40c0 14-11 25-25 25s-25-11-25-25z" fill="#a9683f" />
            <path d="M76 184l29 32-22 18-19-44z" fill="#ffffff" />
            <path d="M134 184l-29 32 22 18 19-44z" fill="#ffffff" />
            <ellipse cx="58" cy="116" rx="9" ry="13" fill="#a9683f" />
            <ellipse cx="152" cy="116" rx="9" ry="13" fill="#a9683f" />
            <path d="M60 92c0-34 90-34 90 0v28c0 32-22 52-45 52s-45-20-45-52z" fill="#c07d50" />
            <path d="M54 108c-8-52 18-76 58-74 36 0 54 28 44 74-6-8-9-18-10-28-22 6-52 4-68-8-6 12-16 20-24 36z" fill="#1f2a30" />
            <circle cx="86" cy="116" r="5" fill="#1f2a30" />
            <circle cx="124" cy="116" r="5" fill="#1f2a30" />
            <path d="M76 101q10-6 19-1M115 100q10-5 19 1" fill="none" stroke="#1f2a30" strokeWidth="4" strokeLinecap="round" />
            <path d="M87 142q18 16 36 0" fill="none" stroke="#7a3f22" strokeWidth="4" strokeLinecap="round" />
        </svg>
    );
}

function Photo() {
    const [missing, setMissing] = useState(false);

    if (missing) {
        return <DemoPhoto />;
    }

    return (
        <img
            className="photo"
            src={PHOTO_URL}
            alt="Profile"
            onError={() => setMissing(true)}
        />
    );
}

// Text box with a label that floats up when you type
function Field({ label, ...inputProps }) {
    return (
        <label className="field">
            <input placeholder=" " {...inputProps} />
            <span>{label}</span>
        </label>
    );
}

// Classroom drawings that drift across the login background
const doodles = [
    "M2 12 24 3l22 9-22 9zM12 17v11c7 6 17 6 24 0V17M46 12v14",
    "M24 10C18 5 9 5 3 7v30c6-2 15-2 21 3 6-5 15-5 21-3V7c-6-2-15-2-21 3zM24 10v30",
    "M8 40l3-12L34 5l9 9-23 23zM29 10l9 9M11 28l9 9",
    "M3 32 32 3l13 13-29 29zM10 25l5 5M17 18l7 7M24 11l5 5",
    "M24 4a14 14 0 0 0-8 25v6h16v-6a14 14 0 0 0-8-25zM18 41h12",
    "M18 4h12M20 4v14L7 40c-1 3 0 5 3 5h28c3 0 4-2 3-5L28 18V4M13 31h22"
];

function Doodles() {
    return (
        <div className="doodles" aria-hidden="true">
            {[...doodles, ...doodles].map((shape, i) => (
                <svg
                    key={i}
                    viewBox="0 0 48 48"
                    style={{
                        left: `${(i * 37 + 4) % 96}%`,
                        "--size": `${38 + (i % 4) * 14}px`,
                        "--time": `${20 + (i % 5) * 5}s`,
                        "--delay": `${i * -4.3}s`
                    }}
                >
                    <path d={shape} />
                </svg>
            ))}
        </div>
    );
}

// Small pieces of coloured paper for a newly added student
function Confetti() {
    return (
        <span className="confetti" aria-hidden="true">
            {Array.from({ length: 22 }, (_, i) => (
                <i
                    key={i}
                    style={{
                        "--x": `${Math.cos(i * 2.4) * (70 + (i % 5) * 22)}px`,
                        "--y": `${Math.sin(i * 2.4) * (60 + (i % 4) * 22)}px`,
                        "--turn": `${i * 97}deg`,
                        "--c": `var(--c${i % 5})`
                    }}
                />
            ))}
        </span>
    );
}

// Shrink a chosen photo to ID card size before sending it
async function shrinkPhoto(file) {
    const picture = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = 240;
    canvas.height = 280;

    // Fill the whole canvas and cut off what does not fit
    const scale = Math.max(240 / picture.width, 280 / picture.height);
    const width = picture.width * scale;
    const height = picture.height * scale;
    const pen = canvas.getContext("2d");
    pen.fillStyle = "white";
    pen.fillRect(0, 0, 240, 280);
    pen.drawImage(
        picture,
        (240 - width) / 2,
        (280 - height) * 0.2,
        width,
        height
    );

    return canvas.toDataURL("image/jpeg", 0.82);
}

function StudentPhoto({ student }) {
    if (student.photo) {
        return (
            <img
                className="photo"
                src={student.photo}
                alt={`Photo of ${student.name}`}
            />
        );
    }

    return <DemoPhoto shirt="var(--c)" />;
}

// Details on the back of the card: [name in the data, label]
const detailLabels = [
    ["year", "Year"],
    ["city", "City"],
    ["email", "Email"],
    ["phone", "Phone"]
];

// "Meena Kumari" becomes "MK"
function initials(name) {
    return name
        .split(" ")
        .slice(0, 2)
        .map(word => word[0])
        .join("")
        .toUpperCase();
}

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
    // These only control animations
    const [busy, setBusy] = useState(false);
    const [denied, setDenied] = useState(false);
    const [fresh, setFresh] = useState(null);
    const [leavingId, setLeavingId] = useState(null);
    // The student whose card is turned over
    const [flippedId, setFlippedId] = useState(null);

    // Hide success messages after 4 seconds
    useEffect(() => {
        if (!message.includes("success")) return;
        const timer = setTimeout(() => setMessage(""), 4000);
        return () => clearTimeout(timer);
    }, [message]);

    // Tilt the ID card towards the mouse
    const tiltCard = (e) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        e.currentTarget.style.setProperty("--tilt-x", `${y * -16}deg`);
        e.currentTarget.style.setProperty("--tilt-y", `${x * 26}deg`);
        e.currentTarget.style.setProperty("--shine", `${x * 160 + 50}%`);
    };
 
    // Login and receive the JWT from Express
    const handleLogin = async (e) => {
        e.preventDefault();
        setBusy(true);
        setDenied(false);
 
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
            setDenied(true);
        } finally {
            setBusy(false);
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
            const response = await axios.post(
                `${API}/students`,
                { name, course },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
 
            setFresh({ id: response.data.student.id, added: true });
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

    // Put the chosen photo into the edit form
    const choosePhoto = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;

        try {
            const photo = await shrinkPhoto(file);
            setEditError("");
            setEditing(current => current && { ...current, photo });
        } catch {
            setEditError("This photo can't be opened. Choose a JPG or PNG.");
        }
    };

    // Save the edited details
    const saveEdit = async (e) => {
        e.preventDefault();

        try {
            await axios.put(
                `${API}/students/${editing.id}`,
                {
                    name: editing.name,
                    course: editing.course,
                    year: editing.year,
                    city: editing.city,
                    email: editing.email,
                    phone: editing.phone,
                    photo: editing.photo
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setFresh({ id: editing.id, added: false });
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
        setLeavingId(id);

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
        } finally {
            setLeavingId(null);
        }
    };
 
    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setMessage("Logged out successfully");
    };
 
    // Success messages are green; everything else is red
    const notice = message && (
        <p
            className={
                message.includes("success") ? "message success" : "message"
            }
            role="status"
        >
            {message}
        </p>
    );

    if (!token) {
        return (
            <main className="login-page" onPointerMove={tiltCard}>
                <div className="glow glow-1" />
                <div className="glow glow-2" />
                <div className="glow glow-3" />
                <Doodles />

                <div className="id-side">
                    <div className="id-hanger">
                        <div className="lanyard" />
                        <div className="clip" />
                        <div
                            className={denied ? "id-shake" : ""}
                            onAnimationEnd={() => setDenied(false)}
                        >
                            <div className="id-card">
                                <Photo />
                                <h2>Admin</h2>
                                <p>Student records</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="login-side">
                    <form onSubmit={handleLogin} className="login">
                        <h1>
                            <span><b>Secure</b></span>{" "}
                            <span><b>Student</b></span>{" "}
                            <span><b>Management</b></span>
                        </h1>
                        <p>Log in to add, edit and view student records.</p>

                        {notice}

                        <Field
                            label="Username"
                            type="text"
                            autoComplete="username"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            required
                        />

                        <Field
                            label="Password"
                            type="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            required
                        />

                        <button type="submit" disabled={busy}>
                            {busy && <span className="spinner" />}
                            {busy ? "Logging in" : "Login"}
                        </button>
                    </form>
                </div>
            </main>
        );
    }

    return (
        <>
            <header className="topbar">
                <Photo />
                <h1>Secure Student Management</h1>
                <button onClick={logout}>Logout</button>
            </header>

            <div className="toast">{notice}</div>

            <main className="dashboard">
                <form onSubmit={addStudent} className="add-form">
                    <h2>Add a student</h2>

                    <Field
                        label="Student name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />

                    <Field
                        label="Course"
                        value={course}
                        onChange={e => setCourse(e.target.value)}
                        required
                    />

                    <button type="submit">Add student</button>
                </form>

                <section>
                    <div className="list-heading">
                        <h2>
                            Student list
                            {students.length > 0 && (
                                <span key={students.length} className="count">
                                    {students.length}
                                </span>
                            )}
                        </h2>
                        <button
                            className="secondary"
                            onClick={() => fetchStudents()}
                        >
                            Get students
                        </button>
                    </div>

                    {students.length === 0 ? (
                        <p className="empty">
                            No students to show. Click Get students to load
                            the list, or add a new student.
                        </p>
                    ) : (
                        <ul className="cards">
                            {students.map((student, i) => {
                                const isFresh = fresh?.id === student.id;
                                const isFlipped = flippedId === student.id;
                                const flip = () =>
                                    setFlippedId(
                                        isFlipped ? null : student.id
                                    );

                                return (
                                    <li
                                        key={student.id}
                                        className={[
                                            "card",
                                            isFresh && "fresh",
                                            isFlipped && "flipped",
                                            leavingId === student.id &&
                                                "leaving"
                                        ].filter(Boolean).join(" ")}
                                        style={{
                                            "--i": i,
                                            "--c": `var(--c${student.id % 5})`
                                        }}
                                        onClick={(e) => {
                                            // Edit and Delete do not flip it
                                            if (!e.target.closest(".actions")) {
                                                flip();
                                            }
                                        }}
                                    >
                                        <div className="flipper">
                                            <div
                                                className="face front"
                                                inert={isFlipped}
                                            >
                                                <span className="badge">
                                                    {initials(student.name)}
                                                    {isFresh && fresh.added && (
                                                        <Confetti />
                                                    )}
                                                </span>
                                                <h3>{student.name}</h3>
                                                <p>{student.course}</p>
                                                <small>ID {student.id}</small>
                                                <button className="turn">
                                                    View details
                                                </button>
                                                <div className="actions">
                                                    <button
                                                        className="secondary"
                                                        onClick={() =>
                                                            openEdit(student)
                                                        }
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="danger"
                                                        onClick={() =>
                                                            deleteStudent(
                                                                student.id
                                                            )
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>

                                            <div
                                                className="face back"
                                                inert={!isFlipped}
                                            >
                                                <StudentPhoto
                                                    student={student}
                                                />
                                                <h3>{student.name}</h3>
                                                <dl>
                                                    {detailLabels.map(
                                                        ([key, label]) => (
                                                            <div key={key}>
                                                                <dt>{label}</dt>
                                                                <dd>
                                                                    {student[key] ||
                                                                        "Not added"}
                                                                </dd>
                                                            </div>
                                                        )
                                                    )}
                                                </dl>
                                                <button className="turn">
                                                    Turn back
                                                </button>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            </main>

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
                        <div
                            className="photo-picker"
                            style={{ "--c": `var(--c${editing.id % 5})` }}
                        >
                            <StudentPhoto student={editing} />
                            <div>
                                <label className="choose-photo">
                                    Choose photo
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={choosePhoto}
                                    />
                                </label>
                                {editing.photo && (
                                    <button
                                        type="button"
                                        className="danger"
                                        onClick={() =>
                                            setEditing({
                                                ...editing,
                                                photo: ""
                                            })
                                        }
                                    >
                                        Remove photo
                                    </button>
                                )}
                            </div>
                        </div>
                        <Field
                            label="Name"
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
                        <Field
                            label="Course"
                            value={editing.course}
                            onChange={e =>
                                setEditing({
                                    ...editing,
                                    course: e.target.value
                                })
                            }
                            required
                        />
                        <div className="field-pair">
                            <Field
                                label="Year"
                                maxLength={80}
                                value={editing.year || ""}
                                onChange={e =>
                                    setEditing({
                                        ...editing,
                                        year: e.target.value
                                    })
                                }
                            />
                            <Field
                                label="City"
                                maxLength={80}
                                value={editing.city || ""}
                                onChange={e =>
                                    setEditing({
                                        ...editing,
                                        city: e.target.value
                                    })
                                }
                            />
                        </div>
                        <Field
                            label="Email"
                            type="email"
                            maxLength={80}
                            value={editing.email || ""}
                            onChange={e =>
                                setEditing({
                                    ...editing,
                                    email: e.target.value
                                })
                            }
                        />
                        <Field
                            label="Phone"
                            type="tel"
                            maxLength={80}
                            value={editing.phone || ""}
                            onChange={e =>
                                setEditing({
                                    ...editing,
                                    phone: e.target.value
                                })
                            }
                        />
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
        </>
    );
}
 
export default App;
