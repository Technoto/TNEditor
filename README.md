# TNEditor

A modern, lightweight, modular, and **100% offline** web rich-text editor built with **HTML, CSS, and Vanilla JavaScript** (zero external libraries or dependencies). Featuring a sleek **Glassmorphism** UI, full **RTL / LTR** support, and clean isolated **HTML, CSS, and JS** output ready for any web project.

![Version](https://img.shields.io/badge/Version-1.0.0-4f46e5?style=flat-square)
![Dependencies](https://img.shields.io/badge/Dependencies-Zero-10b981?style=flat-square)
![Offline](https://img.shields.io/badge/Offline-Ready-0ea5e9?style=flat-square)
![Architecture](https://img.shields.io/badge/Modules-25%20Plugins-8b5cf6?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-64748b?style=flat-square)

---

## Key Architectural Highlights

* **100% Offline & Ultra-Lightweight:** Runs with zero internet connection, cloud fonts, or third-party dependencies (works seamlessly even over the `file://` protocol).
* **Plugin-Driven Architecture (25 Independent Modules):** Every feature lives in its own isolated directory with dedicated `.js` and `.css` files, making it effortless to enable, disable, or extend modules.
* **Responsive Glassmorphism Design:** Modern translucent interface with custom glass scrollbars and full responsiveness across mobile, tablet, and desktop screens.
* **Smart Dark & Light Mode:** Automatically detects system color preferences and persists the user's theme choice via **Cookies**.
* **Production-Ready Web Output:** Export **HTML**, **CSS**, and **JS** separately or as a self-contained, scoped snippet ready to embed into any webpage.

---

## Complete Feature Set (25 Modules)

### 1. Typography, Formatting & Layout
* **Text Formatting & Headings:** Convert blocks into paragraphs, headings (`H1`–`H3`), or blockquotes; apply **Bold**, *Italic*, <u>Underline</u>, ~~Strikethrough~~, text color, background highlight, and format clearing.
* **Custom Font Selector:** Automatically detects local fonts registered in `fonts/` and injects `@font-face` rules with exact file paths into the CSS output whenever a font is used.
* **Numeric Font Size Control:** Set exact font sizes in pixels (`px`) by typing a number directly, picking from preset sizes, or stepping up/down with `+` and `−` buttons.
* **Line Spacing & Paragraph Indentation:** Adjust numeric `line-height` from the top toolbar row and increase/decrease paragraph indentation from the bottom row for optimal readability.
* **Alignment, Lists & Text Direction (`RTL / LTR`):** Align text right, center, left, or justified; create bulleted and numbered lists; and toggle direction per block between `RTL` and `LTR`.
* **Zero-Width Non-Joiner (ZWNJ) & Special Characters:** Insert Persian half-spaces (`ZWNJ`) via a dedicated button or `Ctrl + Space`, and access a quick symbol and punctuation picker panel.

### 2. Content Blocks & Rich Media
* **Slash Commands (`/`):** Type `/` at the beginning of any line to open a floating glassmorphic command menu with live filtering to quickly insert headings, tables, images, callouts, code blocks, or dividers.
* **Callout Boxes:** Insert color-coded, icon-badged callout containers (**Info**, **Warning**, **Success**, and **Danger**) with one-click type/color switching.
* **Automatic Table of Contents (`TOC`):** Automatically extracts `H1`–`H3` headings from your document to generate an anchor-linked Table of Contents at the top of the article with instant refresh support.
* **Ready-Made Content Templates:** Kickstart writing with pre-built structures—including Standard Article, Product Overview, Comparison Table, and FAQ—with options to insert at cursor or replace existing content.
* **Links, Images & Tables:** Insert hyperlinks with open-in-new-tab support, add images via batch API upload or offline `Base64` encoding, and generate customizable tables with optional header rows.
* **Video & Audio Embeds (`Media`):** Embed responsive video and audio players from **Aparat**, **YouTube**, direct media URLs, or local offline files.
* **Visual Image Editor:** Click any image in the workspace to reveal corner resize handles and a floating toolbar for alignment (right, center, left), captions, and deletion.
* **Floating Table Manager:** Click inside any table cell to access a contextual floating bar for adding/removing rows and columns, coloring cell backgrounds, and customizing border styles and colors.

### 3. Smart Tools, SEO & Content Governance
* **Code Block with Copy Button:** Insert syntax-ready code blocks with language selection, `Tab` key indentation, and automatic output CSS/JS for a one-click copy button.
* **Smart Paste (`Clean Paste`):** Automatically strips bloated markup and inline styles when pasting from **Microsoft Word** or external websites, and supports pasting images directly from the clipboard (`Ctrl + V`).
* **Find & Replace:** Live in-editor search via `Ctrl + F` with case-sensitivity toggling and single or replace-all actions.
* **SEO & Readability Analyzer (`SEO Check`):** Calculates estimated reading time, verifies `H1` structure, counts internal/external links, evaluates sentence and paragraph readability, and flags images missing `alt` text with inline quick-fill inputs.
* **Character & Word Limit:** Define maximum character or word thresholds with a color-coded progress bar in the footer that warns when exceeded without blocking continued typing.

### 4. Code Environment, Export & Persistence
* **History & Keyboard Shortcuts:** Full Undo (`Ctrl + Z`) and Redo (`Ctrl + Y`) support alongside layout-independent shortcuts (`Ctrl + B`, `Ctrl + I`, `Ctrl + U`, `Ctrl + S`).
* **Code Mode & `HTML / CSS / JS` Output:** Toggle between the visual workspace and dedicated HTML, CSS, and JS code editors featuring an isolated live preview, code formatting, copy, and file download.
* **Print, `PDF` & `Markdown` Export:** Print cleanly or save documents as PDF, and convert editor content into standard Markdown (`.md`) with one-click copy and download.
* **Offline Autosave:** Continuously saves drafts to browser `localStorage` and displays a one-click recovery banner after accidental reloads or tab closures.
* **Fullscreen Mode & Dark/Light Theme:** Expand the editor to distraction-free fullscreen (`Esc` to exit) and switch between Dark and Light themes persisted via cookies.
* **Image Upload Settings & Built-in Help:** Configure backend API URLs, target folders, `FormData` field names, and `Authorization` headers from the header settings icon, and browse searchable documentation for all features via the `?` help icon.

---

## Project Structure

```text
TNEditor/
├── index.html                  # Demo & integration entry point
├── style.css                   # Scoped glassmorphic core styles & custom scrollbars
├── editor.js                   # Core TNEditor library & plugin manager
├── logo/
│   └── logo.png                # Brand logo displayed in the editor header
├── fonts/
│   ├── fonts.js                # Offline font registry
│   └── ...                     # Local font files (woff2, woff, ttf, otf)
└── modules/
    ├── toolbar/                # Two-row toolbar architecture
    ├── formatting/             # Headings, text styles & color pickers
    ├── fontsize/               # Numeric pixel font size control
    ├── spacing/                # Line-height & indentation controls
    ├── alignment/              # Alignment, lists & RTL/LTR direction
    ├── symbols/                # ZWNJ & special character picker
    ├── slash-commands/         # Notion-style "/" quick insert menu
    ├── callout/                # Info, warning, success & danger callouts
    ├── toc/                    # Automatic Table of Contents
    ├── templates/              # Pre-designed content templates
    ├── insert/                 # Link, image & table insertion modals
    ├── media/                  # Responsive video (Aparat/YouTube/direct) & audio embeds
    ├── image-tools/            # Visual image resize, alignment & captions
    ├── table-tools/            # Floating table row/column/style controls
    ├── codeblock/              # Code blocks with language selector & copy button
    ├── clean-paste/            # Word/web HTML sanitizer & clipboard image paste
    ├── find-replace/           # Live search and replace panel
    ├── seo-check/              # SEO & readability analyzer
    ├── char-limit/             # Character & word limit progress tracker
    ├── history/                # Undo/Redo & keyboard shortcuts
    ├── source/                 # Split HTML/CSS/JS code editor & live preview
    ├── export/                 # Print/PDF & Markdown exporter
    ├── autosave/               # LocalStorage draft persistence & recovery
    ├── fullscreen/             # Distraction-free fullscreen mode
    ├── settings/               # Image upload API configuration modal
    ├── fonts/                  # Local font loader & auto @font-face generator
    └── help/                   # Built-in searchable feature guide modal
```

---

## Quick Start

Include the core assets and desired modules in your HTML page, then initialize `TNEditor` on any `<textarea>` or `<div>`:

```html
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>TNEditor</title>

  <!-- Core & Module Styles -->
  <link rel="stylesheet" href="style.css">
  <link rel="stylesheet" href="modules/toolbar/toolbar.css">
  <link rel="stylesheet" href="modules/formatting/formatting.css">
  <link rel="stylesheet" href="modules/fontsize/fontsize.css">
  <link rel="stylesheet" href="modules/spacing/spacing.css">
  <link rel="stylesheet" href="modules/alignment/alignment.css">
  <link rel="stylesheet" href="modules/symbols/symbols.css">
  <link rel="stylesheet" href="modules/slash-commands/slash-commands.css">
  <link rel="stylesheet" href="modules/callout/callout.css">
  <link rel="stylesheet" href="modules/toc/toc.css">
  <link rel="stylesheet" href="modules/templates/templates.css">
  <link rel="stylesheet" href="modules/insert/insert.css">
  <link rel="stylesheet" href="modules/media/media.css">
  <link rel="stylesheet" href="modules/image-tools/image-tools.css">
  <link rel="stylesheet" href="modules/table-tools/table-tools.css">
  <link rel="stylesheet" href="modules/codeblock/codeblock.css">
  <link rel="stylesheet" href="modules/clean-paste/clean-paste.css">
  <link rel="stylesheet" href="modules/find-replace/find-replace.css">
  <link rel="stylesheet" href="modules/seo-check/seo-check.css">
  <link rel="stylesheet" href="modules/char-limit/char-limit.css">
  <link rel="stylesheet" href="modules/history/history.css">
  <link rel="stylesheet" href="modules/autosave/autosave.css">
  <link rel="stylesheet" href="modules/fullscreen/fullscreen.css">
  <link rel="stylesheet" href="modules/settings/settings.css">
  <link rel="stylesheet" href="modules/fonts/fonts.css">
  <link rel="stylesheet" href="modules/export/export.css">
  <link rel="stylesheet" href="modules/help/help.css">
</head>
<body>

  <textarea id="myEditor"><p>Hello! Start writing your content here...</p></textarea>

  <!-- Core & Module Scripts -->
  <script src="editor.js"></script>
  <script src="modules/toolbar/toolbar.js"></script>
  <script src="modules/formatting/formatting.js"></script>
  <script src="modules/fontsize/fontsize.js"></script>
  <script src="modules/spacing/spacing.js"></script>
  <script src="modules/alignment/alignment.js"></script>
  <script src="modules/symbols/symbols.js"></script>
  <script src="modules/slash-commands/slash-commands.js"></script>
  <script src="modules/callout/callout.js"></script>
  <script src="modules/toc/toc.js"></script>
  <script src="modules/templates/templates.js"></script>
  <script src="modules/insert/insert.js"></script>
  <script src="modules/media/media.js"></script>
  <script src="modules/image-tools/image-tools.js"></script>
  <script src="modules/table-tools/table-tools.js"></script>
  <script src="modules/codeblock/codeblock.js"></script>
  <script src="modules/clean-paste/clean-paste.js"></script>
  <script src="modules/find-replace/find-replace.js"></script>
  <script src="modules/seo-check/seo-check.js"></script>
  <script src="modules/char-limit/char-limit.js"></script>
  <script src="modules/history/history.js"></script>
  <script src="modules/autosave/autosave.js"></script>
  <script src="modules/fullscreen/fullscreen.js"></script>
  <script src="modules/settings/settings.js"></script>
  <script src="fonts/fonts.js"></script>
  <script src="modules/fonts/fonts.js"></script>
  <script src="modules/export/export.js"></script>
  <script src="modules/help/help.js"></script>

  <script>
    const editor = TNEditor.create('#myEditor', {
      title: 'TNEditor',
      logo: 'logo/logo.png',
      placeholder: 'Write your article or page content here...',
      maxChars: 0, // 0 = unlimited
      maxWords: 0,
      upload: {
        url: '',                  // Leave empty to embed images offline as Base64
        folder: 'articles/2026',
        fieldName: 'files',
        headers: {}
      },
      onSave: (bundle) => {
        console.log('Saved bundle:', bundle); // { html, css, js }
      }
    });
  </script>
</body>
</html>
```

---

## JavaScript API Reference

| Method | Description |
| :--- | :--- |
| `editor.getHTML()` | Returns clean HTML output |
| `editor.getCSS()` | Returns generated CSS (including `@font-face` rules and active block styles) |
| `editor.getJS()` | Returns custom JavaScript output |
| `editor.getBundle()` | Returns an object containing `{ html, css, js }` |
| `editor.getOutput()` | Returns an isolated bundle (`<style>` + `<div class="tn-content">` + `<script>`) |
| `editor.getMarkdown()` | Converts editor content into standard Markdown |
| `editor.print()` | Opens a clean print / PDF export dialog |
| `editor.setData({ html, css, js })` | Loads existing content into the editor for editing |
| `editor.setUploadConfig({ url, folder })` | Dynamically updates the image upload API endpoint and folder |
| `editor.setCharLimit({ maxChars, maxWords })` | Dynamically updates maximum character and word thresholds |
| `editor.getSEOReport()` | Returns the full SEO, readability, and image `alt` audit object |
| `editor.clearDraft()` | Clears the saved `localStorage` draft after form submission |

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + B` | Bold text |
| `Ctrl + I` | Italic text |
| `Ctrl + U` | Underline text |
| `Ctrl + Z` / `Ctrl + Y` | Undo and Redo |
| `Ctrl + Space` | Insert Zero-Width Non-Joiner (`ZWNJ`) |
| `Ctrl + F` / `Ctrl + H` | Open Find & Replace panel |
| `Ctrl + S` | Trigger the `onSave` callback |
| `/` (at start of line) | Open Slash Commands menu |
| `Esc` | Exit fullscreen mode or close open modals |

---

## Author & Development Team

* **Creator & Developer:** Mehdi Yadi
* **Development Team:** Technoto Group
* **Website:** [Technoto Group](https://technotogroup.com)

---

## License

This project is open-source and licensed under the **MIT License**. You are free to use, modify, and distribute it in both personal and commercial projects.
