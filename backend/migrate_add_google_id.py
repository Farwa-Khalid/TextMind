
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "neuropredict.db")


def migrate():
    if not os.path.exists(DB_PATH):
        print(f" Database not found at {DB_PATH}")
        return

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("PRAGMA table_info(users)")
    columns = [row[1] for row in cursor.fetchall()]

    if "google_id" in columns:
        print(" Column 'google_id' already exists. Nothing to do.")
        conn.close()
        return

    print("Adding 'google_id' column to users table...")
    cursor.execute("ALTER TABLE users ADD COLUMN google_id VARCHAR(255)")
    cursor.execute(
        "CREATE UNIQUE INDEX IF NOT EXISTS ix_users_google_id ON users(google_id)"
    )
    conn.commit()
    print(" Done. Users table now has 'google_id' column.")
    conn.close()


if __name__ == "__main__":
    migrate()