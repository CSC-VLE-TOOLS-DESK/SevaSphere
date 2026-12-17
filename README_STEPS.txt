SEVASPHERE BRANDING + ADDRESS FIX
Do these steps once. Official address: https://csc-vle-tools-desk.github.io/SevaSphere/

1) Copy everything inside repo-root-files into the ROOT of your SevaSphere repo (same folder as index.html). Say Replace for the files that already exist:
   favicon.ico, favicon-32.png, favicon.svg, apple-touch-icon.png, icon-192.png, icon-512.png, icon-maskable-512.png, og-image.png, site.webmanifest
2) Put apply-branding-seo.ps1 in the repo root and, in the VS Code terminal opened on that folder, run:
   powershell -ExecutionPolicy Bypass -File .\apply-branding-seo.ps1
   It must print "Lines still containing SevaSphere: 0".
3) Commit and push:
   git add .
   git commit -m "Official logo and address fix"
   git push
4) After 2 minutes open https://csc-vle-tools-desk.github.io/SevaSphere/sitemap.xml. Every address in it must start with .../SevaSphere/
5) Google Search Console (free): add the property https://csc-vle-tools-desk.github.io/SevaSphere/ (URL prefix), verify, then Sitemaps -> add sitemap.xml. Then URL Inspection -> index.html -> Request indexing. Do the same for 5 main tool pages.
6) Bing Webmaster Tools (free): import the site from Google Search Console and submit the sitemap.
7) Facebook preview refresh: open https://developers.facebook.com/tools/debug/ , paste the site address, press Scrape Again. WhatsApp also refreshes after the new og-image is live.
8) Use the posters in the posters folder. Their QR codes open the correct address (tested).

Share: share-messages.txt has ready messages in Hindi and English.
