import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Plus,
  Search,
  LayoutDashboard,
  ArrowUpRight,
  CircleCheck,
  Clock3,
  Layers,
  CalendarClock,
  SlidersHorizontal,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Sprout,
} from 'lucide-react';
import { api } from './api.js';
import TaskForm from './components/TaskForm.jsx';
import TaskCard from './components/TaskCard.jsx';
import Dialog from './components/Dialog.jsx';
const columns = [
  { id: 'todo', label: 'To do', hint: 'A fresh starting point' },
  { id: 'in-progress', label: 'In progress', hint: 'Good things in motion' },
  { id: 'done', label: 'Done', hint: 'One step further' },
];
export default function App() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({
    data: [],
    meta: { total: 0, pages: 1 },
  });
  const [summary, setSummary] = useState({
    total: 0,
    inProgress: 0,
    done: 0,
    overdue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const saveController = useRef(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(
      () =>
        controller.abort(new DOMException('Request timed out', 'TimeoutError')),
      15000,
    );
    setLoading(true);
    setError('');
    const params = {
      page,
      ...(query && { search: query }),
      ...(priority && { priority }),
      ...(status && { status }),
    };
    Promise.all([
      api.list(params, controller.signal),
      api.summary(controller.signal),
    ])
      .then(([tasks, stats]) => {
        if (controller.signal.aborted) return;
        if (page > tasks.meta.pages) {
          setPage(tasks.meta.pages);
          return;
        }
        setResult(tasks);
        setSummary(stats.data);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setError(error.message);
      })
      .finally(() => {
        clearTimeout(timeout);
        if (
          !controller.signal.aborted ||
          controller.signal.reason?.name === 'TimeoutError'
        )
          setLoading(false);
      });
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query, priority, status, page, revision]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  const refresh = (message) => {
    setRevision((value) => value + 1);
    setNotice(message);
  };
  async function save(task) {
    const controller = new AbortController();
    saveController.current?.abort();
    saveController.current = controller;
    try {
      if (editor.task)
        await api.update(editor.task._id, task, controller.signal);
      else await api.create(task, controller.signal);
      if (controller.signal.aborted) return;
      setEditor(null);
      setPage(1);
      refresh(
        editor.task ? 'Task updated.' : 'Task created. A good place to start.',
      );
    } finally {
      if (saveController.current === controller) saveController.current = null;
    }
  }
  const closeEditor = () => {
    saveController.current?.abort();
    saveController.current = null;
    setEditor(null);
  };
  async function move(task, nextStatus) {
    setBusy(true);
    setError('');
    try {
      await api.update(task._id, { status: nextStatus });
      refresh(
        nextStatus === 'done' ? 'Another one done. Nice work!' : 'Task moved.',
      );
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    setDeleteError('');
    try {
      await api.remove(deleting._id);
      setDeleting(null);
      refresh('Task deleted.');
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setBusy(false);
    }
  }
  const progress = summary.total
    ? Math.round((summary.done / summary.total) * 100)
    : 0;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="Taskline home">
          <span className="brand-mark">
            <Check size={23} strokeWidth={3} />
          </span>
          taskline<span className="brand-dot">.</span>
        </a>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <div className="workspace-name">
          <span className="workspace-avatar">S</span>
          <div>
            Studio workspace<small>Small steps. Shared progress.</small>
          </div>
        </div>
        <nav aria-label="Main navigation">
          <a className="nav-item active" href="/" aria-current="page">
            <LayoutDashboard size={18} />
            Task board<span>{summary.total}</span>
          </a>
        </nav>
        <div className="sidebar-note">
          <Sprout size={27} />
          <h3>Make room for focus.</h3>
          <p>Big ideas get done one small task at a time.</p>
          <div className="note-line" />
        </div>
        <div className="workspace-footer">
          <span className="presence-dot" />
          Shared team workspace
        </div>
      </aside>
      <main id="main-content">
        <header className="topbar">
          <span>
            Workspace <span className="breadcrumb-divider">/</span>{' '}
            <strong>Task board</strong>
          </span>
          <span className="today">
            {new Intl.DateTimeFormat('en', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            }).format(new Date())}
          </span>
        </header>
        <div className="main-content">
          <section className="page-heading">
            <div>
              <div className="eyebrow">A LITTLE CLARITY GOES A LONG WAY</div>
              <h1>
                Your work, in focus<span>.</span>
              </h1>
              <p>A shared space to plan, make progress, and get things done.</p>
            </div>
            <button className="button primary" onClick={() => setEditor({})}>
              <Plus size={18} />
              New task
            </button>
          </section>
          <section className="stats-grid" aria-label="Workspace summary">
            <Stat
              label="Total tasks"
              value={summary.total}
              icon={Layers}
              note="Across your workspace"
            />
            <Stat
              label="In progress"
              value={summary.inProgress}
              icon={Clock3}
              note="Moving things forward"
              tone="amber"
            />
            <Stat
              label="Completed"
              value={summary.done}
              icon={CircleCheck}
              note={`${progress}% of all tasks`}
              tone="green"
            />
            <Stat
              label="Overdue"
              value={summary.overdue}
              icon={CalendarClock}
              note="Could use a little attention"
              tone="rose"
            />
          </section>
          <section className="board-section" aria-labelledby="board-title">
            <div className="board-heading">
              <div className="board-title">
                <h2 id="board-title">Task board</h2>
                <span>{result.meta.total} tasks</span>
              </div>
              <div className="board-note">
                <span className="presence-dot" />
                One task at a time
              </div>
            </div>
            <div className="toolbar">
              <div className="search-field">
                <Search size={18} />
                <label htmlFor="search" className="sr-only">
                  Search tasks
                </label>
                <input
                  id="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  maxLength={100}
                  placeholder="Search tasks…"
                />
              </div>
              <div className="filters">
                <SlidersHorizontal size={16} />
                <label className="sr-only" htmlFor="priority-filter">
                  Filter by priority
                </label>
                <select
                  id="priority-filter"
                  value={priority}
                  onChange={(event) => {
                    setPriority(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All priorities</option>
                  <option value="high">High priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="low">Low priority</option>
                </select>
                <label className="sr-only" htmlFor="status-filter">
                  Filter by status
                </label>
                <select
                  id="status-filter"
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All statuses</option>
                  {columns.map((column) => (
                    <option key={column.id} value={column.id}>
                      {column.label}
                    </option>
                  ))}
                </select>
                <button
                  className="icon-button"
                  aria-label="Refresh tasks"
                  disabled={loading}
                  onClick={() => setRevision((value) => value + 1)}
                >
                  <RefreshCw size={17} />
                </button>
              </div>
            </div>
            {error && (
              <div role="alert" className="error-banner">
                <span>{error}</span>
                <button
                  className="button secondary"
                  onClick={() => setRevision((value) => value + 1)}
                >
                  Retry
                </button>
              </div>
            )}
            {loading ? (
              <div className="loading-state" role="status">
                <span className="spinner" />
                Getting your workspace ready…
              </div>
            ) : (
              <div className="board" aria-label="Task columns">
                {columns
                  .filter((column) => !status || status === column.id)
                  .map((column) => {
                    const tasks = result.data.filter(
                      (task) => task.status === column.id,
                    );
                    return (
                      <section
                        className={`column ${column.id}`}
                        key={column.id}
                        aria-label={column.label}
                      >
                        <header className="column-header">
                          <div>
                            <span className="status-dot" />
                            <h3>{column.label}</h3>
                            <span className="column-count">{tasks.length}</span>
                          </div>
                          <button
                            className="icon-button"
                            aria-label={`Add task to ${column.label}`}
                            onClick={() =>
                              setEditor({ initialStatus: column.id })
                            }
                          >
                            <Plus size={18} />
                          </button>
                        </header>
                        <p className="column-hint">{column.hint}</p>
                        <div className="card-stack">
                          {tasks.map((task) => (
                            <TaskCard
                              key={task._id}
                              task={task}
                              onEdit={(task) => setEditor({ task })}
                              onDelete={(task) => {
                                setDeleteError('');
                                setDeleting(task);
                              }}
                              onStatus={move}
                              busy={busy}
                            />
                          ))}
                          {tasks.length === 0 && (
                            <div className="empty-column">
                              <span>
                                {column.id === 'done' ? (
                                  <Check size={22} />
                                ) : (
                                  <Layers size={22} />
                                )}
                              </span>
                              <p>
                                {query || priority || status
                                  ? 'No matching tasks here.'
                                  : column.id === 'done'
                                    ? 'Your next little victory goes here.'
                                    : 'A little space for what’s next.'}
                              </p>
                            </div>
                          )}
                        </div>
                        <button
                          className="add-task"
                          onClick={() =>
                            setEditor({ initialStatus: column.id })
                          }
                        >
                          <Plus size={15} />
                          Add task
                        </button>
                      </section>
                    );
                  })}
              </div>
            )}
            <footer className="board-footer">
              <span>Thoughtfully planned. Steadily done.</span>
              <div className="pagination">
                <button
                  className="icon-button"
                  aria-label="Previous page"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((value) => value - 1)}
                >
                  <ArrowLeft size={16} />
                </button>
                <span>
                  Page {page} of {result.meta.pages}
                </span>
                <button
                  className="icon-button"
                  aria-label="Next page"
                  disabled={page >= result.meta.pages || loading}
                  onClick={() => setPage((value) => value + 1)}
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </footer>
          </section>
          <div className="bottom-caption">
            <span>LESS NOISE. MORE MOMENTUM.</span>
            <span>
              Built for the way small teams work <ArrowUpRight size={13} />
            </span>
          </div>
        </div>
      </main>
      {editor && (
        <TaskForm
          task={editor.task}
          initialStatus={editor.initialStatus}
          onSave={save}
          onClose={closeEditor}
        />
      )}
      {deleting && (
        <Dialog
          title="Delete this task?"
          onClose={() => setDeleting(null)}
          busy={busy}
        >
          <p className="delete-copy">
            “{deleting.title}” will be permanently removed. This cannot be
            undone.
          </p>
          {deleteError && (
            <p className="inline-error" role="alert">
              {deleteError}
            </p>
          )}
          <footer className="dialog-actions">
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => setDeleting(null)}
            >
              Keep task
            </button>
            <button className="button danger" disabled={busy} onClick={remove}>
              {busy ? 'Deleting…' : 'Delete task'}
            </button>
          </footer>
        </Dialog>
      )}
      {notice && (
        <div className="toast" role="status">
          <CircleCheck size={18} />
          {notice}
        </div>
      )}
    </div>
  );
}
function Stat({ label, value, icon: Icon, note, tone = 'neutral' }) {
  return (
    <article className={`stat-card ${tone}`}>
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon">
          <Icon size={18} />
        </span>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}
