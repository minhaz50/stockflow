# StockFlow – Smart Inventory & Order Management System

StockFlow is an internal admin tool for a fictional e-commerce business. An admin can manage products, track stock, process customer orders, and see basic business numbers. It is built with plain HTML, CSS and JavaScript. All data is saved in the browser's LocalStorage, so there is no backend and no real customer data.

## Links

|                       |                                        |
| --------------------- | -------------------------------------- |
| **Live demo**         | https://stockflow-sand-one.vercel.app/ |
| **GitHub repository** | https://github.com/minhaz50/stockflow  |
| **AI usage notes**    | [AI_USAGE.md](AI_USAGE.md)             |

## Technology

- HTML5
- CSS3
- Vanilla JavaScript (ES6+), no frameworks
- LocalStorage for saving data
- Git and GitHub
- Vercel for hosting

## Setup Instructions

You don't need to install anything. There is no build step.

### Option 1: Open the file directly

1. Download or clone the project:
   ```bash
   git clone https://github.com/minhaz50/stockflow
   cd stockflow
   ```
2. Double-click `index.html`, or open it in your browser.

### Option 2: Run with a local server (recommended)

1. Open the project folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.
4. The app opens at `http://127.0.0.1:5500`.

### Reset the data

The app starts with five sample products. To reset it to that state, open the browser DevTools (F12), go to the Console, and run:

```js
localStorage.clear();
```

Then reload the page.

## Deploying to Vercel

1. Push the project to GitHub with `index.html` in the root folder.
2. Sign in at [vercel.com](https://vercel.com) with your GitHub account.
3. Click **Add New → Project** and import this repository.
4. Set **Framework Preset** to `Other` and leave the build and output settings empty.
5. Click **Deploy**. Every `git push` after that redeploys the site automatically.

## Features

**Dashboard**

- Total products, total orders and total revenue
- Low-stock products
- Recent orders and top-selling products
- All numbers are calculated from the saved data, and cancelled orders are not counted

**Product management**

- Add, edit and delete products
- Search by name or SKU
- Filter by category
- Sort by name, price and stock
- Validation: required fields, unique SKU, price above 0, whole-number stock and threshold

**Inventory management**

- View current stock with In stock, Low stock and Out of stock labels
- Increase or decrease stock with a reason
- Change the low-stock threshold for each product
- Stock adjustment history

**Order management**

- Create orders with several products, with price and total shown in the form
- View order details
- Search by order number or customer, and filter by status
- Update status (Pending, Processing, Completed)
- Cancel orders

**Activity log**

- Records product changes, stock adjustments, order creation, status changes and cancellations
- Every entry has a description and a timestamp

**UI/UX**

- Responsive layout for desktop, tablet and mobile
- Loading and empty states
- Success and error messages
- Confirmation before deleting a product or cancelling an order

**Bonus features**

- Low-stock alert on the dashboard
- Dark mode, remembered between visits
- CSV export for products and orders

## Business Rules

1. Creating an order reduces product stock automatically.
2. An order is rejected if there is not enough stock. All products are checked first, so a rejected order changes nothing.
3. Cancelling an order puts its stock back.
4. An order that is already cancelled cannot be cancelled again, so stock is never restored twice.
5. A completed order cannot be moved back to Pending. Completed and cancelled orders cannot change status.
6. Stock can never go below zero. Every stock change goes through the `changeStock` function in `helpers.js`.

## Project Structure

```
stockflow/
├── index.html
├── README.md
├── AI_USAGE.md
├── .gitignore
├── css/
│   └── style.css
└── js/
    ├── helpers.js     data object, LocalStorage, changeStock, shared helper functions
    ├── dashboard.js   dashboard statistics
    ├── products.js    product list, search, filter, sort, add, edit, delete
    ├── inventory.js   stock changes, thresholds, history
    ├── orders.js      create, view, update and cancel orders
    ├── activity.js    activity log
    └── main.js        page navigation, loading state, dark mode
```

## Notes and Decisions

- Data is saved per browser. Orders made on one computer do not appear on another.
- Deleting a product keeps old orders correct, because each order stores its own copy of the product name and price.
- The task does not say what to do when a completed order is cancelled. I decided to block it.

## AI Usage

I used Claude to plan the structure, explain the business rules and generate example code. I wrote and tested the code myself. The prompts, code examples, changes, tests and one incorrect AI suggestion are documented in [AI_USAGE.md](AI_USAGE.md).
