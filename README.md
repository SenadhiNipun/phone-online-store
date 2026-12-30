# Phone Shop

**Live demo:** https://senadhinipun.github.io/phone-online-store/

Low cost online store. `site/` is the website, `google-sheet/` is the optional product and order manager.
The demo uses sample products, and demo orders are not sent anywhere.

## 1. Shop details
Open `site/config.js` and fill in the WhatsApp number, phone, address and bank details.
Until a WhatsApp number or Google Sheet is added, checkout runs as a demo and sends nothing.

## 2. Products
**Simple way:** edit `site/products.js`, then upload the site again after every change.

**Google Sheet way:**
1. Create a new Google Sheet. Open Extensions > Apps Script and paste in `google-sheet/Code.gs`.
2. Run `setup` once and allow access. It creates the Products and Orders tabs.
3. In the Products tab, use File > Import > Upload to import `google-sheet/products.csv` ("Replace current sheet"). Change the samples to your products.
4. In Apps Script: Deploy > New deployment > Web app. Execute as **Me**, access **Anyone**.
5. Copy the web app URL into `sheetUrl` in `site/config.js`.

Orders appear in the Orders tab. Stock does not go down by itself: lower it when you confirm an order.
If you change `Code.gs` later, deploy a new version.

Categories: phones, used, foldables, tablets, watches, audio, power, cases.

Second-hand phones: use the category `used`, and fill in `condition` (Like new, Very good or Good), `battery` (battery health in %) and `newPrice` (price of a new one, optional). Add each phone as its own product with stock 1 and its own photos.

Photos: put files in `site/images/` and write `images/name.jpg` in the image column, or use an `https://` link. For more than one photo, put ` | ` between them.
Use only photos you are allowed to use.
The photos in `site/images/demo/` are for the demo only and belong to their owners. Replace them before the real shop opens.

## 3. Go online
1. Set `sampleMode: false` in `site/config.js` when the real products are in.
2. In Cloudflare, create a Pages project with direct upload and upload the `site` folder.
3. Connect your own domain in the project's custom domain settings.
4. Place a test order from your phone before you share the link.

## Update the GitHub Pages demo
Commit your changes, then run:

    git push origin main
    git subtree push --prefix site origin gh-pages
