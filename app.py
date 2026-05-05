from flask import Flask, render_template, jsonify
import json

app = Flask(__name__)

def load_content():
    with open("content.json", "r", encoding="utf-8") as f:
        return json.load(f)

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/content")
def get_content():
    data = load_content()
    return jsonify(data)

if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000, use_reloader=False)
