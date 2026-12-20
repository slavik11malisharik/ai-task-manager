const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./db');

const app = express();
const PORT = Number(process.env.PORT || 5000);
const VALID_STATUSES = ['new', 'in_progress', 'done'];

app.use(cors());
app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: 'Database connection failed' });
  }
});

// Получение списка задач
app.get('/tasks', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, title, description, status, created_at FROM tasks ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('GET /tasks:', error.message);
    res.status(500).json({ error: 'Не удалось получить задачи' });
  }
});

// Создание задачи
app.post('/tasks', async (req, res) => {
  const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
  const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';

  if (!title) {
    return res.status(400).json({ error: 'Название задачи обязательно' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO tasks (title, description)
       VALUES ($1, $2)
       RETURNING id, title, description, status, created_at`,
      [title, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('POST /tasks:', error.message);
    res.status(500).json({ error: 'Не удалось создать задачу' });
  }
});

// Изменение статуса задачи
app.put('/tasks/:id', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  const { status } = req.body;

  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Некорректный ID задачи' });
  }
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Статус должен быть new, in_progress или done' });
  }

  try {
    const result = await pool.query(
      `UPDATE tasks SET status = $1
       WHERE id = $2
       RETURNING id, title, description, status, created_at`,
      [status, id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('PUT /tasks/:id:', error.message);
    res.status(500).json({ error: 'Не удалось изменить статус задачи' });
  }
});

// Удаление задачи
app.delete('/tasks/:id', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'Некорректный ID задачи' });
  }

  try {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }
    res.json({ message: 'Задача удалена', id });
  } catch (error) {
    console.error('DELETE /tasks/:id:', error.message);
    res.status(500).json({ error: 'Не удалось удалить задачу' });
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`Task Manager API запущен: http://localhost:${PORT}`);
});
