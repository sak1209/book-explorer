const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
const port = 3000;

app.use(express.json()); // 👈 POST request body parse karne ke liye

// Setup MySQL connection pool
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'sakshi',
  database: 'bookexplorer',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Route for fetching books
app.post('/api/books', async (req, res) => {
  try {
    const {
      search,
      rating,
      priceMin,
      priceMax,
      inStock,
      page = 1,
      limit = 10
    } = req.body;

    const limitNum = parseInt(limit) || 10;
    const pageNum = parseInt(page) || 1;
    const offsetNum = (pageNum - 1) * limitNum;

    let conditions = [];
    let params = [];

    if (search) {
      conditions.push('title LIKE ?');
      params.push(`%${search}%`);
    }

    if (rating && rating !== 'All Ratings') {
      conditions.push('rating = ?');
      params.push(rating);
    }

    if (priceMin) {
      conditions.push('price >= ?');
      params.push(parseFloat(priceMin));
    }
    if (priceMax) {
      conditions.push('price <= ?');
      params.push(parseFloat(priceMax));
    }

    if (inStock === 'true') {
      conditions.push('availability LIKE ?');
      params.push('%In stock%');
    } else if (inStock === 'false') {
      conditions.push('availability NOT LIKE ?');
      params.push('%In stock%');
    }

    const whereClause = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const query = `SELECT * FROM books ${whereClause} LIMIT ${limitNum} OFFSET ${offsetNum}`;
    const [books] = await pool.execute(query, params);

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM books ${whereClause}`,
      params
    );

    res.json({
      page: pageNum,
      limit: limitNum,
      total: countResult[0].total,
      books,
    });
  } catch (err) {
    console.error('Error in POST /api/books:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
