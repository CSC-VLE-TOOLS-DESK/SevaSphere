SEVASPHERE SEO TITLES - BATCH 1 (12 tools)
Copy these 12 .html files into C:\\Projects\\SevaSphere (replace the old ones), then:
  git add .
  git commit -m "SEO titles batch 1"
  git push
After about a minute, check the page source or the browser tab title.
Then in Google Search Console use URL Inspection > Request indexing for the 12 pages.

Changed in each file (all four match): <title>, meta description, og:title / og:description,
twitter:title / twitter:description, the JSON-LD description, and the visible H1.
Nothing else was touched: canonical links, tool code, tool names on the cards and site.js are the same.
Every title is 60 characters or less, ends with | SevaSphere and is different from the others.
before-after.csv lists the old and new text (opens in Excel).

Words changed from your guide so every claim is true for the tool:
- "exact 20KB/50KB" -> "under 20KB, 50KB or 100KB" (the tool fits under your limit).
- "works offline" removed (the site has no offline mode). Used "files stay in your browser, no upload" (checked: no upload code).
- Resume title: "Haryana & Indian Format" -> "Hindi & English" (what the page really offers).

Pages left alone on purpose: tools_pdf_merge, tools_pdf_split, tools_passport_photo_sheet, tools_resume_builder and
tools_photo_signature_joiner are copies that point (canonical) to a main page, so Google ignores their titles.
