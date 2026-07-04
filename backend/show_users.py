import sqlite3

conn = sqlite3.connect("neuropredict.db")
c = conn.cursor()

rows = c.execute("""
SELECT id,
       name,
       email,
       password_hash
FROM users
""").fetchall()

for row in rows:
    print(row)