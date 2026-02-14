import express from 'express';
import cors from 'cors';
import initSqlJs from 'sql.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import axios from 'axios';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = 3000;
const NEWS_API_KEY = 'de99c52c24cc413e97c2ae4b521d91ba'; 

app.use(cors());
app.use(express.json());

const dbPath = path.join(__dirname, 'news.db');
let db;

function saveDatabase() {
  try {
    if (db) {
      const data = db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(dbPath, buffer);
    }
  } catch (err) {
    console.error("Database save error:", err);
  }
}

async function initDatabase() {
  const SQL = await initSqlJs();
  if (fs.existsSync(dbPath)) {
    db = new SQL.Database(fs.readFileSync(dbPath));
  } else {
    db = new SQL.Database();
  }

  db.run(`CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    name TEXT, 
    slug TEXT UNIQUE
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    title TEXT, 
    slug TEXT UNIQUE, 
    content TEXT, 
    excerpt TEXT, 
    image_url TEXT, 
    author TEXT, 
    source TEXT, 
    category_slug TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS static_pages (
    slug TEXT PRIMARY KEY, 
    title TEXT, 
    content TEXT
  )`);

  const checkCat = db.exec("SELECT COUNT(*) FROM categories");
  if (checkCat[0].values[0][0] === 0) {
    ['technology', 'sports', 'entertainment', 'business', 'health', 'science'].forEach(s => {
      db.run("INSERT INTO categories (name, slug) VALUES (?, ?)", [s.toUpperCase(), s]);
    });
  }

  const checkPages = db.exec("SELECT COUNT(*) FROM static_pages");
  if (checkPages[0].values[0][0] === 0) {
    const pages = [
      ['about', 'About NewsHub Live', 'Welcome to NewsHub Live, your premier destination for reliable and real-time news coverage. Our mission is to deliver accurate information across politics, technology, sports, and entertainment.'],
      ['privacy', 'Privacy Policy', 'Your privacy is important to us. We use cookies only to enhance your browsing experience and analyze site traffic to improve our services.'],
      ['contact', 'Contact Us', 'Have questions? Email us at: support@newshublive.com \nOffice: 4th Floor, News Plaza, Islamabad, Pakistan.']
    ];
    pages.forEach(p => {
    
      db.run("INSERT INTO static_pages (slug, title, content) VALUES (?, ?, ?)", p);
    });
  }

  saveDatabase();
}

function queryToObjects(result) {
  if (!result || !result.length) return [];
  const cols = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    cols.forEach((c, i) => obj[c] = row[i]);
    return obj;
  });
}

app.get('/api/external-news', async (req, res) => {
  const queryParam = req.query.category || 'general';
  const standardCategories = ['business', 'entertainment', 'general', 'health', 'science', 'sports', 'technology'];
  let apiUrl;
  if (standardCategories.includes(queryParam.toLowerCase())) {
    apiUrl = `https://newsapi.org/v2/top-headlines?country=us&category=${queryParam}&apiKey=${NEWS_API_KEY}`;
  } else {
    apiUrl = `https://newsapi.org/v2/everything?q=${queryParam}&sortBy=publishedAt&language=en&apiKey=${NEWS_API_KEY}`;
  }

  try {
    const response = await axios.get(apiUrl, { timeout: 10000 });
    const articles = response.data.articles.filter(a => a.title && a.title !== '[Removed]');
    res.json(articles);
  } catch (error) {
    const result = db.exec(`SELECT title, content, excerpt as description, image_url as urlToImage, author FROM articles WHERE category_slug = ? ORDER BY id DESC LIMIT 20`, [queryParam]);
    res.json(queryToObjects(result));
  }
});

app.get('/api/categories', (req, res) => {
  const result = db.exec('SELECT * FROM categories');
  res.json(queryToObjects(result));
});

app.get('/api/page/:slug', (req, res) => {
  const result = db.exec(`SELECT * FROM static_pages WHERE slug = ?`, [req.params.slug]);
  const pageData = queryToObjects(result);
  if (pageData.length > 0) {
    res.json(pageData[0]);
  } else {
    res.status(404).json({ error: "Page not found" });
  }
});

async function start() {
  await initDatabase();
  app.listen(PORT, () => console.log(`🚀 Server on http://localhost:${PORT}`));
}
start();