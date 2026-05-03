# Tab Manager

A real-time browser extension that displays a searchable list of all your open tabs in a side panel.

## Overview

This extension helps you manage your browser tabs efficiently. It displays all open tabs in a side panel, allowing you to search, switch to, and close tabs without digging through your tab bar.

## Features

- **Search tabs** - Filter tabs by title or URL
- **Click to focus** - Click any tab to bring it into focus
- **Close tabs** - Close tabs directly from the panel
- **Live updates** - Tab list updates automatically as tabs open, change, or close

## How It Works

The extension runs entirely in a side panel. When you click the extension icon, the side panel opens showing all your open tabs. Each tab entry displays the tab's title and URL.

- The panel has full access to Chrome's Tab API
- No background script needed for core functionality
- Tab list stays in sync with your browser in real time

## File Structure

tab-manager/
├── manifest.json
├── background.js
├── panel.html
├── panel.js
├── panel.css
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png


## Usage

1. Click the extension icon in the Chrome toolbar
2. The side panel opens showing all your open tabs
3. Type in the search box to filter tabs by title or URL
4. Click any tab title to switch to that tab
5. Click the close button (×) to close a tab

