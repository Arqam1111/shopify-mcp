# FDS Collection — Billing app (v1.1)

Bills for unstitched and stitched dresses, with photo bills sent on WhatsApp, a
"Not paid yet" list, customers, Google review requests and reports.

## Put it online (Netlify)
1. Open app.netlify.com → **Add new site → Deploy manually**.
2. Drag this whole folder (`FDS_Collection`) onto the page.
3. Open the link on the shop phone in Chrome → menu → **Add to Home screen**.

To update later: drag the new folder onto the same site's **Deploys** page.
Every new version must change `C='fds-v1'` in `sw.js` (fds-v2, fds-v3, …) so
phones pick up the update.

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
