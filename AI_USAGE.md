# AI Usage – StockFlow

This file explains how I used AI assistants while building StockFlow, what I changed, how I tested the code, and where the AI was wrong.

## 1. Tools used

| Tool                       | What I used it for                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------------- |
| Claude                     | Planning the project, explaining the business rules, generating example code, reviewing my code |
| Browser DevTools (Console) | Finding JavaScript errors in the AI code                                                        |

I used AI as a helper, not as a replacement for understanding. I typed the code myself, one feature at a time, and made 12+ commits so every feature can be reviewed in the Git history.

## 2. Meaningful prompts I used

### Prompt 1: Understanding the task

> "This is my technical assessment (Pick the single topic). Give me the business logic and code."

**What I got:** A good business logic and code. It worked, but it used event delegation, `<dialog>` and several short helper functions that I could not explain properly.

**What I did:** I ran it to see how the finished app should behave, then decided not to submit it as it was, because the task says I must understand every line.

### Prompt 2: Simplifying the code

> "Could you please try to keep code simple and understable."

**What I got:** A rewrite with plain functions, `for` loops, string building for HTML, `onclick` attributes and `confirm()`. The code was split into `helpers.js`, `products.js`, `inventory.js`, `orders.js` and so on.

**What I did:** I used this version as my base because I could follow it from top to bottom.

### Prompt 3: Understanding the stock rules

> "Explain how `saveOrder` makes sure stock is checked before it is reduced, and why the same product chosen on two lines is added together."

**What I got:** An explanation that the function works in three steps: read the rows, check all stock, then change stock. If the check were mixed with the changes, a failed order could leave stock half-reduced.

**What I did:** I tested this myself by ordering 3 of one product on two separate lines when only 5 were in stock (see section 5).

### Prompt 4: Cancelling safely

> "How do I make sure cancelling the same order twice does not restore stock twice?"

**What I got:** The idea of checking `order.status === 'cancelled'` before restoring stock, and hiding the cancel button for cancelled orders.

**What I did:** I kept both protections. The button is hidden, and `cancelOrder` also checks the status in code, because someone could still call the function twice quickly.

### Prompt 5: Reviewing my own code for bugs

> "Here is my `saveProduct` function. What can go wrong with the validation?" (pasted my code)

**What I got:** A list of edge cases, including that an empty number field becomes `0` when converted with `Number('')`.

**What I did:** I reproduced it in the browser, confirmed it was a real bug, and fixed it (see section 6).

### Prompt 6: README and documentation

> "Write an AI_USAGE.md for me" – I used the answer as a starting point, then edited it so it matches what I actually did.

## 3. Examples of AI-generated code I used

### Example A: `changeStock` (helpers.js)

This is the one function that every stock change goes through, so stock can never go below zero.

```js
function changeStock(product, amount, reason) {
  if (product.stock + amount < 0) {
    return false;
  }
  product.stock = product.stock + amount;
  data.history.unshift({
    productName: product.name,
    amount: amount,
    reason: reason,
    stockAfter: product.stock,
    time: now(),
  });
  return true;
}
```

**Why I kept it:** It is short, it has one job, and the history is saved in the same place as the stock change, so the two can never get out of sync.

### Example B: Check first, change later (orders.js)

```js
// Step 2: check there is enough stock for everything BEFORE changing anything
for (const id in wanted) {
  const product = getProduct(Number(id));
  if (product.stock < wanted[id]) {
    return showFormError(
      "Not enough stock for " +
        product.name +
        ". Available: " +
        product.stock +
        ", requested: " +
        wanted[id] +
        ".",
    );
  }
}
```

**Why I kept it:** It follows business rule 2, orders must not be created without enough stock. Because this loop runs before any stock is reduced, a rejected order changes nothing.

### Example C: Cancel an order only once (orders.js)

```js
if (order.status === "cancelled")
  return showFormError("This order is already cancelled.");
if (order.status === "completed")
  return showFormError("Completed orders cannot be cancelled.");
```

**Why I kept it:** It covers business rules 3, 4 and 5. Once an order is cancelled, the function stops before it touches stock again.

### Example D: Filter and sort (products.js)

```js
const list = data.products.filter(function (p) {
  const matchesSearch = (p.name + " " + p.sku).toLowerCase().includes(search);
  const matchesCategory = category === "all" || p.category === category;
  return matchesSearch && matchesCategory;
});
if (sort === "price-low")
  list.sort(function (a, b) {
    return a.price - b.price;
  });
```

**Why I kept it:** Filtering first and sorting second is easy to read, and I learned that `sort` needs a compare function to sort numbers correctly.

## 4. Modifications I made to the AI-generated code

| #   | What I changed                                                             | Why                                                               |
| --- | -------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 1   | Replaced the first, complex version with the simple function-based version | I could not explain event delegation and `<dialog>` line by line  |
| 2   | Split the code into one file per feature                                   | Easier to find things and easier to make clean commits            |
| 3   | Added the empty-field fix to `saveProduct`                                 | Found a real bug during testing (section 6)                       |
| 4   | Changed the sample products and categories                                 | I wanted my own test data instead of the AI's defaults            |
| 5   | Changed error and success messages to simpler wording                      | They should be clear to a normal user                             |
| 6   | Rounded order totals with `Math.round(total * 100) / 100`                  | Adding prices like 19.99 can give results like 59.970000000000006 |
| 7   | Wrote my own testing notes and bug notes in this file                      | The task asks me to document my own work                          |

## 5. How I tested the code

I tested manually in the browser after every commit. I kept the DevTools Console open to look for red errors, and I checked LocalStorage in DevTools (Application tab) to see the saved data.

| #   | Test                                             | Expected result                                      | Result |
| --- | ------------------------------------------------ | ---------------------------------------------------- | ------ |
| 1   | Add a product with all fields valid              | Product appears in the table and in the Activity log | Pass   |
| 2   | Add a product with a duplicate SKU               | Error message, product not added                     | Pass   |
| 3   | Add a product with price 0 or negative           | Error message                                        | Pass   |
| 4   | Search by name and by SKU                        | Table shows only matching products                   | Pass   |
| 5   | Filter by category, then sort by price and stock | Correct order each time                              | Pass   |
| 6   | Edit a product, refresh the page                 | Changes are still there                              | Pass   |
| 7   | Delete a product                                 | Confirm box appears, product removed after OK        | Pass   |
| 8   | Remove more stock than available (Inventory)     | Error message, stock unchanged                       | Pass   |
| 9   | Change a low-stock threshold                     | Badge changes between In stock / Low stock           | Pass   |
| 10  | Create an order for 2 items                      | Stock goes down by 2, history shows "Order #1001"    | Pass   |
| 11  | Order more than available stock                  | Rejected, no stock changes                           | Pass   |
| 12  | Same product on two lines (3 + 3, stock is 5)    | Rejected, because the quantities are added together  | Pass   |
| 13  | Cancel an order                                  | Status becomes cancelled, stock restored once        | Pass   |
| 14  | Open the cancelled order again                   | No cancel button, no status dropdown                 | Pass   |
| 15  | Complete an order, then open it                  | Status cannot be changed back to Pending             | Pass   |
| 16  | Refresh the page after several actions           | All data still there                                 | Pass   |
| 17  | Resize to phone and tablet width                 | Layout stays usable, tables scroll sideways          | Pass   |
| 18  | Dark mode, refresh                               | Dark mode is remembered                              | Pass   |
| 19  | Export products and orders to CSV                | File downloads and opens in Excel                    | Pass   |

I also checked the Dashboard numbers by hand: I created three orders, cancelled one, and confirmed that revenue and "top-selling products" did not include the cancelled order.

## 6. An incorrect AI suggestion and how I handled it

### The problem

The product form code the AI gave me read number fields like this:

```js
const price = Number(document.getElementById("f-price").value);
const threshold = Number(document.getElementById("f-threshold").value);
stock = Number(document.getElementById("f-stock").value);
```

and then validated with checks like `stock < 0` and `!Number.isInteger(stock)`.

**This looked correct, but it was wrong.** In JavaScript, `Number('')` is `0`, not `NaN`. So if I left **Initial stock** or **Low-stock threshold** empty, the checks passed, and the product was saved with `0` as if I had typed it. The user gets no error, so a typing mistake could silently create a product with a threshold of 0.

### How I found it

While testing validation I cleared the stock field and clicked Save. I expected an error but the product was added. I checked the value in the Console:

```js
Number(""); // 0
Number(" "); // 0
Number("abc"); // NaN
```

That showed me the validation never saw an "empty" value, only a `0`.

### How I fixed it

I read the raw text first and checked that it is not empty before converting it:

```js
const stockText = document.getElementById("f-stock")
  ? document.getElementById("f-stock").value.trim()
  : "0";
const thresholdText = document.getElementById("f-threshold").value.trim();
const priceText = document.getElementById("f-price").value.trim();

if (priceText === "") return showFormError("Price is required.");
if (thresholdText === "") return showFormError("Threshold is required.");
if (editingProductId === null && stockText === "")
  return showFormError("Initial stock is required.");
```

After this, an empty field shows an error message and nothing is saved. I committed it separately as `fix: reject empty price, stock and threshold fields`.

### What I learned

- AI code can look correct and still have edge-case bugs, so I must test with empty, negative and wrong inputs, not only with normal values.
- Reading raw input text before converting it to a number is safer.

## 7. Other things I decided myself

- **`confirm()` instead of a custom popup:** The task only asks for a confirmation before destructive actions. The built-in `confirm()` does that with much less code.
- **LocalStorage only:** As required, no backend and no frameworks. All data is in one object (`data`) that is saved after every change.
- **Cancelled orders cannot be edited, and completed orders cannot be cancelled:** The task does not say what should happen when a completed order is cancelled. I chose to block it, because it keeps the stock rules simple.
- **Deleting a product keeps old orders:** Each order stores a copy of the product name and price, so order history stays correct even if the product is deleted later.

## 8. Summary

AI helped me plan the structure, write the first version of functions, and spot edge cases. I still had to read each function, simplify the code until I understood it, test it in the browser, and fix a bug that the AI's code contained. I can explain the three most important functions: `changeStock` (helpers.js), `saveOrder` and `cancelOrder` (orders.js).
