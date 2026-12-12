
import React, { useEffect, useState } from "react";

import {
  CalendarDays,
  Users,
  ChartNoAxesCombined,
  Bell,
  Download,
  Check
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";


// ==========================================
// REUSABLE MODAL FORM
// ==========================================

function ModalForm({ title, fields, onClose, onSave }) {
  const [values, setValues] = useState(
    Object.fromEntries(
      fields.map(field => [
        field.name,
        field.options ? field.options[0].value : ""
      ])
    )
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (name, value) => {
    setValues(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");

    try {
      await onSave(values);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to create teammate."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <form className="modal-card" onSubmit={handleSubmit}>

        <div className="modal-head">
          <h3>{title}</h3>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            ×
          </button>
        </div>

        {fields.map(field => (
          <label className="field" key={field.name}>
            {field.label}

            {field.options ? (
              <select
                value={values[field.name]}
                onChange={e =>
                  handleChange(field.name, e.target.value)
                }
                required={field.required}
              >
                {field.options.map(option => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.type || "text"}
                value={values[field.name]}
                onChange={e =>
                  handleChange(field.name, e.target.value)
                }
                placeholder={field.placeholder || ""}
                required={field.required}
                minLength={
                  field.name === "password" ? 8 : undefined
                }
              />
            )}
          </label>
        ))}

        {error && (
          <p className="error">{error}</p>
        )}

        <div className="modal-actions">

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn-primary"
            disabled={saving}
          >
            {saving ? "Creating..." : "Create teammate"}
          </button>

        </div>

      </form>
    </div>
  );
}


// ==========================================
// TEAM MANAGEMENT PAGE
// ==========================================

export function Team() {

  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [modal, setModal] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [u, p, t] = await Promise.all([
        api.get("/users"),
        api.get("/projects"),
        api.get("/tasks")
      ]);

      setUsers(u.data);
      setProjects(p.data);
      setTasks(t.data);

      setError("");
    } catch (err) {
      setError(
        "Unable to load team. Check your backend connection."
      );
      throw err;
    }
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const fields = [
    {
      name: "name",
      label: "Full name",
      required: true
    },
    {
      name: "email",
      label: "Email address",
      type: "email",
      required: true
    },
    {
      name: "password",
      label: "Temporary password (8+ characters)",
      type: "password",
      required: true
    },
    {
      name: "role",
      label: "Role",
      options: [
        {
          value: "Team Member",
          label: "Team Member"
        },
        {
          value: "Project Manager",
          label: "Project Manager"
        }
      ]
    }
  ];

  const create = async data => {
    await api.post("/users", data);
    await load();
  };

  return (
    <>
      <div className="page-heading">

        <div>
          <div className="eyebrow">
            WORKSPACE / PEOPLE
          </div>

          <h1>Your team</h1>

          <p>
            Create teammate accounts and connect them to projects.
          </p>
        </div>

        {["Admin", "Project Manager"].includes(user?.role) && (
          <button
            className="btn-primary"
            onClick={() => setModal(true)}
          >
            <Users size={16} />
            Add teammate
          </button>
        )}

      </div>

      {error && (
        <p className="error">{error}</p>
      )}

      <div className="team-grid">

        {users.map(u => {

          const joined = projects.filter(p =>
            (p.members || []).some(m =>
              (m._id || m) === u._id
            )
          );

          const openTasks = tasks.filter(t =>
            (t.assignee?._id || t.assignee) === u._id &&
            t.status !== "Completed"
          ).length;

          return (
            <div className="team-card" key={u._id}>

              <div
                className="avatar team-avatar"
                style={{
                  background: u.avatarColor || "#6658e8"
                }}
              >
                {u.name?.[0]?.toUpperCase() || "U"}
              </div>

              <h3>{u.name}</h3>

              <p>{u.email}</p>

              <span className="status-pill active">
                {u.role}
              </span>

              <div className="team-project-list">

                <b>
                  {joined.length} projects · {openTasks} open tasks
                </b>

                <small>
                  {joined.map(p => p.name).join(" · ") ||
                    "Not assigned to a project yet"}
                </small>

              </div>

            </div>
          );
        })}

      </div>

      {!users.length && !error && (
        <div className="panel empty">
          No teammates found yet.
        </div>
      )}

      {modal && (
        <ModalForm
          title="Create teammate account"
          fields={fields}
          onClose={() => setModal(false)}
          onSave={create}
        />
      )}

    </>
  );
}


// ==========================================
// CALENDAR PAGE
// ==========================================

export function Calendar() {

  const [tasks, setTasks] = useState([]);

  useEffect(() => {

    api.get("/tasks")
      .then(r => {
        setTasks(
          r.data
            .filter(t => t.dueDate)
            .sort(
              (a, b) =>
                new Date(a.dueDate) - new Date(b.dueDate)
            )
        );
      })
      .catch(console.error);

  }, []);

  return (
    <>
      <div className="page-heading">

        <div>
          <div className="eyebrow">
            WORKSPACE / SCHEDULE
          </div>

          <h1>Upcoming deadlines</h1>

          <p>
            A clear view of what’s coming up next.
          </p>
        </div>

      </div>

      <div className="panel deadline-list">

        {tasks.map(t => (

          <div className="deadline-row" key={t._id}>

            <div className="date-tile">

              <b>
                {new Date(t.dueDate).getDate()}
              </b>

              <small>
                {new Date(t.dueDate).toLocaleString("en", {
                  month: "short"
                })}
              </small>

            </div>

            <div>

              <b>{t.title}</b>

              <small>
                {t.project?.name} · {t.assignee?.name || "Unassigned"}
              </small>

            </div>

            <span
              className={`status-pill ${
                t.status.toLowerCase().replace(" ", "-")
              }`}
            >
              {t.status}
            </span>

          </div>

        ))}

        {!tasks.length && (
          <div className="empty">
            No scheduled tasks yet.
          </div>
        )}

      </div>
    </>
  );
}


// ==========================================
// REPORTS AND ANALYTICS PAGE
// ==========================================

export function Reports() {

  const [data, setData] = useState(null);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {

    api.get("/reports/summary")
      .then(r => setData(r.data))
      .catch(console.error);

    api.get("/tasks")
      .then(r => setTasks(r.data))
      .catch(console.error);

  }, []);

  const chart = [
    "To Do",
    "In Progress",
    "Review",
    "Completed"
  ].map(status => ({
    status,
    count: tasks.filter(t => t.status === status).length
  }));

  const download = async () => {

    try {

      const r = await api.get(
        "/reports/tasks.csv",
        {
          responseType: "blob"
        }
      );

      const url = URL.createObjectURL(r.data);

      const a = document.createElement("a");

      a.href = url;
      a.download = "task-report.csv";

      a.click();

      URL.revokeObjectURL(url);

    } catch (err) {
      alert("Unable to export report.");
    }
  };

  return (
    <>
      <div className="page-heading">

        <div>
          <div className="eyebrow">
            WORKSPACE / INSIGHTS
          </div>

          <h1>Reports & analytics</h1>

          <p>
            Understand progress and make informed decisions.
          </p>
        </div>

        <button
          className="btn-primary"
          onClick={download}
        >
          <Download size={17} />
          Export CSV
        </button>

      </div>

      <div className="stat-grid">

        <div className="stat-card">
          <div className="stat-label">
            Completion rate
          </div>

          <div className="stat-value">
            {data?.completion ?? 0}%
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            Active projects
          </div>

          <div className="stat-value">
            {data?.activeProjects ?? 0}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            Completed projects
          </div>

          <div className="stat-value">
            {data?.completedProjects ?? 0}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            Overdue tasks
          </div>

          <div className="stat-value">
            {data?.overdueTasks ?? 0}
          </div>
        </div>

      </div>

      <section className="panel report-chart">

        <h3>Tasks by status</h3>

        <div style={{ height: 300 }}>

          <ResponsiveContainer width="100%" height="100%">

            <BarChart data={chart}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis dataKey="status" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="count"
                fill="#6658e8"
                radius={[7, 7, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      </section>
    </>
  );
}


// ==========================================
// NOTIFICATIONS PAGE
// ==========================================

export function Notifications() {

  const [items, setItems] = useState([]);

  const load = () => {
    return api.get("/notifications")
      .then(r => setItems(r.data));
  };

  useEffect(() => {
    load().catch(console.error);
  }, []);

  const read = async id => {

    try {

      await api.patch(
        "/notifications/" + id + "/read"
      );

      await load();

    } catch (err) {
      alert("Unable to mark notification as read.");
    }
  };

  return (
    <>
      <div className="page-heading">

        <div>
          <div className="eyebrow">
            WORKSPACE / UPDATES
          </div>

          <h1>Notifications</h1>

          <p>
            Stay up to date with your team.
          </p>
        </div>

      </div>

      <div className="panel deadline-list">

        {items.map(n => (

          <div className="notification-row" key={n._id}>

            <div className="notification-icon">
              <Bell size={18} />
            </div>

            <div>

              <b>{n.message}</b>

              <small>
                {new Date(n.createdAt).toLocaleString()}
              </small>

            </div>

            {!n.read && (

              <button
                className="btn-soft"
                onClick={() => read(n._id)}
              >
                <Check size={15} />
                Mark read
              </button>

            )}

          </div>

        ))}

        {!items.length && (
          <div className="empty">
            You’re all caught up. New updates will appear here.
          </div>
        )}

      </div>
    </>
  );
}
