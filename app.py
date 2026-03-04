from flask import Flask, render_template, request, jsonify
import random

app = Flask(__name__)

actions = ['U', 'D', 'L', 'R']
dr = {'U': -1, 'D': 1, 'L': 0, 'R': 0}
dc = {'U': 0, 'D': 0, 'L': -1, 'R': 1}

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/evaluate", methods=["POST"])
def evaluate():
    data = request.json
    n = data.get('n', 5)
    start = data.get('start', [0, 0])
    end = data.get('end', [n-1, n-1])
    obstacles = data.get('obstacles', [])
    
    policy = [['' for _ in range(n)] for _ in range(n)]
    values = [[0.0 for _ in range(n)] for _ in range(n)]
    
    obs_set = set(tuple(o) for o in obstacles)
    end_pos = tuple(end)
    
    # Initialize random policy
    for r in range(n):
        for c in range(n):
            if (r, c) == end_pos or (r, c) in obs_set:
                continue
            policy[r][c] = random.choice(actions)
            
    # Iterative policy evaluation
    gamma = 0.9
    reward = -1.0
    theta = 1e-4
    
    while True:
        delta = 0
        new_values = [[values[r][c] for c in range(n)] for r in range(n)]
        
        for r in range(n):
            for c in range(n):
                if (r, c) == end_pos or (r, c) in obs_set:
                    continue
                
                a = policy[r][c]
                nr = r + dr[a]
                nc = c + dc[a]
                
                # Check bounds and obstacles
                if nr < 0 or nr >= n or nc < 0 or nc >= n or (nr, nc) in obs_set:
                    nr, nc = r, c # stay in current state
                    
                v = values[r][c]
                next_v = values[nr][nc]
                new_values[r][c] = reward + gamma * next_v
                delta = max(delta, abs(v - new_values[r][c]))
                
        values = new_values
        if delta < theta:
            break
            
    # Return formatted values
    formatted_values = []
    for r in range(n):
        row_vals = []
        for c in range(n):
            if (r, c) == end_pos:
                row_vals.append("0.00")
            elif (r, c) in obs_set:
                row_vals.append("")
            else:
                row_vals.append(f"{values[r][c]:.2f}")
        formatted_values.append(row_vals)

    return jsonify({
        "policy": policy,
        "values": formatted_values
    })

if __name__ == "__main__":
    app.run(debug=True, port=5000)
