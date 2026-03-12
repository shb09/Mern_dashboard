import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../hooks/useApi';

const STATUS_COLORS = { todo: '#f59e0b', 'in-progress': '#3b82f6', completed: '#10b981' };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [newProject, setNewProject] = useState('');
  const [newTask, setNewTask] = useState({ title: '', status: 'todo' });

  useEffect(() => { fetchProjects(); }, []);
  useEffect(() => { if (selectedProject) fetchTasks(selectedProject._id); }, [selectedProject]);

  const fetchProjects = async () => {
    const res = await api.get('/projects');
    setProjects(res.data);
    if (res.data.length > 0 && !selectedProject) setSelectedProject(res.data[0]);
  };

  const fetchTasks = async (projectId) => {
    const res = await api.get(`/tasks?projectId=${projectId}`);
    setTasks(res.data);
  };

  const createProject = async () => {
    if (!newProject.trim()) return;
    const res = await api.post('/projects', { title: newProject });
    setProjects([res.data, ...projects]);
    setSelectedProject(res.data);
    setNewProject('');
  };

  const createTask = async () => {
    if (!newTask.title.trim() || !selectedProject) return;
    const res = await api.post('/tasks', { ...newTask, project: selectedProject._id });
    setTasks([res.data, ...tasks]);
    setNewTask({ title: '', status: 'todo' });
  };

  const updateTaskStatus = async (taskId, status) => {
    await api.put(`/tasks/${taskId}`, { status });
    setTasks(tasks.map(t => t._id === taskId ? { ...t, status } : t));
  };

  const deleteTask = async (taskId) => {
    await api.delete(`/tasks/${taskId}`);
    setTasks(tasks.filter(t => t._id !== taskId));
  };

  const deleteProject = async (projectId) => {
    await api.delete(`/projects/${projectId}`);
    const remaining = projects.filter(p => p._id !== projectId);
    setProjects(remaining);
    setSelectedProject(remaining[0] || null);
    setTasks([]);
  };

  const completedCount = tasks.filter(t => t.status === 'completed').length;

  return (
    <div style={styles.page}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <h2 style={styles.logo}>Dashboard</h2>
        <p style={styles.userInfo}>👋 {user?.name}</p>

        <h4 style={styles.sideLabel}>Projects</h4>
        <div style={styles.newProjectRow}>
          <input style={styles.sideInput} placeholder="New project..." value={newProject}
            onChange={e => setNewProject(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && createProject()} />
          <button style={styles.addBtn} onClick={createProject}>+</button>
        </div>
        <ul style={styles.projectList}>
          {projects.map(p => (
            <li key={p._id} style={{ ...styles.projectItem, background: selectedProject?._id === p._id ? '#4f46e5' : 'transparent', color: selectedProject?._id === p._id ? '#fff' : '#ccc' }}
              onClick={() => setSelectedProject(p)}>
              <span style={{ flex: 1 }}>{p.title}</span>
              <span onClick={e => { e.stopPropagation(); deleteProject(p._id); }} style={styles.delBtn}>✕</span>
            </li>
          ))}
        </ul>

        <button style={styles.logoutBtn} onClick={logout}>Logout</button>
      </aside>

      {/* Main */}
      <main style={styles.main}>
        {selectedProject ? (
          <>
            <div style={styles.header}>
              <div>
                <h2 style={styles.projectTitle}>{selectedProject.title}</h2>
                <p style={{ color: '#6b7280', margin: 0 }}>{completedCount}/{tasks.length} tasks completed</p>
              </div>
            </div>

            {/* Progress bar */}
            <div style={styles.progressBg}>
              <div style={{ ...styles.progressFill, width: tasks.length ? `${(completedCount / tasks.length) * 100}%` : '0%' }} />
            </div>

            {/* Add task */}
            <div style={styles.taskForm}>
              <input style={styles.taskInput} placeholder="New task title..."
                value={newTask.title} onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && createTask()} />
              <select style={styles.select} value={newTask.status} onChange={e => setNewTask({ ...newTask, status: e.target.value })}>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <button style={styles.createBtn} onClick={createTask}>Add Task</button>
            </div>

            {/* Task list */}
            <div style={styles.taskList}>
              {tasks.length === 0 && <p style={{ color: '#9ca3af' }}>No tasks yet. Add one above.</p>}
              {tasks.map(task => (
                <div key={task._id} style={styles.taskCard}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontWeight: 500, textDecoration: task.status === 'completed' ? 'line-through' : 'none', color: task.status === 'completed' ? '#9ca3af' : '#1f2937' }}>{task.title}</p>
                  </div>
                  <select style={{ ...styles.statusBadge, background: STATUS_COLORS[task.status] }}
                    value={task.status} onChange={e => updateTaskStatus(task._id, e.target.value)}>
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button style={styles.taskDel} onClick={() => deleteTask(task._id)}>✕</button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={styles.empty}>
            <h3>No projects yet</h3>
            <p>Create your first project from the sidebar.</p>
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  page: { display: 'flex', height: '100vh', fontFamily: 'Inter, sans-serif' },
  sidebar: { width: 240, background: '#1a1a2e', color: '#fff', padding: '24px 16px', display: 'flex', flexDirection: 'column' },
  logo: { margin: '0 0 4px', fontSize: 20, color: '#a5b4fc' },
  userInfo: { fontSize: 13, color: '#9ca3af', marginBottom: 24 },
  sideLabel: { fontSize: 11, textTransform: 'uppercase', color: '#6b7280', margin: '0 0 8px' },
  newProjectRow: { display: 'flex', gap: 6, marginBottom: 10 },
  sideInput: { flex: 1, padding: '6px 8px', borderRadius: 4, border: '1px solid #374151', background: '#111827', color: '#fff', fontSize: 13 },
  addBtn: { padding: '6px 10px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 16 },
  projectList: { listStyle: 'none', padding: 0, margin: 0, flex: 1, overflowY: 'auto' },
  projectItem: { padding: '8px 10px', borderRadius: 6, cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', marginBottom: 4 },
  delBtn: { opacity: 0.6, fontSize: 11, cursor: 'pointer' },
  logoutBtn: { marginTop: 'auto', padding: '8px', background: '#374151', color: '#9ca3af', border: 'none', borderRadius: 6, cursor: 'pointer' },
  main: { flex: 1, padding: 32, overflowY: 'auto', background: '#f9fafb' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  projectTitle: { margin: 0, color: '#1a1a2e', fontSize: 24 },
  progressBg: { height: 8, background: '#e5e7eb', borderRadius: 4, marginBottom: 24 },
  progressFill: { height: '100%', background: '#4f46e5', borderRadius: 4, transition: 'width 0.3s' },
  taskForm: { display: 'flex', gap: 10, marginBottom: 20 },
  taskInput: { flex: 1, padding: '10px 12px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 14 },
  select: { padding: '10px 8px', borderRadius: 6, border: '1px solid #d1d5db', fontSize: 14, background: '#fff' },
  createBtn: { padding: '10px 18px', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: 600 },
  taskList: { display: 'flex', flexDirection: 'column', gap: 10 },
  taskCard: { display: 'flex', alignItems: 'center', gap: 12, background: '#fff', padding: '12px 16px', borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statusBadge: { padding: '4px 8px', borderRadius: 12, color: '#fff', border: 'none', fontSize: 12, cursor: 'pointer', fontWeight: 600 },
  taskDel: { background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', fontSize: 14 },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#6b7280' },
};
