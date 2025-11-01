from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import requests
import hashlib

app = Flask(__name__)
CORS(app, origins="*")
app.config['DEBUG'] = True


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/api/check-breach', methods=['POST'])
def check_breach():
    # Extract and validate password
    data = request.get_json()

    if not data or 'password' not in data:
        return jsonify({"error": "Password is required"}), 400

    password = data.get('password')

    if not password or password == '':
        return jsonify({"error": "Password is required"}), 400

    if len(password) > 256:
        return jsonify({"error": "Password too long"}), 400

    # Hash the password
    sha1_hash = hashlib.sha1(password.encode('utf-8')).hexdigest().upper()

    # Prepare for k-anonymity check
    prefix = sha1_hash[:5]
    suffix = sha1_hash[5:]

    # Call HIBP API
    try:
        url = f"https://api.pwnedpasswords.com/range/{prefix}"
        response = requests.get(url, timeout=10)

        # Handle HIBP API errors
        if response.status_code == 429:
            retry_after = response.headers.get('Retry-After', 2)
            return jsonify({
                "error": "Too many requests. Please wait before trying again.",
                "retry": True,
                "retry_after": int(retry_after)
            }), 429

        if response.status_code >= 500:
            print(f"HIBP API server error: {response.status_code}")
            return jsonify({
                "error": "Breach check service temporarily unavailable",
                "retry": True
            }), 503

        response.raise_for_status()

        # Parse HIBP response
        lines = response.text.strip().split('\n')

        for line in lines:
            parts = line.split(':')
            if len(parts) == 2:
                hash_suffix, count = parts
                if hash_suffix.upper() == suffix:
                    # Password is compromised
                    return jsonify({
                        "status": "compromised",
                        "message": "Warning! This password has been exposed in data breaches.",
                        "occurrences": int(count),
                        "recommendation": "Do not use this password. Choose a different one immediately."
                    }), 200

        # Password is safe
        return jsonify({
            "status": "safe",
            "message": "Good news! This password has not been found in any known data breaches.",
            "occurrences": 0
        }), 200

    except requests.Timeout:
        print("HIBP API timeout")
        return jsonify({
            "error": "Breach check service temporarily unavailable",
            "retry": True
        }), 503

    except requests.RequestException as e:
        print(f"HIBP API request error: {e}")
        return jsonify({
            "error": "Breach check service temporarily unavailable",
            "retry": True
        }), 503

    except Exception as e:
        print(f"Unexpected error: {e}")
        return jsonify({
            "error": "An unexpected error occurred"
        }), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
