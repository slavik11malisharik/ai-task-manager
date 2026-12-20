# AI Task Manager — уровень Junior

Веб-приложение для создания, просмотра, изменения статуса и удаления задач.
В проекте используется React + JavaScript, Node.js + Express, PostgreSQL и Python для экспорта задач в CSV.

> На уровне Junior приложение реализует обычный Task Manager. AI-функции в этом задании не требуются; название проекта сохранено по условию практики.

## Возможности

- Создание задачи с названием и описанием.
- Просмотр всех задач в таблице.
- Изменение статуса: `new`, `in_progress`, `done`.
- Удаление задачи.
- Экспорт всех задач из PostgreSQL в `tasks.csv` с помощью Python.

## Структура проекта

```text
ai-task-manager/
├── client/                 # React-интерфейс
│   ├── index.html
│   ├── package.json
│   └── src/
│       ├── App.jsx         # Форма, таблица и взаимодействие с API
│       ├── main.jsx        # Точка входа React
│       └── style.css       # Стили интерфейса
├── server/                 # Node.js REST API
│   ├── package.json
│   ├── .env.example        # Пример настроек PostgreSQL
│   ├── db.js               # Подключение к PostgreSQL
│   └── index.js            # Маршруты /tasks
├── database/
│   └── schema.sql          # Создание таблицы tasks
├── python/
│   ├── requirements.txt    # Зависимости Python
│   └── export_tasks.py     # Экспорт задач в CSV
├── .gitignore
└── package.json            # Общие команды проекта
```

## Требования

- Node.js 18 или новее
- npm
- PostgreSQL 14 или новее
- Python 3.9 или новее
- Git (для публикации проекта на GitHub)

## 1. Создание базы данных

Откройте PostgreSQL (например, через pgAdmin или psql) и создайте базу:

```sql
CREATE DATABASE task_manager;
```

Затем выполните SQL из файла `database/schema.sql` внутри базы `task_manager`.

Через `psql` это можно сделать так:

```bash
psql -U postgres -d task_manager -f database/schema.sql
```

## 2. Настройка Backend

Перейдите в папку `server` и создайте файл `.env` на основе `.env.example`.

```bash
cd server
```

Пример содержимого `.env`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_manager
DB_USER=postgres
DB_PASSWORD=ваш_пароль
```

Укажите пароль своего пользователя PostgreSQL. Не публикуйте `.env` на GitHub.

Установите зависимости и запустите сервер:

```bash
npm install
npm run dev
```

API будет доступно по адресу `http://localhost:5000`.

Проверка:

```bash
curl http://localhost:5000/health
curl http://localhost:5000/tasks
```

## 3. Запуск Frontend

Откройте второй терминал из корня проекта:

```bash
cd client
npm install
npm run dev
```

Откройте адрес, который покажет Vite (обычно `http://localhost:5173`).

## 4. Запуск всего проекта одной командой

Из корневой папки проекта:

```bash
npm install
npm run install:all
npm run dev
```

Frontend: `http://localhost:5173`  
Backend: `http://localhost:5000`

## 5. Проверка REST API

Создать задачу:

```bash
curl -X POST http://localhost:5000/tasks \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Изучить React\",\"description\":\"Пройти базовый курс\"}"
```

Получить список:

```bash
curl http://localhost:5000/tasks
```

Изменить статус (замените `1` на ID существующей задачи):

```bash
curl -X PUT http://localhost:5000/tasks/1 \
  -H "Content-Type: application/json" \
  -d "{\"status\":\"in_progress\"}"
```

Удалить задачу:

```bash
curl -X DELETE http://localhost:5000/tasks/1
```

## 6. Экспорт задач в CSV через Python

Установите Python-зависимости:

```bash
cd python
python -m venv .venv
```

Windows:

```bash
.venv\\Scripts\\activate
```

Linux/macOS:

```bash
source .venv/bin/activate
```

Установите пакеты:

```bash
pip install -r requirements.txt
```

Переменные подключения можно задать в `server/.env`. Скрипт автоматически читает этот файл. Запуск из корня проекта:

```bash
python python/export_tasks.py
```

После успешного выполнения файл `tasks.csv` появится в корне проекта. При необходимости можно переопределить параметры подключения переменными окружения `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.


## Запуск через Docker Desktop (рекомендуемый способ)

1. Установите и запустите **Docker Desktop**.
2. Откройте терминал в корневой папке проекта (там, где находится `docker-compose.yml`).
3. При необходимости задайте пароль базы данных в `.env` в корне проекта. Можно оставить пароль по умолчанию `postgres` для локальной учебной работы:

```env
DB_PASSWORD=postgres
```

4. Соберите образы и запустите все три контейнера:

```bash
docker compose up --build -d
```

5. Откройте приложение:

- Frontend: `http://localhost:8080`
- Backend health check: `http://localhost:8080/api/health`

В Docker Desktop в разделе **Containers** появится группа `ai-task-manager` с контейнерами frontend, backend и db.

Полезные команды:

```bash
# Посмотреть состояние контейнеров
docker compose ps

# Посмотреть логи всех сервисов
docker compose logs -f

# Посмотреть логи конкретного сервиса
docker compose logs -f backend

# Остановить контейнеры, сохранив данные PostgreSQL
docker compose down

# Остановить контейнеры и удалить том базы данных (все задачи будут удалены!)
docker compose down -v
```

PostgreSQL доступен с компьютера на `localhost:5432`. В Docker-сети backend подключается к базе по имени сервиса `db`. Таблица создаётся автоматически при первом создании пустого тома благодаря `database/schema.sql`.

> Если вы меняли `database/schema.sql` после первого запуска, обычный `docker compose up` не выполнит его повторно. Для чистого повторного создания базы используйте `docker compose down -v`, затем `docker compose up --build -d` (это удалит сохранённые задачи).

### Экспорт CSV при запущенном Docker

Python-скрипт запускается на компьютере. Для подключения к опубликованному порту PostgreSQL временно задайте параметры:

Windows PowerShell:

```powershell
$env:DB_HOST="localhost"
$env:DB_PORT="5432"
$env:DB_NAME="task_manager"
$env:DB_USER="postgres"
$env:DB_PASSWORD="postgres"
pip install -r python/requirements.txt
python python/export_tasks.py
```

Linux/macOS:

```bash
DB_HOST=localhost DB_PORT=5432 DB_NAME=task_manager DB_USER=postgres DB_PASSWORD=postgres pip install -r python/requirements.txt
DB_HOST=localhost DB_PORT=5432 DB_NAME=task_manager DB_USER=postgres DB_PASSWORD=postgres python python/export_tasks.py
```

## Публикация на GitHub

Из корня проекта:

```bash
git init
git add .
git commit -m "Create Task Manager application"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГИН/ai-task-manager.git
git push -u origin main
```

Перед публикацией проверьте, что файл `server/.env` не добавлен в Git. В репозитории должен находиться только `server/.env.example`.

## Краткое описание API

| Метод | URL | Назначение |
|---|---|---|
| POST | `/tasks` | Создать задачу |
| GET | `/tasks` | Получить все задачи |
| PUT | `/tasks/:id` | Изменить статус задачи |
| DELETE | `/tasks/:id` | Удалить задачу |
| GET | `/health` | Проверить работу сервера |

Допустимые статусы: `new`, `in_progress`, `done`.


## История из 10 Git-коммитов

В репозитории подготовлена последовательная история из 10 отдельных коммитов. Чтобы отправить её в свой GitHub-репозиторий:

1. Создайте на GitHub пустой репозиторий `ai-task-manager` (не добавляйте README, .gitignore или лицензию).
2. В корне распакованного проекта выполните:

```bash
git remote add origin https://github.com/ВАШ_ЛОГИН/ai-task-manager.git
git push -u origin main
```

Если GitHub попросит авторизацию, войдите через браузер или используйте Personal Access Token вместо пароля. Не публикуйте токен и `.env`.
