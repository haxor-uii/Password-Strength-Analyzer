# Password Strength Analyzer

A web application that helps users test password strength and check if passwords have been compromised in data breaches.

## Features

- **Real-time Strength Analysis**: Instant feedback as you type
- **Breach Detection**: Check against HaveIBeenPwned database
- **Visual Feedback**: Color-coded strength bar and requirement checklist
- **Privacy-Focused**: Uses k-anonymity model for breach checking
- **Educational**: Security tips and recommendations

## Tech Stack

- **Backend**: Flask (Python)
- **Frontend**: HTML, CSS, JavaScript
- **API**: HaveIBeenPwned Pwned Passwords API

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the application:
   ```bash
   python app.py
   ```
4. Open browser to `http://localhost:5000`

## How It Works

### Password Strength
- Analyzes length, character diversity
- Scores 0-100 with categories (Weak/Medium/Strong/Very Strong)
- Real-time feedback as you type

### Breach Check
- Uses HaveIBeenPwned API with k-anonymity
- Password never sent directly to external API
- SHA-1 hash prefix sent for privacy
- Shows occurrence count if found in breaches

## Security & Privacy

- Passwords never stored or logged
- HTTPS recommended for production
- k-anonymity model protects user privacy
- Only hash prefix sent to external API

## Usage

1. Enter a password in the input field
2. View real-time strength analysis
3. Click "Check for Breaches" to verify against breach database
4. Follow recommendations for compromised passwords

## License

MIT License