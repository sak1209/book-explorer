const axios = require('axios');
const cheerio = require('cheerio');
const mysql = require('mysql2/promise');

const BASE_URL = 'https://books.toscrape.com/catalogue/page-';

async function scrapePage(pageNum) {
  const url = `${BASE_URL}${pageNum}.html`;
  const { data } = await axios.get(url);
  const $ = cheerio.load(data);
  const books = [];

  $('.product_pod').each((i, el) => {
    const title = $(el).find('h3 a').attr('title');
    const price = $(el).find('.price_color').text().replace('£', '');
    const availability = $(el).find('.availability').text().trim();
    const ratingClass = $(el).find('.star-rating').attr('class');
    const rating = ratingClass.replace('star-rating', '').trim();
    const detailUrl = 'https://books.toscrape.com/catalogue/' + $(el).find('h3 a').attr('href');
    const thumbnail = 'https://books.toscrape.com/' + $(el).find('img').attr('src').replace('../', '');

    books.push({
      title,
      price: parseFloat(price),
      availability,
      rating,
      detailUrl,
      thumbnail,
    });
  });

  return books;
}

async function scrapeAll() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'your_mysql_user',
    password: 'your_mysql_password',
    database: 'bookexplorer',
  });

  // Clear existing data
  await connection.execute('DELETE FROM books');

  let page = 1;
  let totalBooks = 0;

  while (true) {
    try {
      const books = await scrapePage(page);
      if (books.length === 0) break;

      for (const book of books) {
        await connection.execute(
          `INSERT INTO books (title, price, availability, rating, detail_url, thumbnail_url)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [book.title, book.price, book.availability, book.rating, book.detailUrl, book.thumbnail]
        );
      }

      totalBooks += books.length;
      console.log(`Page ${page} scraped, ${books.length} books added.`);
      page++;
    } catch (err) {
      console.error('Error scraping page', page, err);
      break;
    }
  }

  console.log(`Scraping complete. Total books added: ${totalBooks}`);
  await connection.end();
}

scrapeAll();