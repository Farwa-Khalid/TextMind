import sqlite3

conn = sqlite3.connect("neuropredict.db")
cursor = conn.cursor()

print("===== TABLES =====")
tables = cursor.execute(
    "SELECT name FROM sqlite_master WHERE type='table'"
).fetchall()
print(tables)

print("\n===== USERS TABLE STRUCTURE =====")
try:
    structure = cursor.execute("PRAGMA table_info(users)").fetchall()
    print(structure)
except Exception as e:
    print(e)

print("\n===== USERS DATA =====")
try:
    users = cursor.execute("SELECT * FROM users").fetchall()
    print(users)
except Exception as e:
    print(e)

conn.close()