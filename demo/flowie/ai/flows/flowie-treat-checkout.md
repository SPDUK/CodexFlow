# Flow: flowie-treat-checkout

## Purpose
Buy puppy treats for Flowie from the static demo app, update basket quantities across pages, submit checkout, and verify the mocked checkout request payload.

## Preconditions
- Open `index.html` from a clean browser state.
- No real API is required; the app intercepts `POST /api/checkout` and records the mocked request.

## Steps
1. Navigate to `/index.html#home`.
2. Assert `[data-testid="home-page"]` is visible.
3. Assert `[data-testid="placeholder-landing-puppy"]` is visible.
4. Click `[data-testid="start-shopping"]`.
5. Assert `[data-testid="shop-page"]` is visible.
6. Assert `[data-testid="placeholder-shop-treat-sun-star-biscuit"]` is visible.
7. Click `[data-testid="add-sun-star-biscuit"]`.
8. Click `[data-testid="add-peach-cloud-mochi"]`.
9. Click `[data-testid="shop-review-cart"]`.
10. Assert `[data-testid="cart-page"]` is visible.
11. Assert `[data-testid="quantity-sun-star-biscuit"]` equals `1`.
12. Click `[data-testid="increase-sun-star-biscuit"]`.
13. Assert `[data-testid="quantity-sun-star-biscuit"]` equals `2`.
14. Click `[data-testid="continue-shopping"]`.
15. Click `[data-testid="add-mint-sparkle-pop"]`.
16. Click `[data-testid="nav-cart"]`.
17. Assert `[data-testid="summary-item-count"]` equals `4`.
18. Assert `[data-testid="summary-subtotal"]` equals `$19.00`.
19. Click `[data-testid="checkout-button"]`.
20. Assert `[data-testid="success-page"]` is visible.
21. Assert `[data-testid="order-id"]` equals `flowie-001`.
22. Assert `[data-testid="mock-request-log"]` contains `"url": "/api/checkout"`.
23. Assert `[data-testid="mock-request-log"]` contains `"method": "POST"`.
24. Assert `[data-testid="mock-request-log"]` contains `"puppy": "Flowie"`.
25. Assert `[data-testid="mock-request-log"]` contains `"productId": "sun-star-biscuit"` and `"quantity": 2`.
26. Assert `[data-testid="mock-request-log"]` contains `"productId": "peach-cloud-mochi"` and `"quantity": 1`.
27. Assert `[data-testid="mock-request-log"]` contains `"productId": "mint-sparkle-pop"` and `"quantity": 1`.
28. Assert `[data-testid="mock-request-log"]` contains `"subtotal": 19`.
29. Assert `[data-testid="mock-request-log"]` contains `"ok": true`.

## Assertions
- Home, shop, cart, and success pages are each reachable.
- Landing puppy and shop treat placeholders are visible.
- Basket state survives navigating from cart back to shop and then back to cart.
- The final basket has 4 items.
- The subtotal is `$19.00`.
- The mocked checkout request is sent to `/api/checkout` with method `POST`.
- The mocked checkout request body contains puppy `Flowie`.
- The mocked checkout request body contains 2 Sun Star Biscuits, 1 Peach Cloud Mochi, and 1 Mint Sparkle Pop.
- The mocked checkout request body contains subtotal `19`.
- The mocked endpoint validation returns `"ok": true`.

## Evidence
- Latest run: `./flowie-treat-checkout/2026-04-26/`

## Recovery
- If cart state is empty, reload `index.html#home` and restart from a clean state.
- If a selector is missing, inspect the page and prefer adding or fixing `data-testid` attributes before changing this flow.
- If mocked request validation fails, inspect `[data-testid="mock-request-log"]` and compare the payload against the expected quantities and subtotal.
