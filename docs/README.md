# FDS Collection — Billing app (v1.1)

Bills for unstitched and stitched dresses, with photo bills sent on WhatsApp, a
"Not paid yet" list, customers, Google review requests and reports.

## Where it is online (GitHub Pages — free, no badge)
Link: https://arqam1111.github.io/shopify-mcp/

GitHub publishes this `docs` folder (Settings → Pages → Deploy from a branch →
branch `claude/new-session-qiyuho`, folder `/docs`). Every push to that branch
updates the site in a minute or two.

Every new version must change `C='fds-vN'` in `sw.js` (fds-v3, fds-v4, …) so
phones pick up the update.

On the shop phone: open the link in Chrome → menu → **Add to Home screen**.

## How a bill works
1. Tap **+** → customer name and phone (phone is used for WhatsApp).
2. **Add item** → take a photo (or pick from gallery) → Unstitched / Stitched →
   name, price, quantity → *Add to bill*. Repeat for each piece.
3. Optional **Note**.
4. **Paid** (Cash / UPI / Card) or **Not paid yet** (with optional advance).
5. **Save & make bill** → *Send bill PDF on WhatsApp* opens the share sheet;
   pick WhatsApp and the customer.

## The bill PDF (v1.1)
Always **one page**, clean white design with pink accents. Item photos are
sized to fill the free space (one photo = very big; many photos = a grid).
Unstitched / Stitched is chosen while billing but is not printed on the PDF.
The Instagram and "Rate us on Google" buttons on the PDF are real links.

## Where data is kept
Everything (bills and photos) is saved **on this phone only**. Use
**More → Backup → Download** every week and keep the file in Google Drive.
**Restore** puts it back on a new phone.

Use one phone for billing — bill numbers (FDS-0001, FDS-0002 …) are counted
on that phone.

## Shop details
More → *Shop details on the bill*: name, line under the name, phones,
Instagram link, Google review link, bill number. The shop address is off by
default; switch it on there to print it at the bottom of the PDF.
