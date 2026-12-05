# StockFlow – Smart Inventory & Order Management

Vanilla HTML/CSS/JS app using LoacalStorage. No frameworks, no real data.

## Run

Open `index.html` in a browser.

## Features

Dashboard, product management (search, filter, sort, validation), inventory with history and
thresholds, orders, activity log, responsive layout, loading and empty states, messages, confirmations.
Bonus: low-stock alert, dark mode, CSV export.

## Business rules

- Creating an order checks all stock first, then reduces it.
- Cancelling restores stock once; cancelled orders can't be cancelled again.
- Completed orders can't change status, so they can't go back to Pending.
- Stock can never go below zero (`changeStock` in helpers.js).

## Files

helpers.js (data + shared functions), main.js (navigation), dashboard.js, products.js,
inventory.js, orders.js, activity.js.
