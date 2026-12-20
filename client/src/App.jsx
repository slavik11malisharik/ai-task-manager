import React, { useCallback, useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const STATUSES = [
  { value: 'new', label: 'Новая' },
  { value: 'in_progress', label: 'В работе' },
  { value: 'done', label: 'Выполнена' },
];

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Произошла ошибка запроса');
  return data;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      setError('');
      const data = await request('/tasks');
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) return;

    try {
      setSaving(true);
      setError('');
      await request('/tasks', {
        method: 'POST',
        body: JSON.stringify({ title, description }),
      });
      setTitle('');
      setDescription('');
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(id, status) {
    try {
      setError('');
      await request(`/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(id) {
    if (!window.confirm('Удалить эту задачу?')) return;
    try {
      setError('');
      await request(`/tasks/${id}`, { method: 'DELETE' });
      setTasks((current) => current.filter((task) => task.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  function formatDate(value) {
    return new Date(value).toLocaleString('ru-RU', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  }

  return (
    <main className="page">
      <header className="header">
        <div>
          <div className="eyebrow">ПЛАНИРУЙ • ДЕЛАЙ • ДОСТИГАЙ</div>
          <h1>Мои задачи<span>.</span></h1>
          <p>Простой менеджер задач на React и Node.js</p>
        </div>
        <div className="counter">
          <strong>{tasks.length}</strong>
          <span>всего задач</span>
        </div>
      </header>

      <section className="panel form-panel">
        <div className="section-heading">
          <div className="section-icon">＋</div>
          <div>
            <h2>Новая задача</h2>
            <p>Добавьте то, что нужно сделать</p>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <label>
            Название
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Например, изучить React"
              maxLength={255}
              required
            />
          </label>
          <label>
            Описание
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Дополнительная информация..."
              rows={3}
            />
          </label>
          <button className="primary-button" type="submit" disabled={saving || !title.trim()}>
            {saving ? 'Добавление...' : 'Добавить задачу'}
          </button>
        </form>
      </section>

      <section className="tasks-section">
        <div className="tasks-heading">
          <div>
            <h2>Список задач</h2>
            <p>Управляйте текущими делами</p>
          </div>
          <button className="refresh-button" onClick={loadTasks} type="button" title="Обновить список">
            ↻ Обновить
          </button>
        </div>

        {error && <div className="alert" role="alert">{error}</div>}

        <div className="panel table-panel">
          {loading ? (
            <div className="empty-state">Загрузка задач...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">☷</div>
              <strong>Пока задач нет</strong>
              <span>Создайте первую задачу с помощью формы выше.</span>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Задача</th>
                    <th>Статус</th>
                    <th>Дата создания</th>
                    <th aria-label="Действия"></th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td className="task-cell">
                        <strong>{task.title}</strong>
                        {task.description && <span>{task.description}</span>}
                      </td>
                      <td>
                        <select
                          className={`status-select status-${task.status}`}
                          value={task.status}
                          onChange={(event) => changeStatus(task.id, event.target.value)}
                          aria-label={`Статус задачи ${task.title}`}
                        >
                          {STATUSES.map((status) => (
                            <option key={status.value} value={status.value}>{status.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="date-cell">{formatDate(task.created_at)}</td>
                      <td>
                        <button className="delete-button" onClick={() => deleteTask(task.id)} type="button">
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
      <footer>Task Manager <span>·</span> Учебный проект</footer>
    </main>
  );
}
