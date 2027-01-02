# AccessLens quote checkout

The checkout page for AccessLens, a fictional accessibility auditing tool I designed. It lets a customer on the custom-priced Robust plan pay part of their quote. Built with HTML, CSS and plain JavaScript.

**Live demo:** add link
**CodePen:** add link
**AccessLens landing page:** https://resume.julieberglund.com/accesslens/index.html

![Screenshot of the AccessLens checkout](screenshot.png)

This is a demo. It sends, saves and charges nothing. Please don't enter a real card.

## The idea

AccessLens scans products for problems before users find them, so its own checkout does the same. Press the button and the landing page's scan beam sweeps the form. Anything that needs fixing appears in a linked list, with the same issue markers the landing page uses.

## What changed from my first version

This began as a CSS-only tooltip form.

| Before | Now |
| --- | --- |
| Tooltips opened on hover only | Real buttons and popovers that work with touch and a keyboard |
| No validation | A linked list of issues, plus a message beside each field |
| Several inputs shared an ID | Every input has its own ID, label and autofill hint |
| One fixed amount | Pay 30%, 50% or in full, with the balance worked out |

## How it works

- **Scan results** take focus after a failed scan, and each item links to its field. The list shrinks as issues are fixed.
- **The bar at the top of the form** has one segment per field. Problems change shape as well as color, and the count is written out beside it.
- **Popovers** use the HTML Popover API, so the browser handles Escape and clicking away. CSS anchor positioning places each one beside its button. Browsers without it center the popover instead.
- **Card numbers** are spaced as you type, matched to a card type, and tested with the Luhn checksum to catch typos.
- **The theme** uses the same saved setting as the landing page, so light or dark carries over when both are on one site.
- **Reduced motion** skips the beam and goes straight to the results.

## Limits

- US addresses and phone numbers only.
- A real version should use a payment provider's hosted card fields, so card numbers never touch the site.

## Run it

Open `index.html` in a browser. There is nothing to install.

Designed and built by Jules Berglund.
