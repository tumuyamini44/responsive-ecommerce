
from flask import Flask, render_template, request, jsonify
import sqlite3
import json
from datetime import datetime

app = Flask(__name__)

def create_database():
    conn = sqlite3.connect("shop.db")
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            email TEXT NOT NULL,
            items TEXT NOT NULL,
            total REAL NOT NULL,
            order_date TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/place-order", methods=["POST"])
def place_order():
    data = request.get_json()

    if not data:
        return jsonify({"success": False, "message": "Invalid order."}), 400

    name = data.get("name", "").strip()
    email = data.get("email", "").strip()
    items = data.get("items", [])
    total = data.get("total", 0)

    if not name or not email or not isinstance(items, list) or not items:
        return jsonify({"success": False, "message": "Please provide valid order details."}), 400

    try:
        total = float(total)
        if total <= 0:
            raise ValueError()
    except (ValueError, TypeError):
        return jsonify({"success": False, "message": "Invalid order total."}), 400

    conn = sqlite3.connect("shop.db")
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO orders (customer_name, email, items, total, order_date)
        VALUES (?, ?, ?, ?, ?)
    """, (name, email, json.dumps(items), total, datetime.now().isoformat()))

    conn.commit()
    conn.close()

    return jsonify({
        "success": True,
        "message": "Your order has been placed successfully!"
    })

if __name__ == "__main__":
    create_database()
    app.run(debug=True)
