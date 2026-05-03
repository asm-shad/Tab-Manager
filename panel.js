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

// Get favicon URL for a tab - NO SVG, just simple URL
const getFaviconUrl = (tab) => {
  if (tab.favIconUrl && tab.favIconUrl.startsWith('http')) {
    return tab.favIconUrl;
  }
  return null;
};

// ============================================
// Tab Actions
// ============================================

// Switch to a tab
const switchToTab = (tabId) => {
  chrome.tabs.update(tabId, { active: true }, (tab) => {
    if (tab && tab.windowId) {
      chrome.windows.update(tab.windowId, { focused: true });
    }
  });
};

// Close a tab
const closeTab = (tabId, event) => {
  event.stopPropagation();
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
    tabCountSpan.textContent = filteredCount + ' / ' + totalCount + ' tabs';
  } else {
    tabCountSpan.textContent = totalCount + ' tab' + (totalCount !== 1 ? 's' : '');
  }
  
  // Show empty state
  if (filteredTabs.length === 0) {
    if (allTabs.length === 0) {
      tabsList.innerHTML = '<div class="empty-message">No open tabs</div>';
    } else {
      tabsList.innerHTML = '<div class="empty-message">No tabs matching "' + escapeHtml(currentFilter) + '"</div>';
    }
    return;
  }
  
  // Build HTML using string concatenation
  let html = '';
  const query = currentFilter.trim();
  
  for (let i = 0; i < filteredTabs.length; i++) {
    const tab = filteredTabs[i];
    
    // Highlight matching text
    let displayTitle = escapeHtml(tab.title || 'Untitled');
    let displayUrl = escapeHtml(tab.url || 'No URL');
    
    if (query) {
      const regex = new RegExp('(' + escapeRegex(query) + ')', 'gi');
      displayTitle = displayTitle.replace(regex, '<mark>$1</mark>');
      displayUrl = displayUrl.replace(regex, '<mark>$1</mark>');
    }
    
    // Simple favicon - no SVG, no emoji
    const faviconUrl = getFaviconUrl(tab);
    let faviconHtml = '';
    if (faviconUrl) {
      faviconHtml = '<img class="tab-favicon" src="' + faviconUrl + '" alt="">';
    } else {
      // Use a simple colored circle instead of emoji/SVG
      faviconHtml = '<div class="tab-favicon-placeholder"></div>';
    }
    
    // Build tab item HTML
    html += '<div class="tab-item" data-tab-id="' + tab.id + '">';
    html += '<div class="tab-row">';
    html += faviconHtml;
    html += '<div class="tab-info">';
    html += '<div class="tab-title">' + displayTitle + '</div>';
    html += '<div class="tab-url">' + displayUrl + '</div>';
    html += '</div>';
    html += '<button class="close-tab-btn" data-tab-id="' + tab.id + '">×</button>';
    html += '</div>';
    html += '</div>';
  }
  
  tabsList.innerHTML = html;
  
  // Add click event listeners to tab items
  const tabItems = document.querySelectorAll('.tab-item');
  for (let i = 0; i < tabItems.length; i++) {
    const element = tabItems[i];
    const tabId = parseInt(element.getAttribute('data-tab-id'));
    element.addEventListener('click', function(e) {
      if (!e.target.classList.contains('close-tab-btn')) {
        switchToTab(tabId);
      }
    });
  }
  
  // Add click event listeners to close buttons
  const closeButtons = document.querySelectorAll('.close-tab-btn');
  for (let i = 0; i < closeButtons.length; i++) {
    const button = closeButtons[i];
    const tabId = parseInt(button.getAttribute('data-tab-id'));
    button.addEventListener('click', function(e) {
      e.stopPropagation();
      closeTab(tabId, e);
    });
  }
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

if (searchInput) {
  searchInput.addEventListener('input', function(e) {
    currentFilter = e.target.value;
    renderTabs();
  });
}

// ============================================
// Tab Event Listeners (Real-time updates)
// ============================================

chrome.tabs.onCreated.addListener(function() {
  updateTabList();
});

chrome.tabs.onRemoved.addListener(function() {
  updateTabList();
});

chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  if (changeInfo.title || changeInfo.url || changeInfo.favIconUrl) {
    updateTabList();
  }
});

chrome.tabs.onMoved.addListener(function() {
  updateTabList();
});

chrome.windows.onFocusChanged.addListener(function() {
  updateTabList();
});

// ============================================
// Initialization
// ============================================

updateTabList();

console.log("Tab Manager side panel loaded!");