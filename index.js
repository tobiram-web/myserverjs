import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();

/* ===== НАСТРОЙКИ ===== */
const BOT_TOKEN = process.env.BOT_TOKEN;
const PORT = process.env.PORT || 3000;

/* ===== MIDDLEWARE ===== */
app.use(cors());
app.use(express.json());

/* ===== ПРОВЕРКА ===== */
app.get('/', (req, res) => {
  res.send('OK: Telegram Stars Backend работает');
});

/* ===== СОЗДАНИЕ ИНВОЙСА ===== */
app.post('/create-invoice', async (req, res) => {
  try {
    console.log('📥 BODY:', req.body);

    const { title, description, payload, price } = req.body;

    if (!title || !payload || !price) {
      return res.status(400).json({
        ok: false,
        error: 'Missing required fields'
      });
    }

    const tgRes = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/createInvoiceLink`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          payload,
          currency: 'XTR',
          prices: [
            { label: title, amount: price }
          ]
        })
      }
    );

    const data = await tgRes.json();
    console.log('📤 TG RESPONSE:', data);

    if (!data.ok) {
      return res.status(400).json(data);
    }

    res.json({ link: data.result });

  } catch (err) {
    console.error('🔥 ERROR:', err);
    res.status(500).json({ ok: false, error: 'Server error' });
  }
});

/* ===== START ===== */
app.listen(PORT, () => {
  console.log(`🚀 Server started on port ${PORT}`);
});
