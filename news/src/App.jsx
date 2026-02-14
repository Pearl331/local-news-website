import { useState, useEffect } from 'react';
import './index.css';
import Footer from './Footer';

const API_URL = 'http://localhost:3000/api';
const isAdminPage = window.location.pathname === '/admin';

function NewsWebsite() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  
  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then(res => res.json())
      .then(data => setCategories(data))
      .catch(err => console.error(err));
  }, []);


  useEffect(() => {
    const fetchLiveNews = async () => {
      if (selectedArticle?.isStatic) return; 

      setLoading(true);
      try {
        let url = `${API_URL}/external-news`;
        
        if (searchQuery.length > 2) {
          url += `?category=${searchQuery}`; 
        } else if (selectedCategory) {
          url += `?category=${selectedCategory}`;
        } else {
          url += `?category=general`;
        }

        const res = await fetch(url);
        const data = await res.json();
        
        const formatted = data.map((item, index) => ({
          id: `${index}-${Date.now()}`,
          title: item.title,
          content: item.content || item.description || "Full content is available at the source link below.",
          excerpt: item.description,
          image_url: item.urlToImage || 'https://via.placeholder.com/600x400?text=NewsHub',
          author: item.author || 'News Desk',
          category_name: selectedCategory ? selectedCategory.toUpperCase() : 'LATEST',
          created_at: item.publishedAt,
          source_url: item.url,
          isStatic: false 
        }));
        setArticles(formatted);
      } catch (err) { 
        console.error("Fetch Error:", err); 
      } finally { 
        setLoading(false); 
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchLiveNews();
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [selectedCategory, searchQuery, selectedArticle?.isStatic]);

  const formatDate = (ds) => {
    if (!ds) return "Recent";
    return new Date(ds).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleNavigation = (slug) => {
    setSelectedArticle(null);
    setSelectedCategory(slug);
    setSearchQuery("");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="site-wrapper">
      <header className="header">
        <div className="container header-flex">
          <div className="header-left" onClick={() => handleNavigation(null)} style={{cursor: 'pointer'}}>
            <div className="logo-icon">N</div>
            <span className="logo-text">NewsHub Live</span>
          </div>
          <div className="search-container">
            <input 
              type="text" 
              placeholder="Search e.g. 'Cricket', 'AI', 'Politics'..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedArticle(null);
              }}
              className="search-input"
            />
          </div>
        </div>
      </header>

      <div className="container main-content">
        {selectedArticle ? (
          <article className="article-page animate-fade-in">
            <button className="back-btn" onClick={() => setSelectedArticle(null)}>← Back to Feed</button>
            <h1 className="article-page-title">{selectedArticle.title}</h1>
            
          
            {!selectedArticle.isStatic && (
              <p className="article-page-meta">By {selectedArticle.author} • {formatDate(selectedArticle.created_at)}</p>
            )}
            
        
            {selectedArticle.image_url && !selectedArticle.isStatic && (
              <img src={selectedArticle.image_url} alt="news" className="article-main-img" />
            )}
            
            <div className="article-page-content">
          
              <p style={{ whiteSpace: 'pre-wrap', color: '#334155' }}>
                {selectedArticle.content}
              </p>
              
              {!selectedArticle.isStatic && selectedArticle.source_url && (
                <div className="source-box">
                  <a href={selectedArticle.source_url} target="_blank" rel="noreferrer" className="read-more-link">
                    Read Full Coverage at Source →
                  </a>
                </div>
              )}
            </div>
          </article>
        ) : (
          <>
            <div className="categories">
              <button className={`category-btn ${!selectedCategory && !searchQuery ? 'active' : ''}`} onClick={() => handleNavigation(null)}>All News</button>
              {categories.map(cat => (
                <button key={cat.id} className={`category-btn ${selectedCategory === cat.slug ? 'active' : ''}`} onClick={() => handleNavigation(cat.slug)}>{cat.name}</button>
              ))}
            </div>
            
            <h2 className="section-title">
              {searchQuery ? `Searching for: "${searchQuery}"` : (selectedCategory ? `${selectedCategory.toUpperCase()} NEWS` : "Top Headlines")}
            </h2>
            
            {loading ? <div className="loading-spinner">Searching for latest updates...</div> : (
              <div className="news-grid">
                {articles.length > 0 ? (
                  articles.map((article) => (
                    <div key={article.id} className="article-card" onClick={() => {setSelectedArticle(article); window.scrollTo(0,0);}}>
                      <div className="card-img-wrapper">
                        <img src={article.image_url} alt={article.title} />
                      </div>
                      <div className="article-card-body">
                        <h3 className="article-card-title">{article.title}</h3>
                        <p className="article-card-excerpt">{article.excerpt?.substring(0, 90)}...</p>
                        <span className="article-card-date">{formatDate(article.created_at)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-results">
                    <h3>No news found for "{searchQuery}"</h3>
                    <p>Try searching for something else or check your spelling.</p>
                    <button onClick={() => setSearchQuery("")} className="category-btn active">Clear Search</button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
      <Footer categories={categories} setSelectedCategory={handleNavigation} setSelectedArticle={setSelectedArticle} />
    </div>
  );
}

function AdminPanel() {
  return (
    <div className="admin-placeholder">
      <h1>Admin Dashboard</h1>
      <a href="/" className="submit-btn">Return to Site</a>
    </div>
  );
}

function App() { return isAdminPage ? <AdminPanel /> : <NewsWebsite />; }
export default App;