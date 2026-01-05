/* ShopyFlow main script */
(function () {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Render packages from content
  if (window.SHOPYFLOW && Array.isArray(window.SHOPYFLOW.packages)) {
    const container = document.getElementById('packages');
    if (container) {
      window.SHOPYFLOW.packages.forEach(pkg => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
          <h3>${pkg.name}</h3>
          <div class=\"price\">${pkg.price}</div>
          <div class=\"turnaround\">${pkg.turnaround}</div>
          <ul>${pkg.features.map(f => `<li>${f}</li>`).join('')}</ul>
          <div class=\"actions\">
            <a class=\"btn btn-secondary\" href=\"#book\">Ask a question</a>
            <a class=\"btn btn-primary\" target=\"_blank\" rel=\"noopener\" href=\"${pkg.checkout || '#'}\">Order now</a>
          </div>
        `;
        container.appendChild(card);
      });
    }
  }

  // Render portfolio items
  if (window.SHOPYFLOW && Array.isArray(window.SHOPYFLOW.portfolio)) {
    const grid = document.getElementById('portfolioGrid');
    if (grid) {
      window.SHOPYFLOW.portfolio.forEach(item => {
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.innerHTML = `
          <img src=\"${item.image}\" alt=\"${item.title}\">
          <div class=\"tile-body\">
            <h4>${item.title}</h4>
            <p>${item.description}</p>
          </div>
          <div class=\"tile-actions\">
            ${item.link ? `<a class=\"btn btn-secondary\" target=\"_blank\" rel=\"noopener\" href=\"${item.link}\">View</a>` : ''}
          </div>
        `;
        grid.appendChild(tile);
      });
    }
  }

  // Render testimonials
  if (window.SHOPYFLOW && Array.isArray(window.SHOPYFLOW.testimonials)) {
    const grid = document.getElementById('testimonialsGrid');
    if (grid) {
      window.SHOPYFLOW.testimonials.forEach(t => {
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.innerHTML = `
          <div class=\"tile-body\">
            <p>“${t.quote}”</p>
            <div class=\"muted\">— ${t.author}, ${t.role}</div>
          </div>
        `;
        grid.appendChild(tile);
      });
    }
  }

  // Contact form status (optional progressive enhancement)
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');
  if (form && statusEl) {
    form.addEventListener('submit', async (e) => {
      statusEl.textContent = 'Sending…';
    });
  }
})();
