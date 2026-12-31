import { CalendarDays, Pencil, Trash2, AlignLeft } from 'lucide-react';
export default function TaskCard({ task, onEdit, onDelete, onStatus, busy }) {
  const overdue =
    task.dueDate &&
    task.status !== 'done' &&
    task.dueDate < new Date().toISOString().slice(0, 10);
  const dateLabel = task.dueDate
    ? new Intl.DateTimeFormat('en', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(`${task.dueDate}T00:00:00Z`))
    : 'No due date';
  return (
    <article
      className={`task-card ${task.status === 'done' ? 'completed' : ''}`}
    >
      <div className="card-top">
        <span className={`priority ${task.priority}`}>
          <span />
          {task.priority}
        </span>
        <div className="card-actions">
          <button
            className="icon-button"
            disabled={busy}
            aria-label={`Edit ${task.title}`}
            onClick={() => onEdit(task)}
          >
            <Pencil size={15} />
          </button>
          <button
            className="icon-button delete-button"
            disabled={busy}
            aria-label={`Delete ${task.title}`}
            onClick={() => onDelete(task)}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
      <h3>{task.title}</h3>
      {task.description && (
        <p className="task-description">{task.description}</p>
      )}
      <div className="card-meta">
        <span className={overdue ? 'overdue' : ''}>
          <CalendarDays size={14} />
          {dateLabel}
          {overdue && ' · overdue'}
        </span>
        {task.description && (
          <AlignLeft size={15} aria-label="Has description" />
        )}
      </div>
      <div className="card-footer">
        <label className="sr-only" htmlFor={`status-${task._id}`}>
          Status for {task.title}
        </label>
        <select
          id={`status-${task._id}`}
          value={task.status}
          disabled={busy}
          onChange={(event) => onStatus(task, event.target.value)}
        >
          <option value="todo">○ To do</option>
          <option value="in-progress">◐ In progress</option>
          <option value="done">✓ Done</option>
        </select>
        <span className="task-reference">
          TL-{task._id.slice(-4).toUpperCase()}
        </span>
      </div>
    </article>
  );
}
