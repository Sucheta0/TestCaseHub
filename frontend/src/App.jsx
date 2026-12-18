
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_URL;
const AUTH_URL = `${API_BASE}/auth`;
const TEST_CASE_URL = `${API_BASE}/test-cases`;

const EMPTY_FORM = {
  title: "",
  description: "",
  module: "",
  steps: "",
  expectedResult: "",
  priority: "Medium",
  status: "Not Run",
};

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [authError, setAuthError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [testCases, setTestCases] = useState([]);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingTest, setEditingTest] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // Verify an existing login session when the application opens.
  useEffect(() => {
    let isMounted = true;

    async function verifySession() {
      if (!token) {
        setUser(null);
        setAuthLoading(false);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${AUTH_URL}/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Session expired");
        }

        if (isMounted) {
          setUser(result.user);
        }
      } catch {
        sessionStorage.removeItem("token");

        if (isMounted) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setAuthLoading(false);
        }
      }
    }

    verifySession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load only the logged-in user's test cases.
  useEffect(() => {
    let isMounted = true;

    async function fetchTestCases() {
      if (!token || !user) return;

      try {
        setLoading(true);
        setError("");

        const response = await fetch(TEST_CASE_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load test cases");
        }

        if (isMounted) {
          setTestCases(
            result.data.map(test => ({
              ...test,
              id: test._id,
            }))
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchTestCases();

    return () => {
      isMounted = false;
    };
  }, [token, user]);

  // Preserve the existing custom cursor effect.
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const dot = document.createElement("div");
    const ring = document.createElement("div");

    dot.className = "custom-cursor-dot";
    ring.className = "custom-cursor-ring";

    document.body.appendChild(ring);
    document.body.appendChild(dot);

    const moveCursor = event => {
      dot.style.left = `${event.clientX}px`;
      dot.style.top = `${event.clientY}px`;
      ring.style.left = `${event.clientX}px`;
      ring.style.top = `${event.clientY}px`;
    };

    const handleHover = event => {
      const interactive = event.target.closest(
        "button, a, input, textarea, select"
      );

      ring.classList.toggle("cursor-hover", Boolean(interactive));
    };

    document.addEventListener("mousemove", moveCursor);
    document.addEventListener("mouseover", handleHover);

    return () => {
      document.removeEventListener("mousemove", moveCursor);
      document.removeEventListener("mouseover", handleHover);
      dot.remove();
      ring.remove();
    };
  }, []);

  // Login and registration.
  async function handleAuth(event) {
    event.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);

    try {
      const endpoint =
        authMode === "register" ? "register" : "login";

      const payload =
        authMode === "register"
          ? authForm
          : {
              email: authForm.email,
              password: authForm.password,
            };

      const response = await fetch(`${AUTH_URL}/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Authentication failed");
      }

      sessionStorage.setItem("token", result.token);
      setToken(result.token);
      setUser(result.user);
      setAuthForm({ name: "", email: "", password: "" });
      setTestCases([]);
      setError("");
      setActiveNav("Dashboard");
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthSubmitting(false);
    }
  }

  function logout() {
    sessionStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setTestCases([]);
    setError("");
    setAuthError("");
    setShowForm(false);
    setEditingTest(null);
    setForm(EMPTY_FORM);
    setAuthForm({ name: "", email: "", password: "" });
    setAuthMode("login");
  }

  // Reload test cases after creating or updating one.
  async function reloadTestCases() {
    const response = await fetch(TEST_CASE_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Could not refresh test cases");
    }

    setTestCases(
      result.data.map(test => ({
        ...test,
        id: test._id,
      }))
    );
  }

  const stats = useMemo(
    () => ({
      total: testCases.length,
      passed: testCases.filter(t => t.status === "Passed").length,
      failed: testCases.filter(t => t.status === "Failed").length,
      pending: testCases.filter(t =>
        ["Not Run", "Blocked"].includes(t.status)
      ).length,
    }),
    [testCases]
  );

  const filteredCases = testCases.filter(test => {
    const matchesSearch =
      (test.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (test.module || "").toLowerCase().includes(search.toLowerCase());

    return matchesSearch && (filter === "All" || test.status === filter);
  });

  function startEditing(test) {
    setEditingTest(test);

    setForm({
      title: test.title || "",
      description: test.description || "",
      module: test.module || "",
      steps: Array.isArray(test.steps)
        ? test.steps.join("\n")
        : test.steps || "",
      expectedResult: test.expectedResult || "",
      priority: test.priority || "Medium",
      status: test.status || "Not Run",
    });

    setShowForm(true);
  }

  async function addTestCase(event) {
    event.preventDefault();

    try {
      setError("");

      const payload = {
        title: form.title,
        description: form.description,
        module: form.module,
        steps: form.steps
          .split("\n")
          .map(step => step.trim())
          .filter(Boolean),
        expectedResult: form.expectedResult,
        priority: form.priority,
        status: form.status,
      };

      const isEditing = Boolean(editingTest);

      const response = await fetch(
        isEditing
          ? `${TEST_CASE_URL}/${editingTest.id || editingTest._id}`
          : TEST_CASE_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save test case");
      }

      await reloadTestCases();

      setForm(EMPTY_FORM);
      setEditingTest(null);
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateStatus(id, status) {
    try {
      setError("");

      const response = await fetch(`${TEST_CASE_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update test case");
      }

      setTestCases(previous =>
        previous.map(test =>
          test.id === id
            ? { ...result.data, id: result.data._id }
            : test
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTestCase(id) {
    if (!window.confirm("Are you sure you want to delete this test case?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(`${TEST_CASE_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not delete test case");
      }

      setTestCases(previous =>
        previous.filter(test => test.id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  // Show a loading screen while checking the saved login session.
  if (authLoading) {
    return (
      <div style={authStyles.page}>
        <div style={authStyles.card}>
          <h2 style={authStyles.brand}>TestCaseHub</h2>
          <p style={authStyles.muted}>Checking your session...</p>
        </div>
      </div>
    );
  }

  // Login and registration screen.
  if (!user) {
    return (
      <div style={authStyles.page}>
        <form onSubmit={handleAuth} style={authStyles.card}>
          <div style={authStyles.logo}>T</div>

          <h1 style={authStyles.brand}>TestCaseHub</h1>

          <p style={authStyles.muted}>
            Your personal software quality management workspace.
          </p>

          <div style={authStyles.tabs}>
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
              }}
              style={{
                ...authStyles.tab,
                ...(authMode === "login" ? authStyles.activeTab : {}),
              }}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setAuthError("");
              }}
              style={{
                ...authStyles.tab,
                ...(authMode === "register" ? authStyles.activeTab : {}),
              }}
            >
              Register
            </button>
          </div>

          {authMode === "register" && (
            <label style={authStyles.label}>
              Full Name
              <input
                style={authStyles.input}
                type="text"
                placeholder="Enter your name"
                maxLength={60}
                required
                value={authForm.name}
                onChange={event =>
                  setAuthForm({
                    ...authForm,
                    name: event.target.value,
                  })
                }
              />
            </label>
          )}

          <label style={authStyles.label}>
            Email Address
            <input
              style={authStyles.input}
              type="email"
              placeholder="you@example.com"
              required
              value={authForm.email}
              onChange={event =>
                setAuthForm({
                  ...authForm,
                  email: event.target.value,
                })
              }
            />
          </label>

          <label style={authStyles.label}>
            Password
            <input
              style={authStyles.input}
              type="password"
              placeholder="Minimum 8 characters"
              minLength={8}
              required
              value={authForm.password}
              onChange={event =>
                setAuthForm({
                  ...authForm,
                  password: event.target.value,
                })
              }
            />
          </label>

          {authError && (
            <p style={authStyles.error}>{authError}</p>
          )}

          <button
            type="submit"
            disabled={authSubmitting}
            style={{
              ...authStyles.submit,
              opacity: authSubmitting ? 0.7 : 1,
            }}
          >
            {authSubmitting
              ? "Please wait..."
              : authMode === "register"
                ? "Create Account"
                : "Login to Dashboard"}
          </button>

          <p style={authStyles.footer}>
            {authMode === "login"
              ? "Don't have an account? "
              : "Already have an account? "}

            <button
              type="button"
              style={authStyles.link}
              onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setAuthError("");
              }}
            >
              {authMode === "login" ? "Register here" : "Login here"}
            </button>
          </p>

          <p style={authStyles.copyright}>
            © 2026 · TestCaseHub
          </p>
        </form>
      </div>
    );
  }

  // Existing dashboard.
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">T</div>
          <span>TestCaseHub</span>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <button
          className={`nav-item ${activeNav === "Dashboard" ? "active" : ""}`}
          onClick={() => {
            setActiveNav("Dashboard");
            setFilter("All");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          ▦ <span>Dashboard</span>
        </button>

        <button
          className={`nav-item ${activeNav === "Test Cases" ? "active" : ""}`}
          onClick={() => {
            setActiveNav("Test Cases");
            setFilter("All");
            document.getElementById("test-cases")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
        >
          ☷ <span>Test Cases</span>
        </button>

        <button
          className={`nav-item ${activeNav === "Pending Tests" ? "active" : ""}`}
          onClick={() => {
            setActiveNav("Pending Tests");
            setFilter("Not Run");
            document.getElementById("test-cases")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
        >
          ◷ <span>Pending Tests</span>
        </button>

        <footer className="sidebar-signature">
          <div className="signature-avatar">SR</div>
          <h2>Sucheta Rout.</h2>
          <p>Designed & developed with care</p>
          <span>© 2026 · TestCaseHub</span>
        </footer>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Overview</span>
            <h1>Dashboard</h1>
            <p style={{ fontSize: "13px", color: "#8b8da8" }}>
              Welcome, {user.name}
            </p>
          </div>

          <div style={dashboardStyles.headerActions}>
            <button
              className="primary-button"
              onClick={() => {
                setEditingTest(null);
                setForm(EMPTY_FORM);
                setShowForm(true);
              }}
            >
              + New Test Case
            </button>

            <button
              type="button"
              onClick={logout}
              style={dashboardStyles.logout}
            >
              Logout
            </button>
          </div>
        </header>

        <section className="welcome">
          <div>
            <span className="eyebrow">TEST MANAGEMENT WORKSPACE</span>
            <h2>Good work starts with quality.</h2>
            <p>
              Organise test cases, track execution and monitor application quality.
            </p>
          </div>
          <div className="welcome-icon">✓</div>
        </section>

        <section className="stats-grid">
          <StatCard label="Total Test Cases" value={stats.total} symbol="▤" color="blue" />
          <StatCard label="Passed" value={stats.passed} symbol="✓" color="green" />
          <StatCard label="Failed" value={stats.failed} symbol="!" color="red" />
          <StatCard label="Pending / Blocked" value={stats.pending} symbol="◷" color="orange" />
        </section>

        <section className="table-card" id="test-cases">
          <div className="table-heading">
            <div>
              <h2>Test Cases</h2>
              <p>Manage and monitor your test scenarios.</p>
            </div>
            <span className="case-count">
              {filteredCases.length} records
            </span>
          </div>

          <div className="toolbar">
            <input
              className="search-input"
              type="search"
              placeholder="Search test cases or modules..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />

            <select
              value={filter}
              onChange={event => setFilter(event.target.value)}
            >
              <option value="All">All statuses</option>
              <option value="Passed">Passed</option>
              <option value="Failed">Failed</option>
              <option value="Blocked">Blocked</option>
              <option value="Not Run">Not Run</option>
            </select>
          </div>

          {loading && <p>Loading test cases...</p>}
          {error && <p className="error-message">{error}</p>}

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>TEST CASE</th>
                  <th>MODULE</th>
                  <th>PRIORITY</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredCases.map(test => (
                  <tr key={test.id}>
                    <td>
                      <strong>{test.title}</strong>
                      <small>TC-{String(test.id).slice(-5)}</small>
                    </td>

                    <td>{test.module}</td>

                    <td>
                      <span className={`priority ${(test.priority || "Medium").toLowerCase()}`}>
                        {test.priority}
                      </span>
                    </td>

                    <td>
                      <select
                        className={`status-select ${(test.status || "Not Run").toLowerCase().replace(" ", "-")}`}
                        value={test.status}
                        onChange={event =>
                          updateStatus(test.id, event.target.value)
                        }
                        aria-label={`Status for ${test.title}`}
                      >
                        <option>Not Run</option>
                        <option>Passed</option>
                        <option>Failed</option>
                        <option>Blocked</option>
                      </select>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-button"
                          onClick={() => startEditing(test)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => deleteTestCase(test.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {!loading && !error && filteredCases.length === 0 && (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      No test cases found. Try another search or add a test case.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer>TestCaseHub · Software Quality Management</footer>
      </main>

      {showForm && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setShowForm(false);
            setEditingTest(null);
          }}
        >
          <form
            className="modal"
            onSubmit={addTestCase}
            onClick={event => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>
                  {editingTest ? "Edit Test Case" : "Create Test Case"}
                </h2>
                <p>
                  {editingTest
                    ? "Update your test scenario."
                    : "Add a new test scenario to your workspace."}
                </p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => {
                  setShowForm(false);
                  setEditingTest(null);
                }}
              >
                ×
              </button>
            </div>

            <label>
              Test Case Title
              <input
                required
                maxLength={100}
                value={form.title}
                onChange={event =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="e.g. Verify user registration"
              />
            </label>

            <label>
              Module
              <input
                required
                maxLength={60}
                value={form.module}
                onChange={event =>
                  setForm({ ...form, module: event.target.value })
                }
                placeholder="e.g. Authentication"
              />
            </label>

            <label>
              Description
              <textarea
                value={form.description}
                onChange={event =>
                  setForm({ ...form, description: event.target.value })
                }
                placeholder="Describe what needs to be tested"
                rows={2}
              />
            </label>

            <label>
              Test Steps
              <textarea
                required
                value={form.steps}
                onChange={event =>
                  setForm({ ...form, steps: event.target.value })
                }
                placeholder={"1. Open the application\n2. Enter valid details\n3. Submit the form"}
                rows={4}
              />
            </label>

            <label>
              Expected Result
              <textarea
                required
                value={form.expectedResult}
                onChange={event =>
                  setForm({ ...form, expectedResult: event.target.value })
                }
                placeholder="Describe the expected behaviour"
                rows={3}
              />
            </label>

            <label>
              Priority
              <select
                value={form.priority}
                onChange={event =>
                  setForm({ ...form, priority: event.target.value })
                }
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </label>

            <label>
              Initial Status
              <select
                value={form.status}
                onChange={event =>
                  setForm({ ...form, status: event.target.value })
                }
              >
                <option>Not Run</option>
                <option>Passed</option>
                <option>Failed</option>
                <option>Blocked</option>
              </select>
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setShowForm(false);
                  setEditingTest(null);
                }}
              >
                Cancel
              </button>

              <button type="submit" className="primary-button">
                {editingTest ? "Update Test Case" : "Save Test Case"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, symbol, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-symbol ${color}`}>{symbol}</div>
      <div>
        <p>{label}</p>
        <h2>{value}</h2>
      </div>
    </div>
  );
}

// Styles for the new login and registration screens.
const authStyles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "24px",
    background: "#080b18",
    fontFamily: "inherit",
    color: "#ffffff",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "36px",
    borderRadius: "18px",
    background: "#11172b",
    border: "1px solid #252d49",
    boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
  },
  logo: {
    width: "48px",
    height: "48px",
    borderRadius: "13px",
    background: "#7655e8",
    display: "grid",
    placeItems: "center",
    fontSize: "24px",
    fontWeight: "bold",
    marginBottom: "16px",
  },
  brand: {
    margin: "0 0 8px",
    fontSize: "27px",
    fontWeight: "700",
    color: "#ffffff",
  },
  muted: {
    color: "#a0a7c0",
    lineHeight: 1.6,
    marginBottom: "24px",
    fontSize: "14px",
  },
  tabs: {
    display: "flex",
    gap: "8px",
    padding: "5px",
    borderRadius: "10px",
    background: "#090e20",
    marginBottom: "24px",
  },
  tab: {
    flex: 1,
    padding: "11px",
    border: "none",
    borderRadius: "8px",
    background: "transparent",
    color: "#a0a7c0",
    cursor: "pointer",
    fontSize: "14px",
  },
  activeTab: {
    background: "#7655e8",
    color: "#ffffff",
  },
  label: {
    display: "block",
    marginBottom: "17px",
    color: "#dce1f1",
    fontSize: "13px",
    fontWeight: "600",
  },
  input: {
    display: "block",
    boxSizing: "border-box",
    width: "100%",
    marginTop: "8px",
    padding: "13px",
    border: "1px solid #303954",
    borderRadius: "8px",
    outline: "none",
    background: "#090e20",
    color: "#ffffff",
    fontSize: "14px",
  },
  submit: {
    width: "100%",
    padding: "14px",
    marginTop: "8px",
    border: "none",
    borderRadius: "9px",
    background: "#7655e8",
    color: "#ffffff",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
  },
  error: {
    color: "#ff8585",
    fontSize: "13px",
    lineHeight: 1.5,
  },
  footer: {
    textAlign: "center",
    color: "#a0a7c0",
    fontSize: "13px",
    marginTop: "22px",
  },
  link: {
    border: "none",
    background: "none",
    color: "#a58cff",
    cursor: "pointer",
    fontWeight: "600",
  },
  copyright: {
    textAlign: "center",
    color: "#747d9a",
    fontSize: "11px",
    marginTop: "25px",
  },
};

const dashboardStyles = {
  headerActions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
  },
  logout: {
    padding: "11px 16px",
    border: "1px solid #7655e8",
    borderRadius: "8px",
    background: "transparent",
    color: "inherit",
    cursor: "pointer",
    fontWeight: "600",
  },
};

export default App;
