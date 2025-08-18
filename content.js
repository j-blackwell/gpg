// Configuration - can be customized via popup
let config = {
  minReactions: 3,
  requireLinkOrImage: true,
  enabled: true
};

// Load configuration from storage
// browser.storage.sync.get(['blogFilterConfig']).then(result => {
//   if (result.blogFilterConfig) {
//     config = { ...config, ...result.blogFilterConfig };
//   }
//   if (config.enabled) {
filterPosts();
// Re-run filter when new content is loaded (for dynamic sites)
observeChanges();
//   }
// });

function filterPosts() {
  const articles = document.querySelectorAll('article.message--post');
  articles.forEach(article => {
    if (shouldHideArticle(article)) {
      hideArticle(article);
    }
  });
}

function shouldHideArticle(article) {
  // Check reaction count
  
  const reactionCount = getReactionCount(article);
  const hasLinkOrImage = checkForLinkOrImage(article);

  // Hide if reactions are below threshold AND no links/images
  return reactionCount < config.minReactions && !hasLinkOrImage;
}

function getReactionCount(article) {
  const selector = ".reactionsBar-link";
  const element = article.querySelector(selector);
  if (element) {
    // Try to extract number from data attribute first
    const reactions = element.querySelectorAll("bdi")
    if (reactions.length < 3) {
      const dataCount = reactions.length
    } else {
      const text = element.textContent
      const regex = /and (\d+) other/i;
      const found = text.match(regex);
      if (found) {
        return parseInt(found[1]) + 3
      } else {
        return 3
      }
    }
  }
  
  // If no reaction count found, assume 0
  return 0;
}

function checkForLinkOrImage(article) {
  // Check for images
  const post = article.querySelector("article.message-body");
  const images = post.querySelectorAll('img');
  if (images.length > 0) {
    // Filter out tiny images (likely icons/avatars)
    for (const img of images) {
      const width = img.naturalWidth || img.width || 0;
      const height = img.naturalHeight || img.height || 0;
      if (width > 50 && height > 50) {
        return true;
      }
    }
  }
  
  // Check for links (excluding internal navigation and those in blockquotes)
  const links = post.querySelectorAll(".link--external");
  if (links) {
    // Filter out links that are inside blockquote elements
    const validLinks = Array.from(links).filter(link => {
      return !link.closest('blockquote');
    });
    return validLinks.length > 0;
  }
  
  return false;
}

function hideArticle(article) {
  // Add a class for styling and create a placeholder
  article.classList.add('blog-filter-hidden');
  article.style.display = 'none';
  
  // Create a placeholder element
  const placeholder = document.createElement('div');
  placeholder.className = 'blog-filter-placeholder';
  placeholder.style.cssText = `
    padding: 10px;
    margin: 10px 0;
    background-color: #f5f5f5;
    border: 1px solid #ddd;
    border-radius: 4px;
    color: #666;
    font-size: 14px;
    text-align: center;
    cursor: pointer;
  `;
  
  const reactionCount = getReactionCount(article);
  const hasContent = checkForLinkOrImage(article);
  
  placeholder.innerHTML = `
    <span>Post filtered (${reactionCount} reactions, ${hasContent ? 'has' : 'no'} media/links)</span>
    <button style="margin-left: 10px; padding: 2px 8px; font-size: 12px;">Show</button>
  `;
  
  // Add click handler to show the post
  placeholder.addEventListener('click', () => {
    article.style.display = '';
    placeholder.remove();
  });
  
  article.parentNode.insertBefore(placeholder, article);
}

function observeChanges() {
  const observer = new MutationObserver((mutations) => {
    let shouldRefilter = false;
    
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            if (node.tagName === 'ARTICLE' || node.querySelector('article')) {
              shouldRefilter = true;
              break;
            }
          }
        }
      }
    });
    
    if (shouldRefilter) {
      setTimeout(filterPosts, 500); // Delay to allow content to fully load
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Listen for configuration changes
browser.storage.onChanged.addListener((changes) => {
  if (changes.blogFilterConfig) {
    config = { ...config, ...changes.blogFilterConfig.newValue };
    
    if (config.enabled) {
      // Re-show all hidden posts first
      document.querySelectorAll('.blog-filter-hidden').forEach(article => {
        article.style.display = '';
        article.classList.remove('blog-filter-hidden');
      });
      document.querySelectorAll('.blog-filter-placeholder').forEach(placeholder => {
        placeholder.remove();
      });
      
      // Apply new filter
      filterPosts();
    } else {
      // Show all posts if disabled
      document.querySelectorAll('.blog-filter-hidden').forEach(article => {
        article.style.display = '';
        article.classList.remove('blog-filter-hidden');
      });
      document.querySelectorAll('.blog-filter-placeholder').forEach(placeholder => {
        placeholder.remove();
      });
    }
  }
});
