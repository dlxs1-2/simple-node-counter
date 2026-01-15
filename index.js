const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// INDUSTRIAL RULE: Data MUST be stored in /app/data to survive the shift
const DATA_DIR = '/app/data';
const COUNTER_FILE = path.join(DATA_DIR, 'counter.txt');

// Ensure directory exists (Defensive coding)
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helper to read counter
const getCounter = () => {
    try {
        if (fs.existsSync(COUNTER_FILE)) {
            return parseInt(fs.readFileSync(COUNTER_FILE, 'utf8')) || 0;
        }
    } catch (e) { console.error("Read error", e); }
    return 0;
};

// Helper to save counter
const saveCounter = (val) => {
    fs.writeFileSync(COUNTER_FILE, val.toString(), 'utf8');
};

app.get('/', (req, res) => {
    const current = getCounter();
    const next = current + 1;
    saveCounter(next);

    res.send(`
        <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
            <h1>🚀 Shift Persistence Test</h1>
            <p>This data is stored in <code>${COUNTER_FILE}</code></p>
            <div style="font-size: 48px; font-weight: bold; color: #228be6;">
                Counter: ${next}
            </div>
            <p>Refresh the page to increment. Trigger a migration and see if it stays!</p>
            <hr/>
            <small>Current Host: ${process.env.HOSTNAME || 'unknown'}</small>
        </div>
    `);
});

// Health check for the Proxy
app.get('/health', (req, res) => res.status(200).send('OK'));

app.listen(PORT, '0.0.0.0', () => {
    console.log(`📡 Test server active on port ${PORT}`);
    console.log(`💾 Persisting to: ${COUNTER_FILE}`);
});
