// ============================================
// DOM Elements
// ============================================
const searchInput = document.getElementById('searchInput');
const tabsList = document.getElementById('tabsList');
const tabCountSpan = document.getElementById('tabCount');

// ============================================
// Global State
// ============================================
let allTabs = [];        // All open tabs
let currentFilter = '';  // Current search query

// ============================================
// Helper Functions
// ============================================

// Escape HTML to prevent XSS
const escapeHtml = (text) => {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

// Escape regex special characters
const escapeRegex = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// Get favicon URL for a tab
const getFaviconUrl = (tab) => {
  if (tab.favIconUrl) {
    return tab.favIconUrl;
  }
  // Default favicon based on protocol
  if (tab.url && tab.url.startsWith('chrome://')) {
    return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" fill="%23333" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"/></svg>';
  }
  return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" fill="%23999" viewBox="0 0 24 24"><path d="M4 6h16v2H4zm2-4h12v2H6zm14 8v10H4V10h16z"/></svg>';
};

// ============================================
// Tab Actions
// ============================================

// Switch to a tab
const switchToTab = (tabId) => {
  chrome.tabs.update(tabId, { active: true }, (tab) => {
    // Also focus the window containing the tab
    chrome.windows.update(tab.windowId, { focused: true });
  });
};

// Close a tab
const closeTab = (tabId, event) => {
  event.stopPropagation(); // Prevent triggering tab click
  chrome.tabs.remove(tabId, () => {
    if (chrome.runtime.lastError) {
      console.error("Error closing tab:", chrome.runtime.lastError);
    }
  });
};

// ============================================
// Filter and Render Functions
// ============================================

// Filter tabs based on current search query
const filterTabs = () => {
  if (!allTabs.length) return [];
  
  const query = currentFilter.toLowerCase().trim();
  
  if (!query) {
    return allTabs;
  }
  
  return allTabs.filter((tab) => {
    const titleMatch = tab.title && tab.title.toLowerCase().includes(query);
    const urlMatch = tab.url && tab.url.toLowerCase().includes(query);
    return titleMatch || urlMatch;
  });
};

// Render tabs to the DOM
const renderTabs = () => {
  const filteredTabs = filterTabs();
  
  // Update tab count
  const totalCount = allTabs.length;
  const filteredCount = filteredTabs.length;
  
  if (currentFilter) {
    tabCountSpan.textContent = `${filteredCount} / ${totalCount} tabs`;
  } else {
    tabCountSpan.textContent = `${totalCount} tab${totalCount !== 1 ? 's' : ''}`;
  }
  
  // Show empty state
  if (filteredTabs.length === 0) {
    if (allTabs.length === 0) {
      tabsList.innerHTML = '<div class="empty-message">📭 No open tabs</div>';
    } else {
      tabsList.innerHTML = `<div class="empty-message">🔍 No tabs matching "${escapeHtml(currentFilter)}"</div>`;
    }
    return;
  }
  
  // Render each tab
  let html = '';
  const query = currentFilter.trim();
  
  filteredTabs.forEach((tab) => {
    // Highlight matching text
    let displayTitle = escapeHtml(tab.title || 'Untitled');
    let displayUrl = escapeHtml(tab.url || 'No URL');
    
    if (query) {
      const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
      displayTitle = displayTitle.replace(regex, '<mark>$1</mark>');
      displayUrl = displayUrl.replace(regex, '<mark>$1</mark>');
    }
    
    html += `
      <div class="tab-item" data-tab-id="${tab.id}">
        <div style="display: flex; align-items: center; gap: 8px;">
          <img class="tab-favicon" src="${getFaviconUrl(tab)}" alt="" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 fill=%22%23999%22 viewBox=%220 0 24 24%22><path d=%22M4 6h16v2H4zm2-4h12v2H6zm14 8v10H4V10h16z%22/></svg>'">
          <div class="tab-info">
            <div class="tab-title">${displayTitle}</div>
            <div class="tab-url">${displayUrl}</div>
          </div>
          <button class="close-tab-btn" data-tab-id="${tab.id}" title="Close tab">×</button>
        </div>
      </div>
    `;
  });
  
  tabsList.innerHTML = html;
  
  // Add click event listeners to tab items
  document.querySelectorAll('.tab-item').forEach((element) => {
    const tabId = parseInt(element.dataset.tabId);
    element.addEventListener('click', (e) => {
      // Don't trigger if clicking the close button
      if (!e.target.classList.contains('close-tab-btn')) {
        switchToTab(tabId);
      }
    });
  });
  
  // Add click event listeners to close buttons
  document.querySelectorAll('.close-tab-btn').forEach((button) => {
    const tabId = parseInt(button.dataset.tabId);
    button.addEventListener('click', (e) => {
      e.stopPropagation();
      closeTab(tabId, e);
    });
  });
};

// ============================================
// Update Tab List from Browser
// ============================================

const updateTabList = () => {
  chrome.tabs.query({}, (tabs) => {
    allTabs = tabs;
    renderTabs();
  });
};

// ============================================
// Search Event Listener
// ============================================

searchInput.addEventListener('input', (e) => {
  currentFilter = e.target.value;
  renderTabs();
});

// ============================================
// Tab Event Listeners (Real-time updates)
// ============================================

// Update when a new tab is created
chrome.tabs.onCreated.addListener(() => {
  updateTabList();
});

// Update when a tab is closed
chrome.tabs.onRemoved.addListener(() => {
  updateTabList();
});

// Update when a tab's title, URL, or favicon changes
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // Only update if something relevant changed
  if (changeInfo.title || changeInfo.url || changeInfo.favIconUrl) {
    updateTabList();
  }
});

// Update when a tab is moved
chrome.tabs.onMoved.addListener(() => {
  updateTabList();
});

// Update when window focus changes (tabs in different windows)
chrome.windows.onFocusChanged.addListener(() => {
  updateTabList();
});

// ============================================
// Initialization
// ============================================

// Initial load
updateTabList();

// Optional: Refresh every 5 seconds as backup (uncomment if needed)
// setInterval(updateTabList, 5000);

console.log("Tab Manager side panel loaded!");