# Storefront PLP Assignment

This project implements a **Product Listing Page (PLP) with a cart drawer** using vanilla HTML, CSS, and JavaScript.

The goal was to build a clean, maintainable frontend system that follows a structured architecture similar to real-world Shopify theme extensions.

---

## Overview

The page renders a list of products from injected data and allows users to:

- Select product variants
- Add items to cart
- View and manage cart in a slide-out drawer

The implementation focuses more on **code structure and maintainability** than visual complexity.

---

## Features

- Product grid rendered from `window.shopifyLiquidValuesPLP`
- Variant selection with dynamic price updates
- Add to cart with quantity management
- Cart drawer with:
  - Increment / decrement quantity
  - Remove items
  - Live subtotal calculation
- Cart badge showing total quantity
- Toast feedback on add-to-cart
- Drawer interactions:
  - Open/close button
  - Click outside (scrim)
  - ESC key support

---

## Project Structure

```text
assignment-plp/
├── plp.html        # Page structure + data injection
├── plp.css         # Component-based styling (prefixed)
├── plp.js          # State, rendering, and event logic
└── README.md
```

---

## Getting Started

### Run Locally

Simply open:

```bash
plp.html
```

in any modern browser.

No build tools, dependencies, or installation required.

---

## Key Technical Decisions

### 1. Centralized State Management

All application data is stored in a single `plp.state` object.

- The UI does not control logic
- State changes trigger re-rendering

This ensures predictable behavior and avoids inconsistent DOM updates.

### 2. Event Delegation

Instead of attaching multiple event listeners, a single global listener is used.

- Handles all interactions via `data-*` attributes
- Improves performance
- Keeps code scalable as UI grows

### 3. Custom Events for Decoupling

Cart updates trigger a custom event:

```js
document.dispatchEvent(new CustomEvent("plp:cartUpdated"));
```

All dependent UI (cart contents, badge) listens to this event.

This keeps components loosely coupled and easier to maintain.

---

## Tech Stack

- HTML (semantic structure)
- CSS (custom properties + prefixed classes)
- JavaScript (vanilla, modular pattern)

---

## Notes

- No frameworks or libraries were used
- No DOM-driven logic — state is the single source of truth
- Code structure follows a namespaced module pattern for clarity

---

## License

This project was created as part of a technical assignment and is intended for evaluation purposes.
