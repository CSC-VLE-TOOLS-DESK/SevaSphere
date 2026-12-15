SEVASPHERE SEO TITLES - BATCH 2 (91 pages: 76 tools + 15 ledger / manager pages)
Copy all .html files from this zip into C:\\Projects\\SevaSphere (replace the old ones), then:
  git add .
  git commit -m "SEO titles batch 2"
  git push
Do this after batch 1. Then in Google Search Console use URL Inspection > Request indexing for your most important pages (Google allows about 10 a day).
before-after.csv lists old and new text for every page (opens in Excel).

Changed on each page (all match): <title>, meta description, og and twitter title/description, the JSON-LD description, and the visible H1 on tool pages.
Rules kept: main keyword first, 60 characters or less, ends with | SevaSphere, every title different, descriptions 132 to 159 characters.
Nothing else changed: tool code, canonical links, card names and site.js are the same.

Ledger pages (shop, kirana, medical, sweet, book, cloth, garment, insurance): these pages put the shop owner's name in the browser tab.
They used to replace the title for every visitor with a plain name like "Shop Ledger". Now the new SEO title stays unless the owner has typed their own shop name.
(Tested: a custom shop name still shows in the tab.) Their big page heading is left as it is.

Left alone on purpose:
- tools_website_planner, tools_website_studio, tools_handwriting_remover, tools_smart_board: marked noindex or coming soon, so Google does not list them.
- tools_pdf_merge, tools_pdf_split, tools_passport_photo_sheet, tools_resume_builder, tools_photo_signature_joiner, tools_photo_name_joiner: copies that point (canonical) to a main page.
- service_*.html checklist pages, category pages (cat-*.html), About, Contact, Privacy: not tools. Say the word and I will do the service pages next.
