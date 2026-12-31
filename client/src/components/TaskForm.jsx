import { useState } from 'react';
import Dialog from './Dialog.jsx';
export default function TaskForm({ task, initialStatus, onSave, onClose }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
    status: task?.status || initialStatus || 'todo',
    dueDate: task?.dueDate || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const change = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });
  async function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('A task needs a title.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSave({
        ...form,
        title: form.title.trim(),
        dueDate: form.dueDate || null,
      });
    } catch (error) {
      setError(error.message);
      setBusy(false);
    }
  }
  return (
    <Dialog
      title={task ? 'Edit task' : 'A little plan, a big step'}
      onClose={onClose}
      busy={busy}
    >
      <p className="muted form-intro">
        {task
          ? 'Keep the details up to date.'
          : 'Give your next piece of work a place to start.'}
      </p>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <label>
            Task title <span className="required">*</span>
            <input
              name="title"
              value={form.title}
              onChange={change}
              placeholder="What needs to get done?"
              maxLength={120}
              required
              autoFocus
            />
          </label>
          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={change}
              placeholder="Add a little context…"
              rows={4}
              maxLength={2000}
            />
          </label>
          <div className="form-grid">
            <label>
              Priority
              <select name="priority" value={form.priority} onChange={change}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label>
              Status
              <select name="status" value={form.status} onChange={change}>
                <option value="todo">To do</option>
                <option value="in-progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>
          </div>
          <label>
            Due date <span className="optional">(optional, UTC)</span>
            <input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={change}
              min="0001-01-01"
              max="9999-12-31"
            />
          </label>
        </fieldset>
        {error && (
          <p className="inline-error" role="alert">
            {error}
          </p>
        )}
        <footer className="dialog-actions">
          <button
            type="button"
            className="button secondary"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="button primary" disabled={busy}>
            {busy ? 'Saving…' : task ? 'Save changes' : 'Create task'}
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
