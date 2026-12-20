"""Export all rows from PostgreSQL tasks table to tasks.csv."""

import csv
import os
from pathlib import Path

import psycopg2
from psycopg2.extras import RealDictCursor


ROOT = Path(__file__).resolve().parents[1]
ENV_FILE = ROOT / "server" / ".env"
OUTPUT_FILE = ROOT / "tasks.csv"


def load_env_file(path: Path) -> None:
    """Load KEY=VALUE pairs from server/.env without an extra dependency."""
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def main() -> None:
    load_env_file(ENV_FILE)

    connection = psycopg2.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5432"),
        dbname=os.getenv("DB_NAME", "task_manager"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", ""),
    )

    try:
        with connection.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                """
                SELECT id, title, description, status, created_at
                FROM tasks
                ORDER BY created_at DESC
                """
            )
            tasks = cursor.fetchall()

        fieldnames = ["id", "title", "description", "status", "created_at"]
        with OUTPUT_FILE.open("w", newline="", encoding="utf-8-sig") as csv_file:
            writer = csv.DictWriter(csv_file, fieldnames=fieldnames)
            writer.writeheader()
            for task in tasks:
                row = dict(task)
                row["created_at"] = row["created_at"].isoformat() if row["created_at"] else ""
                writer.writerow(row)

        print(f"Экспорт завершён. Записано задач: {len(tasks)}")
        print(f"CSV-файл: {OUTPUT_FILE}")
    finally:
        connection.close()


if __name__ == "__main__":
    try:
        main()
    except psycopg2.Error as error:
        raise SystemExit(f"Ошибка подключения или запроса к PostgreSQL: {error}") from error
