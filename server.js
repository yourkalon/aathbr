import express from 'express';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

const API_KEY = 'sk_tzIuIbEx726kD8uL';

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// API route
app.get('/api/clicks', async (req, res) => {
  const { linkId } = req.query;
  if (!linkId) return res.status(400).json({ error: 'Missing linkId' });

  try {
    const response = await axios.get(`https://api-v2.short.io/statistics/link/${linkId}`, {
      params: { period: 'total' },
      headers: { accept: '*/*', authorization: API_KEY }
    });

    const data = response.data;
    const humanClicks = data.humanClicks || 0;
    const countries = (data.country || []).map(c => ({ ...c, score: c.humanScore || c.score }));

    res.json({ humanClicks, countries });
  } catch (err) {
    res.status(500).json({ error: err.response?.data || err.message });
  }
});

// Correct fallback for frontend routing
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, () => console.log(`✅ Server running at http://localhost:${port}`));
