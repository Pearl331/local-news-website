import React from 'react';

function Footer({ categories, setSelectedCategory, setSelectedArticle }) {
  
  const currentUrl = encodeURIComponent(window.location.href);
  
  const handleCategoryClick = (slug) => {
    if (setSelectedArticle) setSelectedArticle(null);
    setSelectedCategory(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  
  const handleStaticPage = async (slug) => {
    try {
      const res = await fetch(`http://localhost:3000/api/page/${slug}`);
      const data = await res.json();
      
      setSelectedArticle({
        title: data.title,
        content: data.content,
        isStatic: true, 
        image_url: null, 
        author: "NewsHub Official",
        created_at: new Date().toISOString()
      });
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error("Error loading page:", err);
    }
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <div className="footer-logo-flex">
              <div className="logo-icon">N</div>
              <span className="footer-logo-text">NewsHub Live</span>
            </div>
            <p className="footer-tagline">Providing trusted global news and real-time updates since 2026.</p>
            
            <div className="social-stack">
              <a 
                href={`https://api.whatsapp.com/send?text=Check out this news: ${currentUrl}`} 
                target="_blank" 
                rel="noreferrer" 
                className="social-pill wa"
              >
                WhatsApp
              </a>
              <a 
                href={`https://www.facebook.com/sharer/sharer.php?u=${currentUrl}`} 
                target="_blank" 
                rel="noreferrer" 
                className="social-pill fb"
              >
                Facebook
              </a>
            </div>
          </div>

          <div className="footer-links-grid">
            <div className="link-group">
              <h4>News Categories</h4>
              <button onClick={() => handleCategoryClick(null)}>Latest Feed</button>
              {categories.slice(0, 4).map(cat => (
                <button key={cat.id} onClick={() => handleCategoryClick(cat.slug)}>{cat.name}</button>
              ))}
            </div>
            <div className="link-group">
              <h4>Our Company</h4>
              <button onClick={() => handleStaticPage('about')}>About Us</button>
              <button onClick={() => handleStaticPage('privacy')}>Privacy Policy</button>
              <button onClick={() => handleStaticPage('contact')}>Contact Us</button>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 NewsHub Live. All Rights Reserved. Designed by Aqsa.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;