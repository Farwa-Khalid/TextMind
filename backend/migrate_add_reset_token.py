
import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "neuropredict.db")


def migrate():
    if not os.path.exists(DB_PATH):
        print(f" Database not found at {DB_PATH}")
        return

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("PRAGMA table_info(users)")
    cols = [r[1] for r in cur.fetchall()]

    if "reset_token" not in cols:
        cur.execute("ALTER TABLE users ADD COLUMN reset_token VARCHAR(255)")
        cur.execute("CREATE INDEX IF NOT EXISTS ix_users_reset_token ON users(reset_token)")
        print(" Added reset_token")
    else:
        print(" reset_token already exists")

    if "reset_token_expires" not in cols:
        cur.execute("ALTER TABLE users ADD COLUMN reset_token_expires DATETIME")
        print(" Added reset_token_expires")
    else:
        print("  reset_token_expires already exists")

    conn.commit()
    conn.close()
    print("Done.")


if __name__ == "__main__":
    migrate()