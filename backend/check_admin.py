import sqlite3

conn = sqlite3.connect("neuropredict.db")
cursor = conn.cursor()

# Check if admins table exists
tables = cursor.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()
print("Tables:", [t[0] for t in tables])

# Check if admins table has data
try:
    admins = cursor.execute("SELECT * FROM admins").fetchall()
    print("Admins in database:", admins)
except:
    print("Admins table doesn't exist")

conn.close()