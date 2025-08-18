// Load current settings
document.addEventListener('DOMContentLoaded', () => {
  browser.storage.sync.get(['blogFilterConfig']).then(result => {
    const config = result.blogFilterConfig || {
      enabled: true,
      minReactions: 3,
      requireLinkOrImage: true
    };
    
    document.getElementById('enabled').checked = config.enabled;
    document.getElementById('minReactions').value = config.minReactions;
    document.getElementById('requireContent').checked = config.requireLinkOrImage;
  });
});

// Save settings
document.getElementById('save').addEventListener('click', () => {
  const config = {
    enabled: document.getElementById('enabled').checked,
    minReactions: parseInt(document.getElementById('minReactions').value),
    requireLinkOrImage: document.getElementById('requireContent').checked
  };
  
  browser.storage.sync.set({ blogFilterConfig: config }).then(() => {
    const status = document.getElementById('status');
    status.textContent = 'Settings saved!';
    status.className = 'status success';
    
    setTimeout(() => {
      status.textContent = '';
      status.className = 'status';
    }, 2000);
  });
});

// Refresh current page
document.getElementById('refresh').addEventListener('click', () => {
  browser.tabs.query({ active: true, currentWindow: true }).then(tabs => {
    browser.tabs.reload(tabs[0].id);
    window.close();
  });
});
