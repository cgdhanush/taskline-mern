import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from '../components/TaskForm.jsx';
describe('Task form', () => {
  it('creates a trimmed task with an optional null date', async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    render(<TaskForm onSave={save} onClose={vi.fn()} />);
    await userEvent.type(
      screen.getByLabelText(/Task title/),
      '  Ship release  ',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Create task' }));
    expect(save).toHaveBeenCalledWith({
      title: 'Ship release',
      description: '',
      status: 'todo',
      priority: 'medium',
      dueDate: null,
    });
  });
  it('retains input and displays server errors after a failed save', async () => {
    render(
      <TaskForm
        onSave={vi.fn().mockRejectedValue(new Error('Database unavailable'))}
        onClose={vi.fn()}
      />,
    );
    await userEvent.type(
      screen.getByLabelText(/Task title/),
      'Keep this draft',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Create task' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Database unavailable',
    );
    expect(screen.getByLabelText(/Task title/)).toHaveValue('Keep this draft');
    expect(screen.getByRole('button', { name: 'Create task' })).toBeEnabled();
  });
  it('rejects a whitespace-only title', async () => {
    const save = vi.fn();
    render(<TaskForm onSave={save} onClose={vi.fn()} />);
    await userEvent.type(screen.getByLabelText(/Task title/), '   ');
    await userEvent.click(screen.getByRole('button', { name: 'Create task' }));
    expect(screen.getByRole('alert')).toHaveTextContent('A task needs a title');
    expect(save).not.toHaveBeenCalled();
  });
  it('prepopulates an existing task and preserves its values', async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    render(
      <TaskForm
        task={{
          title: 'Existing task',
          description: 'Context',
          status: 'done',
          priority: 'high',
          dueDate: '2027-02-05',
        }}
        onSave={save}
        onClose={vi.fn()}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(save).toHaveBeenCalledWith({
      title: 'Existing task',
      description: 'Context',
      status: 'done',
      priority: 'high',
      dueDate: '2027-02-05',
    });
  });
});
