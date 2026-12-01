/* SevaSphere: shared site script (header, footer, tool registry, home page, helpers) */
(function () {
  'use strict';

  /* ---------- Tool registry: single source of truth for the home page ---------- */
  var CATS = [
    { id: 'resize', name: 'Resize & Compress', icon: 'fa-crop-simple' },
    { id: 'edit', name: 'Background & Photo Edit', icon: 'fa-wand-magic-sparkles' },
    { id: 'sheets', name: 'Photo Sheets & Print', icon: 'fa-print' },
    { id: 'pdf', name: 'PDF Tools', icon: 'fa-file-pdf' },
    { id: 'idprint', name: 'ID Card Print', icon: 'fa-id-card' },
    { id: 'idmake', name: 'ID Card Makers', icon: 'fa-address-card' },
    { id: 'cards', name: 'Cards, Stamps & Stickers', icon: 'fa-stamp' },
    { id: 'govt', name: 'Govt Applications & Affidavits', icon: 'fa-landmark' },
    { id: 'docs', name: 'Resume, Documents & Text', icon: 'fa-file-lines' },
    { id: 'ai', name: 'AI & Writing Tools', icon: 'fa-wand-magic-sparkles' },
    { id: 'webgen', name: 'Website Tools', icon: 'fa-globe' },
    { id: 'ledger', name: 'Ledger & Khata Books', icon: 'fa-book-open' },
    { id: 'bill', name: 'Receipts & Billing', icon: 'fa-receipt' },
    { id: 'calc', name: 'Calculators', icon: 'fa-calculator' },
    { id: 'exam', name: 'Exam & Education', icon: 'fa-graduation-cap' },
    { id: 'studio', name: 'Scanner, Album & Wedding Studio', icon: 'fa-camera-retro' },
    { id: 'citizen', name: 'Citizen Services', icon: 'fa-handshake-angle' },
    { id: 'promo', name: 'Promo Makers', icon: 'fa-bullhorn' },
    { id: 'util', name: 'Quick Utilities', icon: 'fa-bolt' },
    { id: 'kids', name: 'Kids Corner', icon: 'fa-child-reaching' }
  ];

  var TOOLS = [
    // Photo & image
    ['tools_photo_resizer', 'Photo Resizer', 'Crop and resize a photo to exact pixels or mm and a maximum file size in KB.', 'photo', 'fa-crop-simple'],
    ['tools_sign_resizer', 'Signature Resizer', 'Crop and shrink a signature to the size and KB limit of a job form.', 'photo', 'fa-signature'],
    ['tools_thumb_resizer', 'Thumb Impression Resizer', 'Crop and resize left or right thumb impression for applications.', 'photo', 'fa-fingerprint'],
    ['tools_image_compressor', 'Image Compressor', 'Reduce image size to a target KB without changing its dimensions.', 'photo', 'fa-compress'],
    ['tools_image_converter_pro', 'Image Converter', 'Convert images between JPG, PNG and WebP.', 'photo', 'fa-right-left'],
    ['tools_image_crop', 'Image Crop Tool', 'Crop images with free or fixed aspect ratios.', 'photo', 'fa-crop'],
    ['tools_bg_remover', 'Background Remover (Single Colour)', 'Remove one plain background colour. For many colours use Background Remover Pro or AI Background Remover.', 'photo', 'fa-wand-magic-sparkles'],
    ['tools_bg_remover_pro', 'Background Remover Pro', 'Remove a photo background with hair detail, brush touch-up and colour fill.', 'photo', 'fa-eraser'],
    ['tools_ai_bg_remover', 'AI Background Remover', 'AI cut-out for any photo background with fine hair edges and colour fill.', 'photo', 'fa-robot'],
    ['tools_jpg_png_converter', 'JPG / PNG Converter & Compressor', 'Convert JPG, PNG and WebP, resize and compress to a KB limit.', 'photo', 'fa-photo-film'],
    ['tools_image_merger', 'Image Merger', 'Join images vertically or horizontally with spacing and background colour.', 'photo', 'fa-table-cells-large'],
    ['tools_ai_passport_studio', 'Passport & Stamp Photo Studio', 'Make passport and stamp size photo sheets with a background colour and cut lines.', 'photo', 'fa-user-large'],
    ['tools_name_date_photo', 'Name & Date on Photo', 'Add the candidate name and date strip below a photo for job forms.', 'photo', 'fa-calendar-day'],
    ['tools_photo_sign_joiner', 'Photo & Signature Joiner', 'Join photo and signature into a single image with adjustable border.', 'photo', 'fa-object-group'],
    ['tools_image_text_extractor', 'Image Text Extractor (OCR)', 'Read text from an image in English or Hindi and copy it.', 'photo', 'fa-font'],
    ['tools_handwriting_converter', 'Handwriting to Text: Advanced OCR & Cursive Helper', 'Read handwriting from photos with crop, straighten and word check. Save Word, PDF or text. English and Hindi.', 'docs', 'fa-pen-fancy'],
    ['web-search', 'Web Search', 'Search Google, Bing, YouTube or Maps, or open any website. Results open in a new tab.', 'util', 'fa-magnifying-glass'],
    ['tools_whatsapp_image_print', 'WhatsApp Image Print', 'Enhance and print many images on A4 pages in a grid.', 'photo', 'fa-print'],
    // ID cards and print
    ['tools_admit_card_holder', 'Admit Card Holder', 'Printable admit card holder layouts.', 'id', 'fa-ticket'],
    // Citizen Services (v4.19)
    ['service_register', 'Service Register', 'Token, status and collection register for customers. Export to CSV.', 'citizen', 'fa-clipboard-list'],
    ['service_rates', 'Service Rate Card', 'Set govt. fee and your service charge for all 72 services in one table.', 'citizen', 'fa-indian-rupee-sign'],
    ['service_aadhaar_address_update', 'Aadhaar Address Update', 'Checklist, fee total, WhatsApp message and slip for Aadhaar Address Update.', 'citizen', 'fa-fingerprint'],
    ['service_aadhaar_npci_link', 'Aadhaar NPCI Link', 'Checklist, fee total, WhatsApp message and slip for Aadhaar NPCI Link.', 'citizen', 'fa-fingerprint'],
    ['service_aadhaar_pan_link', 'Aadhaar-PAN Link', 'Checklist, fee total, WhatsApp message and slip for Aadhaar-PAN Link.', 'citizen', 'fa-fingerprint'],
    ['service_aadhaar_pvc_card', 'Aadhaar PVC Card', 'Checklist, fee total, WhatsApp message and slip for Aadhaar PVC Card.', 'citizen', 'fa-fingerprint'],
    ['service_aadhaar_deactivation', 'Aadhaar Deactivation', 'Checklist, fee total, WhatsApp message and slip for Aadhaar Deactivation.', 'citizen', 'fa-fingerprint'],
    ['service_voter_aadhaar_link', 'Voter Aadhaar Link', 'Checklist, fee total, WhatsApp message and slip for Voter Aadhaar Link.', 'citizen', 'fa-fingerprint'],
    ['service_dl_aadhaar_link', 'DL Aadhaar Link', 'Checklist, fee total, WhatsApp message and slip for DL Aadhaar Link.', 'citizen', 'fa-fingerprint'],
    ['service_rc_aadhaar_link', 'RC Aadhaar Link', 'Checklist, fee total, WhatsApp message and slip for RC Aadhaar Link.', 'citizen', 'fa-fingerprint'],
    ['service_fastag_kyv', 'FASTag KYV', 'Checklist, fee total, WhatsApp message and slip for FASTag KYV.', 'citizen', 'fa-fingerprint'],
    ['service_learners_license', 'Learners License', 'Checklist, fee total, WhatsApp message and slip for Learners License.', 'citizen', 'fa-car'],
    ['service_permanent_dl', 'Permanent DL', 'Checklist, fee total, WhatsApp message and slip for Permanent DL.', 'citizen', 'fa-car'],
    ['service_duplicate_driving_license', 'Duplicate Driving License', 'Checklist, fee total, WhatsApp message and slip for Duplicate Driving License.', 'citizen', 'fa-car'],
    ['service_dl_address_change', 'DL Address Change', 'Checklist, fee total, WhatsApp message and slip for DL Address Change.', 'citizen', 'fa-car'],
    ['service_international_driving_license_permit_idp', 'International Driving License Permit (IDP)', 'Checklist, fee total, WhatsApp message and slip for International Driving License Permit (IDP).', 'citizen', 'fa-car'],
    ['service_hsrp', 'HSRP', 'Checklist, fee total, WhatsApp message and slip for HSRP.', 'citizen', 'fa-car'],
    ['service_vehicle_challan_payment', 'Vehicle Challan Payment', 'Checklist, fee total, WhatsApp message and slip for Vehicle Challan Payment.', 'citizen', 'fa-car'],
    ['service_vehicle_tax', 'Vehicle Tax', 'Checklist, fee total, WhatsApp message and slip for Vehicle Tax.', 'citizen', 'fa-car'],
    ['service_color_code_sticker', 'Color Code Sticker', 'Checklist, fee total, WhatsApp message and slip for Color Code Sticker.', 'citizen', 'fa-car'],
    ['service_puc_download_pollution', 'PUC Download (Pollution)', 'Checklist, fee total, WhatsApp message and slip for PUC Download (Pollution).', 'citizen', 'fa-car'],
    ['service_caste_certificate_haryana', 'Caste Certificate - Haryana', 'Checklist, fee total, WhatsApp message and slip for Caste Certificate - Haryana.', 'citizen', 'fa-certificate'],
    ['service_caste_certificate_maharashtra', 'Caste Certificate - Maharashtra', 'Checklist, fee total, WhatsApp message and slip for Caste Certificate - Maharashtra.', 'citizen', 'fa-certificate'],
    ['service_karnataka_caste', 'Karnataka Caste', 'Checklist, fee total, WhatsApp message and slip for Karnataka Caste.', 'citizen', 'fa-certificate'],
    ['service_income_certificate_haryana', 'Income Certificate - Haryana', 'Checklist, fee total, WhatsApp message and slip for Income Certificate - Haryana.', 'citizen', 'fa-certificate'],
    ['service_income_certificate_maharashtra', 'Income Certificate - Maharashtra', 'Checklist, fee total, WhatsApp message and slip for Income Certificate - Maharashtra.', 'citizen', 'fa-certificate'],
    ['service_karnataka_income', 'Karnataka Income', 'Checklist, fee total, WhatsApp message and slip for Karnataka Income.', 'citizen', 'fa-certificate'],
    ['service_domicile_certificate_maharashtra', 'Domicile Certificate - Maharashtra', 'Checklist, fee total, WhatsApp message and slip for Domicile Certificate - Maharashtra.', 'citizen', 'fa-certificate'],
    ['service_pcc', 'PCC', 'Checklist, fee total, WhatsApp message and slip for PCC.', 'citizen', 'fa-certificate'],
    ['service_police_clearance_certificate', 'Police Clearance Certificate', 'Checklist, fee total, WhatsApp message and slip for Police Clearance Certificate.', 'citizen', 'fa-certificate'],
    ['service_background_verification', 'Background Verification', 'Checklist, fee total, WhatsApp message and slip for Background Verification.', 'citizen', 'fa-certificate'],
    ['service_senior_citizen_card_andhra_pradesh', 'Senior Citizen Card - Andhra Pradesh', 'Checklist, fee total, WhatsApp message and slip for Senior Citizen Card - Andhra Pradesh.', 'citizen', 'fa-certificate'],
    ['service_senior_citizen_card_assam', 'Senior Citizen Card - Assam', 'Checklist, fee total, WhatsApp message and slip for Senior Citizen Card - Assam.', 'citizen', 'fa-certificate'],
    ['service_senior_citizen_card_karnataka', 'Senior Citizen Card - Karnataka', 'Checklist, fee total, WhatsApp message and slip for Senior Citizen Card - Karnataka.', 'citizen', 'fa-certificate'],
    ['service_senior_citizen_card_maharashtra', 'Senior Citizen Card - Maharashtra', 'Checklist, fee total, WhatsApp message and slip for Senior Citizen Card - Maharashtra.', 'citizen', 'fa-certificate'],
    ['service_7_12_extract_8a_digital_property_card', '7/12 Extract, 8A & Digital Property Card', 'Checklist, fee total, WhatsApp message and slip for 7/12 Extract, 8A & Digital Property Card.', 'citizen', 'fa-certificate'],
    ['service_abha_service', 'ABHA Service', 'Checklist, fee total, WhatsApp message and slip for ABHA Service.', 'citizen', 'fa-hand-holding-heart'],
    ['service_apaar_id', 'Apaar ID', 'Checklist, fee total, WhatsApp message and slip for Apaar ID.', 'citizen', 'fa-hand-holding-heart'],
    ['service_atal_pension_yojana', 'Atal Pension Yojana', 'Checklist, fee total, WhatsApp message and slip for Atal Pension Yojana.', 'citizen', 'fa-hand-holding-heart'],
    ['service_ayushman_service', 'Ayushman Service', 'Checklist, fee total, WhatsApp message and slip for Ayushman Service.', 'citizen', 'fa-hand-holding-heart'],
    ['service_e_shram_card', 'e-Shram Card', 'Checklist, fee total, WhatsApp message and slip for e-Shram Card.', 'citizen', 'fa-hand-holding-heart'],
    ['service_farmer_id_creation', 'Farmer ID Creation', 'Checklist, fee total, WhatsApp message and slip for Farmer ID Creation.', 'citizen', 'fa-hand-holding-heart'],
    ['service_pm_internship_registration', 'PM Internship Registration', 'Checklist, fee total, WhatsApp message and slip for PM Internship Registration.', 'citizen', 'fa-hand-holding-heart'],
    ['service_pm_kisan_samman_nidhi', 'PM Kisan Samman Nidhi', 'Checklist, fee total, WhatsApp message and slip for PM Kisan Samman Nidhi.', 'citizen', 'fa-hand-holding-heart'],
    ['service_pm_kisan_ekyc_mobile_update', 'PM-Kisan eKYC & Mobile Update', 'Checklist, fee total, WhatsApp message and slip for PM-Kisan eKYC & Mobile Update.', 'citizen', 'fa-hand-holding-heart'],
    ['service_pmjjby', 'PMJJBY', 'Checklist, fee total, WhatsApp message and slip for PMJJBY.', 'citizen', 'fa-hand-holding-heart'],
    ['service_pmsby', 'PMSBY', 'Checklist, fee total, WhatsApp message and slip for PMSBY.', 'citizen', 'fa-hand-holding-heart'],
    ['service_udid_service', 'UDID Service', 'Checklist, fee total, WhatsApp message and slip for UDID Service.', 'citizen', 'fa-hand-holding-heart'],
    ['service_lpg_kyc_pmuy', 'LPG KYC / PMUY', 'Checklist, fee total, WhatsApp message and slip for LPG KYC / PMUY.', 'citizen', 'fa-hand-holding-heart'],
    ['service_maha_dbt_scholarship', 'MAHA DBT Scholarship', 'Checklist, fee total, WhatsApp message and slip for MAHA DBT Scholarship.', 'citizen', 'fa-hand-holding-heart'],
    ['service_samagra_e_kyc', 'SAMAGRA e-KYC', 'Checklist, fee total, WhatsApp message and slip for SAMAGRA e-KYC.', 'citizen', 'fa-hand-holding-heart'],
    ['service_epfo_nomination', 'EPFO Nomination', 'Checklist, fee total, WhatsApp message and slip for EPFO Nomination.', 'citizen', 'fa-hand-holding-heart'],
    ['service_new_passport', 'New Passport', 'Checklist, fee total, WhatsApp message and slip for New Passport.', 'citizen', 'fa-passport'],
    ['service_passport_renewal', 'Passport Renewal', 'Checklist, fee total, WhatsApp message and slip for Passport Renewal.', 'citizen', 'fa-passport'],
    ['service_new_voter_card', 'New Voter Card', 'Checklist, fee total, WhatsApp message and slip for New Voter Card.', 'citizen', 'fa-passport'],
    ['service_voter_card_correction', 'Voter Card Correction', 'Checklist, fee total, WhatsApp message and slip for Voter Card Correction.', 'citizen', 'fa-passport'],
    ['service_fssai_food_license_renewal', 'FSSAI Food License Renewal', 'Checklist, fee total, WhatsApp message and slip for FSSAI Food License Renewal.', 'citizen', 'fa-briefcase'],
    ['service_fssai_new_food_license', 'FSSAI New Food License', 'Checklist, fee total, WhatsApp message and slip for FSSAI New Food License.', 'citizen', 'fa-briefcase'],
    ['service_gstin_verification', 'GSTIN Verification', 'Checklist, fee total, WhatsApp message and slip for GSTIN Verification.', 'citizen', 'fa-briefcase'],
    ['service_gst_registration', 'GST Registration', 'Checklist, fee total, WhatsApp message and slip for GST Registration.', 'citizen', 'fa-briefcase'],
    ['service_udyam_registration', 'Udyam Registration', 'Checklist, fee total, WhatsApp message and slip for Udyam Registration.', 'citizen', 'fa-briefcase'],
    ['service_fti_ttp_registration', 'FTI-TTP Registration', 'Checklist, fee total, WhatsApp message and slip for FTI-TTP Registration.', 'citizen', 'fa-briefcase'],
    ['service_llp_registration', 'LLP Registration', 'Checklist, fee total, WhatsApp message and slip for LLP Registration.', 'citizen', 'fa-briefcase'],
    ['service_dsc_registration', 'DSC Registration', 'Checklist, fee total, WhatsApp message and slip for DSC Registration.', 'citizen', 'fa-briefcase'],
    ['service_opc_registration', 'OPC Registration', 'Checklist, fee total, WhatsApp message and slip for OPC Registration.', 'citizen', 'fa-briefcase'],
    ['service_shopact', 'SHOPACT', 'Checklist, fee total, WhatsApp message and slip for SHOPACT.', 'citizen', 'fa-briefcase'],
    ['service_affidavit_creation', 'Affidavit Creation', 'Checklist, fee total, WhatsApp message and slip for Affidavit Creation.', 'citizen', 'fa-scale-balanced'],
    ['service_rental_agreement_commercial_residential', 'Rental Agreement (Commercial/Residential)', 'Checklist, fee total, WhatsApp message and slip for Rental Agreement (Commercial/Residential).', 'citizen', 'fa-scale-balanced'],
    ['service_will', 'Will', 'Checklist, fee total, WhatsApp message and slip for Will.', 'citizen', 'fa-scale-balanced'],
    ['service_noc', 'NOC', 'Checklist, fee total, WhatsApp message and slip for NOC.', 'citizen', 'fa-scale-balanced'],
    ['service_power_of_attorney', 'Power of Attorney', 'Checklist, fee total, WhatsApp message and slip for Power of Attorney.', 'citizen', 'fa-scale-balanced'],
    ['service_ckyc', 'CKYC', 'Checklist, fee total, WhatsApp message and slip for CKYC.', 'citizen', 'fa-scale-balanced'],
    ['service_name_change_gazette', 'Name Change Gazette', 'Checklist, fee total, WhatsApp message and slip for Name Change Gazette.', 'citizen', 'fa-scale-balanced'],
    ['service_mobile_phone_lost_complaint', 'Mobile Phone Lost Complaint', 'Checklist, fee total, WhatsApp message and slip for Mobile Phone Lost Complaint.', 'citizen', 'fa-scale-balanced'],
    // PDF
    ['tools_jpg_to_pdf', 'JPG to PDF', 'Turn JPG and PNG images into one PDF.', 'pdf', 'fa-file-image'],
    ['tools_pdf_merger', 'PDF Merger', 'Join several PDF files into one.', 'pdf', 'fa-object-ungroup'],
    ['tools_pdf_to_jpg', 'PDF to JPG', 'Convert PDF pages to JPG images or extract all pictures from a PDF.', 'pdf', 'fa-file-image'],
    ['tools_pdf_splitter', 'PDF Splitter', 'Split a PDF into pages or page ranges.', 'pdf', 'fa-scissors'],
    ['tools_pdf_watermark', 'PDF Watermark', 'Add a text watermark to every page of a PDF.', 'pdf', 'fa-droplet'],
    ['tools_pdf_compressor', 'PDF Compressor', 'Reduce PDF size to 100 KB, 200 KB, 500 KB or 1 MB for form upload.', 'pdf', 'fa-file-zipper'],
    ['tools_word_to_pdf', 'Word to PDF', 'Convert a .docx file to PDF (text, tables and basic formatting).', 'pdf', 'fa-file-word'],
    // Govt
    ['haryana-application-generator', 'Application Generator', 'Ready application letters for common government services, in English and Hindi.', 'govt', 'fa-file-signature'],
    ['tools_affidavit_format', 'Affidavit Formats', 'Common affidavit formats ready to fill and print.', 'govt', 'fa-gavel'],
    ['tools_bank_application', 'Bank Applications', 'Bank letters and application formats.', 'govt', 'fa-building-columns'],
    ['tools_agreement_format_generator', 'Agreement Generator', 'Rent and other agreement formats.', 'govt', 'fa-handshake'],
    // Docs
    ['haryana-resume-generator', 'Resume Builder', 'Resume maker with several templates.', 'docs', 'fa-id-badge'],
    // Shop management and image/document studio
    ['shop-ledger', 'Shop Ledger', 'Track shop income, expenses, cash-in-hand and daily closing reports.', 'bill', 'fa-book-open'],
    ['pro-studio', 'Pro Studio', 'Document cropping, photo editing, ID card layouts and print tools.', 'photo', 'fa-wand-magic-sparkles'],
    ['stock-ledger', 'Stock Ledger', 'Record option, future and stock buy/sell with charges, daily to yearly profit and loss.', 'bill', 'fa-chart-line'],
    ['house-expense', 'House Expense', 'Home income and expense diary: daily, monthly and yearly with budgets and print.', 'bill', 'fa-house-chimney'],
    ['insurance-ledger', 'Insurance Ledger', 'Policies, renewal reminders with WhatsApp, premium collection, deposits, commission and GST for insurance agents.', 'bill', 'fa-shield-halved'],
    ['medical-store-ledger', 'Medical Store Ledger', 'Medicine stock with batch no and expiry alerts, buying, selling bills, transport expense, GST and profit.', 'bill', 'fa-pills'],
    ['book-shop-ledger', 'Book Shop Ledger', 'Books and stationery stock, buying with trade discount, selling bills, transport expense, GST and party dues.', 'bill', 'fa-book'],
    ['sweet-shop-ledger', 'Sweet Shop Ledger', 'Sweet names dropdown, sell by weight and price, stock, raw material buying, employee salary records and daily to yearly reports.', 'bill', 'fa-cookie-bite'],
    ['kirana-store-ledger', 'Kirana Store Ledger', 'Items by weight and price, stock, buying, udhaar customers, employee salary records and daily to yearly reports.', 'bill', 'fa-basket-shopping'],
    ['garment-store-ledger', 'Garment Store Ledger', 'Readymade garments with size-wise stock, colour and brand, billing, returns, udhaar khata, staff salary and reports.', 'bill', 'fa-shirt'],
    ['cloth-shop-ledger', 'Cloth Shop Ledger', 'Sell fabric by meter with quick cuts, than and roll purchase, udhaar khata, staff salary and daily to yearly reports.', 'bill', 'fa-scroll'],
    // Billing
    ['tools_bill_receipt_generator', 'Bill & Receipt Generator', 'Receipts for utility, recharge and other payments.', 'bill', 'fa-receipt'],
    // Calculators
    ['tools_age_calculator', 'Age Calculator', 'Exact age on a cut-off date for exams.', 'calc', 'fa-cake-candles'],
    ['tools_date_calculator', 'Date Calculator', 'Days between dates, or add and subtract days.', 'calc', 'fa-calendar-days'],
    ['tools_percentage_calculator', 'Percentage Calculator', 'Percent of, percent change and marks percentage.', 'calc', 'fa-percent'],
    ['tools_loan_emi_calculator', 'Loan EMI Calculator', 'EMI, total interest and repayment schedule.', 'calc', 'fa-indian-rupee-sign'],
    ['tools_cgpa_calculator', 'CGPA Calculator', 'CGPA and SGPA to percentage and back.', 'calc', 'fa-chart-simple'],
    ['tools_gold_silver_rate', 'Gold & Silver Value Calculator', 'Enter today\'s rate and get value by weight and purity.', 'calc', 'fa-coins'],
    ['tools_margin_calculator', 'Margin Calculator', 'Find profit, margin %, markup % and selling price from cost, with GST and quantity.', 'calc', 'fa-sack-dollar'],
    ['tools_simple_calculator', 'Simple Calculator', 'A clean calculator with percent, brackets, history and keyboard support.', 'calc', 'fa-calculator'],
    ['tools_bmi_calculator', 'BMI Calculator', 'Find BMI and the healthy weight range from height and weight.', 'calc', 'fa-weight-scale'],
    ['tools_unit_converter', 'Unit Converter', 'Convert length, weight, area, volume, speed and temperature, including gaj, acre, tola and quintal.', 'calc', 'fa-ruler-combined'],
    // Exam
    ['tools_typing_test', 'Typing Test & Lessons', 'Learn typing with a keyboard guide, finger colours and lessons, then test your speed. English and Hindi (Inscript).', 'exam', 'fa-keyboard'],
    // Kids
    ['kids-corner', 'Kids Corner', 'Picture games and lessons for KG to Class 5 in English and Hindi: letters, numbers, tables, stories and quizzes. Opens the Kids Corner website.', 'kids', 'fa-child-reaching'],
    // Utilities
    ['tools_qr_code_generator', 'QR Code Generator', 'QR codes for text, links, UPI and WhatsApp.', 'util', 'fa-qrcode'],
    ['tools_promo_maker', 'Promo Maker', 'Poster and message maker for WhatsApp, Facebook, Instagram, X and Telegram with picture, points and a link button.', 'util', 'fa-bullhorn'],
    ['tools_whatsapp_promo_maker', 'WhatsApp Promo Maker', 'Make a WhatsApp poster and message with a picture, bullet or numbered points and a link button.', 'promo', 'fa-share-nodes'],
    ['tools_facebook_promo_maker', 'Facebook Promo Maker', 'Make a Facebook post text and poster with a picture, points and a link button.', 'promo', 'fa-share-nodes'],
    ['tools_instagram_promo_maker', 'Instagram Promo Maker', 'Make an Instagram caption with hashtags and a 4:5 poster with a picture and points.', 'promo', 'fa-share-nodes'],
    ['tools_x_promo_maker', 'X Promo Maker', 'Make a short X (Twitter) post within 280 letters and a poster with a picture and points.', 'promo', 'fa-share-nodes'],
    ['tools_telegram_promo_maker', 'Telegram Promo Maker', 'Make a Telegram message and poster with a picture, points and a link, ready for your channel.', 'promo', 'fa-share-nodes'],
    ['tools_whatsapp_ultimate', 'WhatsApp Direct Message', 'Open a WhatsApp chat with any number without saving it.', 'util', 'fa-whatsapp'],
    ['tools_rgb_hex_converter', 'RGB to HEX Converter', 'Convert RGB, HEX and HSL colour codes, pick a colour and check text contrast.', 'util', 'fa-palette'],
    ['tools_stopwatch', 'Stop Watch', 'Online stop watch with laps, keyboard keys and CSV download.', 'util', 'fa-stopwatch'],
    ['tools_pvc_id_print', 'PVC ID Card Print', 'Crop front and back of an ID and print them at card size on A4.', 'id', 'fa-credit-card'],
    ['tools_pan_aadhaar_print', 'PAN & Aadhaar Print', 'Print PAN, Aadhaar and similar cards at actual size, front and back.', 'id', 'fa-address-card'],
    ['tools_student_id_creator', 'Student ID Card Creator', 'Create school and college ID cards and print many per sheet.', 'id', 'fa-user-graduate'],
    ['tools_farmer_id_maker', 'Farmer ID Card Maker', 'Make farmer ID cards with land details and print them.', 'id', 'fa-tractor'],
    ['tools_visiting_card_maker', 'Visiting Card Maker', 'Design a visiting card and print 10 per A4 sheet.', 'id', 'fa-address-book'],
    ['tools_notebook_sticker', 'Notebook Sticker Maker', 'Print name labels for notebooks on an A4 sheet.', 'id', 'fa-tag'],
    ['tools_csc_stamp_maker', 'Stamp Maker', 'Design a round or rectangle stamp image for your shop.', 'id', 'fa-stamp'],
    ['tools_mppeb_template', 'MPPEB Document Editor', 'Type or paste text and format it A4 ready for print as per common exam board layouts.', 'govt', 'fa-pen-to-square'],
    ['tools_biodata_maker', 'Marriage Biodata Maker', 'Create a biodata with photo and print it.', 'docs', 'fa-heart'],
    ['tools_cover_letter_generator', 'Cover Letter Generator', 'Write a job cover letter from a few details.', 'docs', 'fa-envelope-open-text'],
    ['tools_invoice_generator', 'Invoice Generator', 'GST or simple invoices with item table and totals.', 'bill', 'fa-file-invoice'],
    ['tools_salary_slip_generator', 'Salary Slip Generator', 'Monthly salary slip with earnings and deductions.', 'bill', 'fa-money-check-dollar'],
    ['tools_service_rate_list', 'Service Rate List', 'Editable rate board for your shop. Saved on this device.', 'bill', 'fa-list-check'],
    ['tools_maps_print', 'Map Download & Print', 'World, India and Haryana maps with names, in English or Hindi. Print or download.', 'exam', 'fa-map-location-dot'],
    ['tools_question_paper_maker', 'Question Paper Maker', 'Create a printable question paper with MCQ and descriptive questions.', 'exam', 'fa-file-circle-question'],
    ['tools_pdf_merge', 'PDF Merge', 'Join several PDF files into one (same tool as PDF Merger).', 'pdf', 'fa-object-group'],
    ['tools_pdf_split', 'PDF Split', 'Split or extract pages from a PDF (same tool as PDF Splitter).', 'pdf', 'fa-scissors'],
    ['tools_photo_signature_joiner', 'Photo Signature Joiner', 'Join photo and signature into one image (same tool as Photo & Signature Joiner).', 'photo', 'fa-object-group'],
    ['tools_photo_name_joiner', 'Photo Name Joiner', 'Add name and date below a photo (same tool as Name & Date on Photo).', 'photo', 'fa-calendar-day'],
    ['tools_passport_photo_sheet', 'Passport Photo Sheet', 'Passport photo sheets with cut lines (same tool as Passport & Stamp Photo Studio).', 'photo', 'fa-user-large'],
    ['tools_resume_builder', 'Resume Builder (shortcut)', 'Opens the Resume Builder with several templates.', 'docs', 'fa-id-badge'],
    ['tools_privacy_policy_generator', 'Privacy Policy Generator', 'Create a privacy policy for your website from simple questions. Copy, download or print.', 'docs', 'fa-user-shield'],
    ['tools_disclaimer_generator', 'Disclaimer Generator', 'Create a website disclaimer in minutes. Choose what you need, then copy, download or print.', 'docs', 'fa-scale-balanced'],
    ['tools_about_us_generator', 'About Us Generator', 'Write an About Us page for your shop, CSC or website. Answer a few questions and copy the text.', 'docs', 'fa-circle-info'],
    ['tools_student_id_card', 'Student ID Card', 'Student ID card with photo, front and back, 85.6 × 54 mm.', 'id', 'fa-id-card'],
    ['tools_id_card_print', 'ID Card Print', 'General ID card for staff or members, front and back.', 'id', 'fa-id-card'],
    ['tools_ai_couple_photo', 'AI Couple Photo Creator', 'Make a wedding or couple photo frame from two photos. Heart, arch and round layouts, 8 border styles, AI cut-out.', 'studio', 'fa-heart-circle-check'],
    ['tools_ai_family_photo', 'AI Family Photo Creator', 'Join up to 8 family photos into one frame with names, border styles and AI cut-out.', 'studio', 'fa-people-roof'],
    ['tools_document_album', 'Document Album Creator', 'Arrange Aadhaar, PAN, marksheets and other documents on A4 pages with border, cover page and PDF.', 'studio', 'fa-folder-open'],
    ['tools_idcard_album_cover', 'ID Card Album Cover Creator', 'Make a cover page for an ID card album, with photo, name, border style and the card at real size.', 'studio', 'fa-id-card-clip'],
    ['tools_mobile_cam_scanner', 'Mobile Cam Scanner', 'Scan papers with your phone camera: straighten, clean and save as PDF or JPG.', 'studio', 'fa-camera'],
    ['tools_ai_marriage_biodata', 'AI Marriage Biodata Creator', 'Matrimonial bio-data in English or Hindi with 8 border styles, 4 templates, photo and smart intro line.', 'studio', 'fa-ring'],
    ['tools_multiple_id_card_print', 'Multiple ID Card Print', 'Paste a list and photos to print many ID cards, 10 per A4 page.', 'id', 'fa-people-group'],
    ['tools_translator', 'Translator (Hindi, Haryanvi, Punjabi, Bhojpuri)', 'Translate between English, Hindi, Haryanvi, Punjabi and Bhojpuri in any direction. Copy, download or listen.', 'ai', 'fa-language'],
    ['tools_prompt_generator', 'AI Prompt Generator', 'Pick a category, fill a few details and get a ready-to-paste prompt for ChatGPT, Claude, Gemini, Copilot and more.', 'ai', 'fa-wand-magic-sparkles'],
    ['tools_ai_voice_generator', 'AI Voice Studio', 'Turn Hindi, English or Hinglish text into speech. Preview with your device voice, record it, or make MP3 and WAV with your own AI key.', 'ai', 'fa-microphone'],
    ['tools_smart_notebook', 'Smart Notebook', 'Write notes with formatting, word and sentence helpers and spell check. Saved in your browser. Export TXT, Word, HTML or PDF.', 'ai', 'fa-book-open-reader'],
    ['tools_website_planner', 'Website Planner', 'Lay out your website pages on a canvas with text, images and buttons, then download a ready index.html.', 'webgen', 'fa-diagram-project'],
    ['tools_website_studio', 'Free Website Studio', 'Design a multi-page website on a canvas with 3D buttons, sliders and images. Preview on computer, tablet and phone, then download as ZIP.', 'webgen', 'fa-laptop-code'],
    ['tools_screen_recorder', 'Screen Recorder', 'Record a tab, window or the whole screen in your browser, then play, edit and download the video. No API key needed.', 'util', 'fa-video'],
    ['tools_paint', 'Paint', 'Draw and edit pictures: brush, shapes, text, fill, crop with 8 pins, layers, filters, save as PNG or JPG and print.', 'edit', 'fa-paintbrush'],
    ['tools_smart_board', 'Smart Board', 'Digital whiteboard for teaching and meetings: pen, shapes, text, sticky notes, pictures fitted with 4 pins, pages, recording and PDF save.', 'exam', 'fa-chalkboard-user'],
    ['tools_word_counter', 'Word Counter', 'Count words, characters, sentences and paragraphs, with reading time. Hindi and English.', 'docs', 'fa-arrow-down-1-9'],
    ['tools_text_case_converter', 'Text Case Converter', 'Change text to UPPERCASE, lowercase, Title Case or Sentence case. Also removes extra spaces.', 'docs', 'fa-font'],
    ['tools_password_generator', 'Password Generator', 'Make strong random passwords. Made in your browser and never sent anywhere.', 'util', 'fa-key'],
  ].map(function (t) { return { file: t[0], name: t[1], desc: t[2], cat: t[3], icon: t[4] }; });
  /* v23: shorter categories; duplicates and Kids Corner are not listed in All Tools (their pages still work) */
  var NEWCAT = { 'shop-ledger': 'ledger', 'kirana-store-ledger': 'ledger', 'medical-store-ledger': 'ledger', 'sweet-shop-ledger': 'ledger', 'cloth-shop-ledger': 'ledger', 'garment-store-ledger': 'ledger', 'book-shop-ledger': 'ledger', 'insurance-ledger': 'ledger', 'stock-ledger': 'ledger', 'house-expense': 'ledger', tools_privacy_policy_generator: 'webgen', tools_disclaimer_generator: 'webgen', tools_about_us_generator: 'webgen', tools_photo_resizer: 'resize', tools_sign_resizer: 'resize', tools_thumb_resizer: 'resize', tools_image_compressor: 'resize', tools_image_converter_pro: 'resize', tools_jpg_png_converter: 'resize', tools_image_crop: 'resize',
    tools_bg_remover: 'edit', tools_bg_remover_pro: 'edit', tools_ai_bg_remover: 'edit', tools_name_date_photo: 'edit', tools_photo_sign_joiner: 'edit', tools_image_merger: 'edit', tools_paint: 'edit',
    tools_ai_passport_studio: 'sheets', tools_whatsapp_image_print: 'sheets', 'pro-studio': 'sheets', tools_image_text_extractor: 'docs',
    tools_pvc_id_print: 'idprint', tools_pan_aadhaar_print: 'idprint', tools_id_card_print: 'idprint', tools_multiple_id_card_print: 'idprint', tools_admit_card_holder: 'idprint',
    tools_student_id_creator: 'idmake', tools_student_id_card: 'idmake', tools_farmer_id_maker: 'idmake',
    tools_visiting_card_maker: 'cards', tools_notebook_sticker: 'cards', tools_csc_stamp_maker: 'cards' };
  var HIDE = { tools_smart_board: 1, tools_translator: 1, tools_prompt_generator: 1, tools_ai_voice_generator: 1, tools_smart_notebook: 1, tools_handwriting_remover: 1, tools_image_text_extractor: 1, tools_handwriting_converter: 1, tools_whatsapp_promo_maker: 1, tools_facebook_promo_maker: 1, tools_instagram_promo_maker: 1, tools_x_promo_maker: 1, tools_telegram_promo_maker: 1, tools_photo_signature_joiner: 1, tools_photo_name_joiner: 1, tools_passport_photo_sheet: 1, tools_pdf_split: 1, tools_resume_builder: 1, 'kids-corner': 1 };
  TOOLS.forEach(function (t) { if (NEWCAT[t.file]) t.cat = NEWCAT[t.file]; });
  var LIST = TOOLS.filter(function (t) { return !HIDE[t.file]; });

  /* ---------- Official portal quick links: add a new link by adding one line here ---------- */
  var LINKS = [
    // [name, short description, url, font-awesome icon]
    ['Jeevan Pramaan', 'Pensioner life certificate login', 'https://jeevanpramaan.gov.in/v1.0/ppouser/login', 'fa-user-check'],
    ['CSC DigiPay Lite', 'Micro ATM & merchant banking', 'https://digipaylite.in/', 'fa-mobile-screen-button'],
    ['CSC Digital Seva Connect', 'Official auth & citizen services', 'https://connect.csc.gov.in/account/authorize?response_type=code&client_id=0f8ca686-5a31-46b8-bb51-d9834ba9fa9d&redirect_uri=https%3A%2F%2Fdigitalseva.csc.gov.in%2Fauth%2Fcallback%2F&state=45937', 'fa-id-card-clip'],
    ['CM Window Status', 'Haryana CM grievance status', 'https://cmharyanacell.nic.in/citizen/view-status?TabID=V', 'fa-clipboard-check'],
    ['HR CD Service Login', 'Haryana service login', 'https://hry.cdservice.in/Home/HRLogin', 'fa-right-to-bracket'],
    ['Saral Haryana', 'Citizen services portal', 'https://saralharyana.gov.in/', 'fa-landmark'],
    ['ePDS Search RC', 'Ration card search', 'https://epds.haryanafood.gov.in/search-rc', 'fa-wheat-awn'],
    ['PPP Office Haryana', 'Parivar Pehchan Patra', 'https://ppp-office.haryana.gov.in/', 'fa-people-roof'],
    ['Mera Parivar', 'Haryana family portal', 'https://meraparivar.haryana.gov.in/', 'fa-users'],
    ['Housing PMS Consumer', 'Consumer login', 'https://consumer.housingpms.org.in/#/login?cid=544', 'fa-house'],
    ['MDU Samarth (DDE)', 'DDE MDU student login', 'https://ddemdu.samarth.edu.in/index.php/site/login', 'fa-graduation-cap'],
    ['AePDS (Ration)', 'Aadhaar enabled PDS transactions', 'https://epos.haryanafood.gov.in/SRC_Trans_Int', 'fa-receipt'],
    ['Pension Beneficiary Info', 'Social Justice pension', 'https://pension.socialjusticehry.gov.in/Ben_Inf', 'fa-hand-holding-heart'],
    ['HRTC eBooking', 'Haryana Roadways tickets', 'https://ebooking.hrtransport.gov.in/#/home', 'fa-bus'],
    ['Aadhaar Download', 'UIDAI e-Aadhaar download', 'https://myaadhaarbeta.uidai.gov.in/genericDownloadAadhaar/en', 'fa-fingerprint'],
    ['UHS UG Counselling', 'UHS Rohtak counselling', 'https://uhsrugcounselling.com/', 'fa-user-doctor'],
    ['New ABHA ID', 'Create ABHA health ID', 'https://abha.rqbeonline.co.in/ABHA/generate-abha', 'fa-heart-pulse'],
    ['Birth & Death Registration', 'CRS certificate download', 'https://dc.crsorgi.gov.in/crs/dwnld', 'fa-baby']
  ];

  /* Put the Shop Ledger app address here; the Open button on the home banner appears automatically. */
  var SHOP_LEDGER_URL = 'shop-ledger.html';


  /* =====================================================================
     SITE SETTINGS  -  EDIT THIS BLOCK ONLY. Every page reads from here.
     Leave a value as '' to hide it. Social links appear in the footer,
     the Contact page and the Feedback page as soon as you fill them in.
     ===================================================================== */
  var SITE = {
    name: 'SevaSphere',
    url: 'https://csc-vle-tools-desk.github.io/SevaSphere/',
    tagline: 'Free online tools for CSC & VLE centres',
    location: 'Rohtak, Haryana, India',
    hours: 'Mon - Sat, 9:00 AM - 7:00 PM',
    email: '',            // e.g. 'yourname@gmail.com'
    phone: '',            // e.g. '+91 98765 43210'
    whatsappNumber: '',   // digits only with country code, e.g. '919876543210'
    formEndpoint: '',     // optional: a Formspree/Getform URL to receive feedback by email
    social: {
      whatsapp: '',       // WhatsApp group / channel invite link
      telegram: '',       // https://t.me/yourchannel
      facebook: '',       // https://facebook.com/yourpage
      instagram: '',      // https://instagram.com/yourid
      youtube: '',        // https://youtube.com/@yourchannel
      x: '',              // https://x.com/yourid
      linkedin: '',       // https://linkedin.com/in/yourid
      github: 'https://github.com/CSC-VLE-TOOLS-DESK/SevaSphere',
      claude: 'https://claude.ai'   // Claude (Anthropic)
    }
  };
  var SOCIAL_META = [
    ['whatsapp', 'WhatsApp', 'fa-brands fa-whatsapp'], ['telegram', 'Telegram', 'fa-brands fa-telegram'],
    ['facebook', 'Facebook', 'fa-brands fa-facebook-f'], ['instagram', 'Instagram', 'fa-brands fa-instagram'],
    ['youtube', 'YouTube', 'fa-brands fa-youtube'], ['x', 'X (Twitter)', 'fa-brands fa-x-twitter'],
    ['linkedin', 'LinkedIn', 'fa-brands fa-linkedin-in'], ['github', 'GitHub', 'fa-brands fa-github'], ['claude', 'Claude', 'fa-solid fa-asterisk']
  ];

  var CSC = window.CSC = { LINKS: LINKS, TOOLS: TOOLS, CATS: CATS, SITE: SITE, SOCIAL_META: SOCIAL_META, tools: {} };
  CSC.libs = {
    pdflib: 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js',
    jszip: 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
    tesseract: 'https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.0/tesseract.min.js',
    qrcode: 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
    mammoth: 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js',
    html2pdf: 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'
  };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  CSC.$ = $; CSC.$$ = $$;
  var esc = CSC.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };


  /* ---------- Colourful icon palette (same colour for a tool on the home page and on its own page) ---------- */
  var PALETTE = [['#2563eb', '#1e40af'], ['#f97316', '#c2410c'], ['#10b981', '#047857'], ['#ef4444', '#b91c1c'], ['#8b5cf6', '#6d28d9'], ['#0891b2', '#155e75'],
    ['#ec4899', '#be185d'], ['#d97706', '#92400e'], ['#14b8a6', '#0f766e'], ['#6366f1', '#4338ca'], ['#65a30d', '#3f6212'], ['#f43f5e', '#be123c']];
  function pal(i) { return PALETTE[((i % PALETTE.length) + PALETTE.length) % PALETTE.length]; }
  function colorVars(i) { var p = pal(i); return '--c:' + p[0] + ';--c2:' + p[1]; }
  function iconClass(ic) { return ic === 'fa-whatsapp' ? 'fa-brands fa-whatsapp' : 'fa-solid ' + ic; }
  function toolIndex(file) { for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].file === file) return i; return -1; }
  CSC.palette = PALETTE; CSC.toolIndex = toolIndex;

  /* ---------- Site theme (whole page: header, buttons, cards, background) ---------- */
  var THEMES = [['Dynamic Blue', '#1d4fd8'], ['Electric Cyan', '#0a8fb3'], ['Royal Violet', '#6d3fd1'], ['Emerald', '#0b8a5b'], ['Vibrant Orange', '#d9570c'], ['Bright Pink', '#d4245f']];
  var CARDS = [['Auto (each different)', ''], ['Blue', '#1a3fa6'], ['Purple', '#7c3aed'], ['Pink', '#db2777'], ['Red', '#dc2626'], ['Orange', '#ea580c'], ['Green', '#059669'], ['Teal', '#0d9488'], ['Slate', '#374151']];
  var SIDES = [['Auto (default)', ''], ['Cyan', '#0891b2'], ['Blue', '#1a3fa6'], ['Purple', '#7c3aed'], ['Pink', '#db2777'], ['Green', '#059669'], ['Orange', '#ea580c'], ['Maroon', '#8b1e3f'], ['Slate', '#374151']];
  var BGS = [['Auto', ''], ['White', '#ffffff'], ['Cream', '#fbf6e9'], ['Sky', '#e8f1fb'], ['Mint', '#e6f5ec'], ['Rose', '#fbeaee'], ['Lilac', '#efe9fa'], ['Grey', '#e6e9ed']];
  function hex2rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function mix(h, to, t) { var a = hex2rgb(h), b = hex2rgb(to); return '#' + a.map(function (v, i) { return ('0' + Math.round(v + (b[i] - v) * t).toString(16)).slice(-2); }).join(''); }
  function sideCss(c) {
    var s1 = mix(c, '#ffffff', 0.4), s3 = mix(c, '#000000', 0.38), dk = mix(c, '#000000', 0.5), rgb = hex2rgb(c),
        light = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255 > 0.72, tx = light ? '#1b2430' : '#ffffff', grad = 'linear-gradient(180deg,' + s1 + ' 0%,' + c + ' 45%,' + s3 + ' 100%)';
    return '.catnav,.n-home .catnav{background:' + grad + ' !important;border-color:rgba(255,255,255,.45) !important}' +
      '.catnav .cn-t,.n-home .cn-t{color:' + tx + ' !important;text-shadow:none !important}';
  }
  function rightCss(c) {
    var s1 = mix(c, '#ffffff', 0.4), s3 = mix(c, '#000000', 0.38), rgb = hex2rgb(c),
        light = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255 > 0.72, tx = light ? '#1b2430' : '#ffffff';
    return '.upnext{background:linear-gradient(180deg,' + s1 + ' 0%,' + c + ' 42%,' + s3 + ' 100%) !important}.upnext .cn-t{color:' + tx + ' !important;text-shadow:none !important}';
  }
  function applyTheme(t) {
    var st = document.getElementById('csc-theme');
    if (!st) { st = document.createElement('style'); st.id = 'csc-theme'; document.head.appendChild(st); }
    var br = /^#[0-9a-f]{6}$/i.test(t.brand) ? t.brand : THEMES[0][1];
    var bg = /^#[0-9a-f]{6}$/i.test(t.bg) ? t.bg : mix(br, '#ffffff', 0.94);
    st.textContent = ':root{--brand:' + br + ';--brand-strong:' + mix(br, '#000000', 0.35) + ';--soft:' + mix(br, '#ffffff', 0.88) + ';--bg:' + bg + ';--csc-brand:' + br + ';--csc-brand-strong:' + mix(br, '#000000', 0.35) + ';--csc-brand-soft:' + mix(br, '#ffffff', 0.88) + ';--csc-canvas:' + bg + '}' +
      (/^#[0-9a-f]{6}$/i.test(t.card) ? '.tc,.tool-card,.quick-card,.du-card,.qtile{--c:' + t.card + ' !important;--c2:' + mix(t.card, '#000000', 0.4) + ' !important}' : '') +
      (/^#[0-9a-f]{6}$/i.test(t.side) ? sideCss(t.side) : '') +
      (/^#[0-9a-f]{6}$/i.test(t.side2) ? rightCss(t.side2) : '') +
      'body{background:var(--bg) !important}.t-drop.over{background:' + mix(br, '#ffffff', 0.78) + '}@media print{body{background:#fff !important}}';
    var m = document.querySelector('meta[name=theme-color]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    m.content = br;
  }
  function themePicker(hdr) {
    var t = CSC.safe.get('cscvle_theme', null) || { brand: THEMES[0][1], bg: CSC.safe.get('cscvle_bg', '') || '' };
    if (!t.card) t.card = '';
    if (!t.side) t.side = '';
    if (!t.side2) t.side2 = '';
    if (t.bg === '#f4f7f6') t.bg = '';
    applyTheme(t);
    var nav = hdr.querySelector('nav'); if (!nav) return;
    var wrap = document.createElement('div'); wrap.className = 'bgpick no-print';
    wrap.innerHTML = '<button type="button" class="bgbtn" aria-haspopup="true" aria-expanded="false" title="Change page colours"><i class="fa-solid fa-palette" aria-hidden="true"></i> <span>Theme</span></button>' +
      '<div class="bgmenu" hidden role="group" aria-label="Page theme">' +
      '<div class="bgttl">Page colour (whole site)</div>' +
      THEMES.map(function (b) { return '<button type="button" class="sw th" data-k="brand" data-c="' + b[1] + '" title="' + b[0] + '" aria-label="' + b[0] + ' theme" style="background:' + b[1] + '"></button>'; }).join('') +
      '<label class="swc" title="Pick any theme colour"><input type="color" data-k="brand" value="' + t.brand + '" aria-label="Custom theme colour"></label>' +
      '<div class="bgttl">Background only</div>' +
      BGS.map(function (b) { return '<button type="button" class="sw" data-k="bg" data-c="' + b[1] + '" title="' + b[0] + '" aria-label="' + b[0] + ' background" style="background:' + (b[1] || 'linear-gradient(135deg,#fff 50%,#d9e6df 50%)') + '"></button>'; }).join('') +
      '<label class="swc" title="Pick any background colour"><input type="color" data-k="bg" value="' + (t.bg || '#f4f7f6') + '" aria-label="Custom background colour"></label>' +
      '<div class="bgttl">Card colour</div>' +
      CARDS.map(function (b) { return '<button type="button" class="sw" data-k="card" data-c="' + b[1] + '" title="' + b[0] + '" aria-label="' + b[0] + ' cards" style="background:' + (b[1] || 'linear-gradient(135deg,#ec4899 25%,#0891b2 25% 50%,#ea580c 50% 75%,#059669 75%)') + '"></button>'; }).join('') +
      '<label class="swc" title="Pick any card colour"><input type="color" data-k="card" value="' + (t.card || '#1a3fa6') + '" aria-label="Custom card colour"></label>' +
      '<div class="bgttl">Left sidebar colour</div>' +
      SIDES.map(function (b) { return '<button type="button" class="sw" data-k="side" data-c="' + b[1] + '" title="' + b[0] + '" aria-label="' + b[0] + ' sidebars" style="background:' + (b[1] || 'linear-gradient(135deg,#22d3ee 50%,#1a3fa6 50%)') + '"></button>'; }).join('') +
      '<label class="swc" title="Pick any sidebar colour"><input type="color" data-k="side" value="' + (t.side || '#0891b2') + '" aria-label="Custom sidebar colour"></label>' +
      '<div class="bgttl">Right sidebar colour</div>' +
      SIDES.map(function (b) { return '<button type="button" class="sw" data-k="side2" data-c="' + b[1] + '" title="' + b[0] + '" aria-label="' + b[0] + ' right sidebar" style="background:' + (b[1] || 'linear-gradient(135deg,#c084fc 50%,#6b21a8 50%)') + '"></button>'; }).join('') +
      '<label class="swc" title="Pick any right sidebar colour"><input type="color" data-k="side2" value="' + (t.side2 || '#9333ea') + '" aria-label="Custom right sidebar colour"></label>' +
      '<button type="button" class="bgreset">Reset to default</button></div>';
    nav.appendChild(wrap);
    var btn = wrap.querySelector('.bgbtn'), menu = wrap.querySelector('.bgmenu');
    function set(k, c) { t[k] = c; CSC.safe.set('cscvle_theme', t); applyTheme(t); }
    btn.onclick = function (e) { e.stopPropagation(); var o = menu.hidden; menu.hidden = !o; btn.setAttribute('aria-expanded', String(o)); };
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    [].forEach.call(menu.querySelectorAll('.sw'), function (b) { b.onclick = function () { set(b.getAttribute('data-k'), b.getAttribute('data-c')); }; });
    [].forEach.call(menu.querySelectorAll('input[type=color]'), function (i) { i.addEventListener('input', function () { set(i.getAttribute('data-k'), i.value); }); });
    wrap.querySelector('.bgreset').onclick = function () { t = { brand: THEMES[0][1], bg: '', card: '', side: '', side2: '' }; CSC.safe.set('cscvle_theme', t); applyTheme(t); var dv = { brand: THEMES[0][1], bg: '#f4f7f6', card: '#1a3fa6', side: '#0891b2', side2: '#9333ea' }; [].forEach.call(menu.querySelectorAll('input[type=color]'), function (i) { i.value = dv[i.getAttribute('data-k')] || i.value; }); };
  }
  // keep the sticky sidebar exactly below the sticky header
  function hdrHeight() {
    var h = $('#site-header'); if (!h) return;
    var set = function () { document.documentElement.style.setProperty('--hdr-h', h.offsetHeight + 'px'); };
    set(); window.addEventListener('resize', set); window.addEventListener('load', set);
  }

  /* ---------- Header and footer ---------- */
  function socialHTML(cls) {
    return SOCIAL_META.filter(function (m) { return SITE.social[m[0]]; }).map(function (m) {
      return '<a class="' + (cls || 'soc-a') + ' s-' + m[0] + '" href="' + esc(SITE.social[m[0]]) + '" target="_blank" rel="noopener me" aria-label="' + m[1] + '" title="' + m[1] + '"><i class="' + m[2] + '" aria-hidden="true"></i><span class="sr">' + m[1] + '</span></a>';
    }).join('');
  }
  CSC.socialHTML = socialHTML;
  /* Instagram has no web share link: copy the message and link, then open Instagram */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.s-instagram[aria-label^="Share"]'); if (!a) return;
    var txt = SITE.name + ' - ' + SITE.tagline + ' ' + SITE.url;
    try { navigator.clipboard.writeText(txt); } catch (x) { var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (y) {} t.remove(); }
    var m = document.createElement('div'); m.setAttribute('role', 'status'); m.textContent = 'Link copied. Paste it in your Instagram post, story or message.';
    m.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#111c;color:#fff;padding:10px 16px;border-radius:12px;z-index:99999;font:700 14px sans-serif'; document.body.appendChild(m); setTimeout(function () { m.remove(); }, 3500);
  });
  CSC.shareLinks = function (url, text) {
    var u = encodeURIComponent(url || SITE.url), t = encodeURIComponent(text || (SITE.name + ' - ' + SITE.tagline));
    return [
      ['WhatsApp', 'fa-brands fa-whatsapp', 'https://wa.me/?text=' + t + '%20' + u, 's-whatsapp'],
      ['Telegram', 'fa-brands fa-telegram', 'https://t.me/share/url?url=' + u + '&text=' + t, 's-telegram'],
      ['Facebook', 'fa-brands fa-facebook-f', 'https://www.facebook.com/sharer/sharer.php?u=' + u, 's-facebook'],
      ['X', 'fa-brands fa-x-twitter', 'https://twitter.com/intent/tweet?url=' + u + '&text=' + t, 's-x'],
      ['Instagram', 'fa-brands fa-instagram', 'https://www.instagram.com/', 's-instagram']
    ];
  };
  /* Fill [data-site-text], [data-site-link], [data-social-list], [data-share-list] on static pages */
  function fillSite() {
    $$('[data-site-text]').forEach(function (e) {
      var v = SITE[e.getAttribute('data-site-text')];
      if (v) e.textContent = v; else if (e.hasAttribute('data-hide-empty')) { var h = e.closest('[data-row]') || e; h.hidden = true; }
    });
    $$('[data-site-link]').forEach(function (e) {
      var k = e.getAttribute('data-site-link'), v = '';
      if (k === 'email' && SITE.email) v = 'mailto:' + SITE.email;
      else if (k === 'phone' && SITE.phone) v = 'tel:' + SITE.phone.replace(/[^+\d]/g, '');
      else if (k === 'whatsapp-chat' && SITE.whatsappNumber) v = 'https://wa.me/' + SITE.whatsappNumber.replace(/\D/g, '');
      else if (SITE.social[k]) v = SITE.social[k];
      if (v) { e.href = v; if (/^https?:/.test(v)) { e.target = '_blank'; e.rel = 'noopener'; } } else { var r = e.closest('[data-row]') || e; r.hidden = true; }
    });
    $$('[data-social-list]').forEach(function (e) { var h = socialHTML(e.getAttribute('data-social-list') || 'soc-a'); e.innerHTML = h || '<span class="muted-note">Social links will appear here soon.</span>'; });
    $$('[data-share-list]').forEach(function (e) {
      var cls = e.getAttribute('data-share-list') || 'soc-a'; e.innerHTML = CSC.shareLinks().map(function (l) { return '<a class="' + cls + ' ' + l[3] + '" href="' + esc(l[2]) + '" target="_blank" rel="noopener" aria-label="Share on ' + l[0] + '" title="Share on ' + l[0] + '"><i class="' + l[1] + '" aria-hidden="true"></i><span class="sr">Share on ' + l[0] + '</span></a>'; }).join('');
    });
  }
  CSC.fillSite = fillSite;

  /* Back: the page you came from; if opened directly, the tool's own category page (or the home page) */
  CSC.goBack = function () {
    var same = false;
    try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
    if (same && history.length > 1) { history.back(); return; }
    var here = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, ''), to = 'index.html';
    if (/^cat-/.test(here)) to = 'index.html#tools';
    else { var t = TOOLS.filter(function (x) { return x.file === here; })[0]; if (t && t.cat) to = 'cat-' + t.cat + '.html'; }
    location.href = to;
  };
  function chrome() {
    if (!document.querySelector('link[href*="font-awesome"]')) {
      var fa = document.createElement('link'); fa.rel = 'stylesheet'; fa.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'; document.head.appendChild(fa);
    }
    var h = $('#site-header');
    if (h && !h.firstChild) {
      var here = location.pathname.split('/').pop() || 'index.html';
      var cur = function (f) { return here === f ? ' aria-current="page"' : ''; };
      h.innerHTML = '<div class="hdr"><a class="logo" href="index.html"><img src="favicon.svg" alt="" width="36" height="36"><span class="logo-t">Seva<b>Sphere</b></span></a>' +
        (here === 'index.html' ? '' : '<span class="hdr-nav"><a class="hn" href="index.html" title="Go to the main home page"><b aria-hidden="true">&#127968;</b><span>Home</span></a><button class="hn" type="button" onclick="CSC.goBack()" title="Go back to the previous page"><b aria-hidden="true">&larr;</b><span>Back</span></button></span>') +
        '<button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav">&#9776;</button>' +
        '<nav id="main-nav" aria-label="Main"><a href="index.html"' + cur('index.html') + '>Home</a>' +
        '<a href="index.html#tools">Tools</a><a class="nav-daily" href="index.html#daily-use"><i class="fa-solid fa-star" aria-hidden="true"></i> Daily Use App</a><a href="prompt-studio.html"' + cur('prompt-studio.html') + '><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Prompt Studio</a><a class="nav-kids" href="https://csc-vle-tools-desk.github.io/Kids-Corner/"' + cur('kids-corner.html') + '><i class="fa-solid fa-child-reaching" aria-hidden="true"></i> Kids Corner</a><a href="web-search.html"' + cur('web-search.html') + '><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> Web Search</a><a href="index.html#links">Portal Links</a>' +
        '<a href="feedback.html"' + cur('feedback.html') + '>Feedback</a><a href="contact.html"' + cur('contact.html') + '>Contact</a></nav></div>';
      themePicker(h);
      var tg = h.querySelector('.nav-toggle'), nv = h.querySelector('nav');
      tg.onclick = function () { var o = nv.classList.toggle('open'); tg.setAttribute('aria-expanded', o); };
    }
    hdrHeight();
    var f = $('#site-footer');
    if (f && !f.firstChild) {
      var yr = new Date().getFullYear();
      f.innerHTML = '<div class="ftr2"><div class="ftr-grid">' +
        '<div class="ftr-brand"><a class="logo" href="index.html"><img src="favicon.svg" alt="" width="36" height="36"><span class="logo-t">Seva<b>Sphere</b></span></a>' +
        '<p>Free, fast online tools for CSC and VLE centres, cyber cafes and students: photo and signature resizer, ID card and passport photo print, PDF tools, resumes, applications and calculators.</p>' +
        '<div class="soc" aria-label="Social links">' + socialHTML() + '</div></div>' +
        '<div><h4>Explore</h4><a href="index.html">Home</a><a href="index.html#tools">All Tools</a><a href="index.html#links">Portal Links</a><a href="pro-studio.html">Pro Studio</a><a href="shop-ledger.html">Shop Ledger</a><a href="stock-ledger.html">Stock Ledger</a><a href="house-expense.html">House Expense</a><a href="https://csc-vle-tools-desk.github.io/Kids-Corner/">Kids Corner</a><a href="prompt-studio.html">Prompt Studio</a><a href="my-step-guides.html">Step Guides</a><a href="web-search.html">Web Search</a><a href="tools_handwriting_converter.html">Handwriting Converter</a></div>' +
        '<div><h4>Popular Tools</h4><a href="tools_photo_resizer.html">Photo Resizer</a><a href="tools_pdf_merger.html">PDF Merger</a><a href="tools_ai_passport_studio.html">Passport Photo Studio</a><a href="haryana-resume-generator.html">Resume Builder</a><a href="tools_loan_emi_calculator.html">Loan EMI Calculator</a></div>' +
        '<div><h4>Support</h4><a href="feedback.html">Send Feedback</a><a href="contact.html">Contact Us</a><a href="about.html">About Us</a><a href="disclaimer.html">Disclaimer</a><a href="privacy.html">Privacy Policy</a></div>' +
        '</div><div class="ftr-bar"><span>&copy; ' + yr + ' SevaSphere. All rights reserved.</span><span>Made with <span class="heart" aria-label="love">&#10084;</span> in Rohtak, Haryana</span></div>' +
        '<p class="ftr-note">SevaSphere is an independent project. It is not affiliated with, endorsed by or connected to CSC e-Governance Services India Ltd, UIDAI, or any government department. <a href="disclaimer.html">Read the full disclaimer</a>.</p></div>';
      var tt = document.createElement('button'); tt.type = 'button'; tt.id = 'to-top'; tt.className = 'to-top no-print'; tt.setAttribute('aria-label', 'Back to top'); tt.innerHTML = '&uarr;'; tt.hidden = true;
      tt.onclick = function () { window.scrollTo({ top: 0, behavior: 'smooth' }); };
      document.body.appendChild(tt);
      window.addEventListener('scroll', function () { tt.hidden = window.scrollY < 600; }, { passive: true });
    }
    fillSite();
  }

  /* ---------- Home page ---------- */
  function quickLinks() {
    var g = $('#quick-links'); if (!g) return;
    g.innerHTML = LINKS.map(function (l, i) {
      return '<a href="' + esc(l[2]) + '" target="_blank" rel="noopener" class="quick-card" style="' + colorVars(i + 3) + '"><b class="ql-ext" aria-hidden="true">&#8599;</b><i class="fa-solid ' + esc(l[3] || 'fa-link') + '" aria-hidden="true"></i><strong>' + esc(l[0]) + '</strong><span>' + esc(l[1]) + '</span></a>';
    }).join('');
  }

  function home() {
    quickLinks();
    var lb = $('#ledger-btn'); if (lb && SHOP_LEDGER_URL) { lb.href = SHOP_LEDGER_URL; lb.hidden = false; }
    var list = $('#tool-list'); if (!list) return;
    var cats = $('#cats'), side = $('#category-list'), q = $('#tool-search');
    var active = 'all';
    var count = function (id) { return LIST.filter(function (t) { return id === 'all' || t.cat === id; }).length; };
    var tc = $('#tool-count'); if (tc) tc.textContent = LIST.length;
    var hc = $('#hero-count'); if (hc) hc.textContent = LIST.length;

    function chips() {
      if (!cats) return;
      cats.innerHTML = '';
      [{ id: 'all', name: 'All' }].concat(CATS.filter(function (c) { return count(c.id) > 0; })).forEach(function (c) {
        var b = document.createElement('button');
        b.className = 'chip'; b.type = 'button'; b.setAttribute('aria-pressed', c.id === active);
        b.textContent = c.name + ' (' + count(c.id) + ')';
        b.onclick = function () { active = c.id; render(); };
        cats.appendChild(b);
      });
    }
    function sidebar() {
      if (!side) return;
      side.innerHTML = '';
      [{ id: 'all', name: 'All Tools', icon: 'fa-border-all' }].concat(CATS.filter(function (c) { return count(c.id) > 0; })).forEach(function (c, i) {
        var li = document.createElement('li'), a = document.createElement('a');
        a.className = 'cat-item'; a.href = '#tools'; a.setAttribute('data-cat', c.id); a.setAttribute('style', colorVars(i + 5));
        a.innerHTML = '<span class="cat-ic"><i class="fa-solid ' + esc(c.icon) + '" aria-hidden="true"></i></span><span class="cat-n">' + esc(c.name) + '</span><span class="count">' + count(c.id) + '</span>';
        a.onclick = function () { active = c.id; if (q) q.value = ''; render(); };
        li.appendChild(a); side.appendChild(li);
      });
    }
    function markSide() {
      if (!side) return;
      $$('.cat-item', side).forEach(function (a) { if (a.getAttribute('data-cat') === active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
    function render() {
      var term = (q && q.value || '').trim().toLowerCase();
      if (!term) { list.innerHTML = ''; return; }
      var items = LIST.filter(function (t) {
        return (active === 'all' || t.cat === active) && (!term || (t.name + ' ' + t.desc).toLowerCase().indexOf(term) > -1);
      });
      list.innerHTML = items.length ? items.map(function (t) {
        return '<a class="tool-card" style="' + colorVars(toolIndex(t.file)) + '" href="' + t.file + '.html"><div class="ic"><i class="' + iconClass(t.icon) + '" aria-hidden="true"></i></div><div><strong>' + esc(t.name) + '</strong><span class="d">' + esc(t.desc) + '</span></div></a>';
      }).join('') : '<p class="empty">No tool found. Try another word.</p>';
      chips(); markSide();
    }
    var pop = null;
    function suggest() {
      var term = (q.value || '').trim().toLowerCase(); if (!pop) { pop = document.createElement('div'); pop.className = 'spop'; pop.id = 'search-pop'; pop.setAttribute('role', 'listbox'); q.closest('.sband').appendChild(pop); }
      if (!term) { pop.hidden = true; return; }
      var words = term.split(/\s+/), m = LIST.map(function (t) { var n = t.name.toLowerCase(), hay = (n + ' ' + t.desc + ' ' + t.file.replace(/_/g, ' ')).toLowerCase(), sc = 0;
        if (!words.every(function (w) { return hay.indexOf(w) > -1; })) return null; if (n.indexOf(term) === 0) sc = 3; else if (n.indexOf(term) > -1) sc = 2; else sc = 1; return { t: t, s: sc }; }).filter(Boolean).sort(function (x, y) { return y.s - x.s; }).slice(0, 7);
      var cn = function (id) { var c = CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.name : ''; };
      pop.innerHTML = (m.length ? m.map(function (x) { return '<a role="option" href="' + x.t.file + '.html"><i class="' + iconClass(x.t.icon) + '" aria-hidden="true"></i><span><b>' + esc(x.t.name) + '</b><small>' + esc(cn(x.t.cat)) + '</small></span></a>'; }).join('') : '<p class="spop-no">No tool found for &ldquo;' + esc(q.value) + '&rdquo;.</p>') +
        '<a class="spop-web" href="web-search.html"><i class="fa-solid fa-globe" aria-hidden="true"></i><span><b>Search the web instead</b><small>Open Web Search</small></span></a>';
      pop.hidden = false; try { pop.scrollIntoView({ block: 'nearest' }); } catch (e) { }
    }
    if (q) {
      q.addEventListener('input', function () { render(); suggest(); });
      q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f = pop && pop.querySelector('a[role=option]'); if (f) { e.preventDefault(); location.href = f.getAttribute('href'); } } else if (e.key === 'Escape' && pop) pop.hidden = true; });
      document.addEventListener('click', function (e) { if (pop && !e.target.closest('.sband')) pop.hidden = true; });
    }
    sidebar(); render();
  }

  /* ---------- Shared helpers for tool pages ---------- */
  CSC.h = function (tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') e.className = attrs[k]; else if (k === 'html') e.innerHTML = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]);
    });
    [].concat(kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  };

  CSC.safe = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  };

  /* Adds a "Choose a demo" dropdown above a text box or text area. Picking a demo fills the box. */
  CSC.addDemo = function (root, id, demos, label) {
    var el = root.querySelector('#' + id); if (!el || !demos || !demos.length) return;
    var s = document.createElement('select'); s.setAttribute('aria-label', label || 'Choose a demo'); s.style.cssText = 'width:100%;margin:0 0 6px';
    s.innerHTML = '<option value="">Choose a demo / डेमो चुनें…</option>' + demos.map(function (d, i) { var t = String(d), first = t.split('\n')[0]; return '<option value="' + i + '">' + CSC.esc(first.slice(0, 60)) + (t.indexOf('\n') > -1 ? ' …' : '') + '</option>'; }).join('');
    s.onchange = function () { if (s.value === '') return; el.value = demos[+s.value]; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); s.value = ''; };
    el.parentNode.insertBefore(s, el);
  };

  CSC.fmtBytes = function (n) { return n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(2) + ' MB'; };

  CSC.loadScript = function (url) {
    CSC._s = CSC._s || {};
    if (CSC._s[url]) return CSC._s[url];
    return CSC._s[url] = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = url; s.onload = res; s.onerror = function () { delete CSC._s[url]; rej(new Error('Could not load ' + url + '. Check your internet connection.')); };
      document.head.appendChild(s);
    });
  };

  CSC.fileToImage = function (file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () { im._url = url; res(im); };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('This file is not a valid image: ' + file.name)); };
      im.src = url;
    });
  };

  CSC.canvasBlob = function (canvas, type, q) {
    return new Promise(function (res) { canvas.toBlob(res, type || 'image/png', q); });
  };

  /* Encode a canvas to a JPEG Blob no bigger than maxKB.
     Clear mode (default): keeps JPEG quality at or above opt.minQ (0.5) and shrinks the picture gently only if needed, with high quality resampling.
     opt.keepDims: never change pixel size; quality is lowered instead (can look soft at tiny limits). */
  CSC.fitToKB = async function (canvas, maxKB, minKB, opt) {
    opt = opt || {}; var max = maxKB * 1024, minQ = opt.minQ || 0.5;
    var base = document.createElement('canvas'); base.width = canvas.width; base.height = canvas.height;
    var bx = base.getContext('2d'); bx.fillStyle = '#fff'; bx.fillRect(0, 0, base.width, base.height); bx.drawImage(canvas, 0, 0); // JPEG has no transparency
    function scaled(k) {
      if (k >= 0.999) return base;
      var c = document.createElement('canvas'); c.width = Math.max(8, Math.round(base.width * k)); c.height = Math.max(8, Math.round(base.height * k));
      var x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(base, 0, 0, c.width, c.height); return c;
    }
    async function search(c, lo, hi) {
      var top = await CSC.canvasBlob(c, 'image/jpeg', hi); if (top.size <= max) return { ok: top };
      var bot = await CSC.canvasBlob(c, 'image/jpeg', lo); if (bot.size > max) return { fail: bot };
      var best = bot; for (var i = 0; i < 7; i++) { var mid = (lo + hi) / 2, b = await CSC.canvasBlob(c, 'image/jpeg', mid); if (b.size <= max) { best = b; lo = mid; } else hi = mid; }
      return { ok: best };
    }
    var r = await search(base, opt.keepDims ? 0.03 : minQ, 0.95);
    if (r.ok) return r.ok; if (opt.keepDims) return r.fail;
    var k = 1, size = r.fail.size;
    for (var round = 0; round < 10; round++) {
      k = Math.max(0.04, Math.min(k * 0.95, k * Math.sqrt(max / size) * 1.03));
      r = await search(scaled(k), minQ, 0.95); if (r.ok) return r.ok; size = r.fail.size;
    }
    return (await search(scaled(k * 0.6), 0.03, 0.6)).ok || r.fail;
  };

  CSC.download = function (blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  };

  CSC.toast = function (msg, bad) {
    var t = CSC.h('div', { role: 'status', style: 'position:fixed;right:16px;top:calc(var(--hdr-h,70px) + 12px);background:' + (bad ? '#b3261e' : '#073d27') + ';color:#fff;padding:10px 18px;border-radius:8px;z-index:999;max-width:90vw;box-shadow:0 4px 14px rgba(0,0,0,.3)' }, msg);
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3500);
  };

  /* Drop zone. opts: {accept, multiple, label, icon, onFiles(files)} */
  CSC.dropzone = function (o) {
    var input = CSC.h('input', { type: 'file', style: 'display:none' });
    if (o.accept) input.accept = o.accept; if (o.multiple) input.multiple = true;
    var box = CSC.h('div', { class: 't-drop', tabindex: '0', role: 'button', 'aria-label': o.label || 'Choose file' },
      [CSC.h('i', { class: 'fa-solid ' + (o.icon || 'fa-cloud-arrow-up'), 'aria-hidden': 'true' }),
      CSC.h('p', { html: '<b>' + esc(o.label || 'Drop a file here or click to browse') + '</b>' }), input]);
    function take(fl) { fl = [].slice.call(fl || []); if (!o.multiple) fl = fl.slice(0, 1); if (fl.length) o.onFiles(fl); }
    box.addEventListener('click', function (e) { if (e.target !== input) input.click(); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
    input.addEventListener('change', function () { take(input.files); input.value = ''; });
    ['dragenter', 'dragover'].forEach(function (n) { box.addEventListener(n, function (e) { e.preventDefault(); box.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (n) { box.addEventListener(n, function (e) { e.preventDefault(); box.classList.remove('over'); }); });
    box.addEventListener('drop', function (e) { take(e.dataTransfer.files); });
    return box;
  };

  /* Interactive crop box with 4 corner + 4 edge handles. Returns {el, setAspect(r), getCanvas(w,h), rect()} */
  CSC.cropper = function (img, o) {
    o = o || {};
    var maxW = o.maxWidth || 520, scale = Math.min(1, maxW / img.naturalWidth);
    var cw = Math.round(img.naturalWidth * scale), ch = Math.round(img.naturalHeight * scale);
    var cv = CSC.h('canvas', { width: cw, height: ch }), ctx = cv.getContext('2d');
    var wrap = CSC.h('div', { class: 't-crop' }, cv);
    var aspect = o.aspect || 0, r = { x: 0, y: 0, w: cw, h: ch }, drag = null, MIN = 12;
    var faceOn = o.face !== false && CSC.faceGuide !== false, faceFree = !!CSC.faceGuideFree, fbtn = null;
    function portrait() { return aspect >= 0.55 && aspect <= 1.1; }
    function isFace() { return portrait() ? faceOn : (!aspect && faceFree); }
    if (o.face !== false) { // small on/off switch on the picture
      fbtn = CSC.h('button', { type: 'button', class: 't-face', title: 'Show or hide the face guide oval' }, '◯ Face guide');
      fbtn.setAttribute('aria-pressed', 'true');
      fbtn.onclick = function () { if (portrait()) { faceOn = !faceOn; CSC.faceGuide = faceOn; } else { faceFree = !faceFree; CSC.faceGuideFree = faceFree; } draw(); };
      wrap.appendChild(fbtn);
    }
    function fit() {
      if (!aspect) { r = { x: cw * 0.05, y: ch * 0.05, w: cw * 0.9, h: ch * 0.9 }; return; }
      var w = cw * 0.9, h = w / aspect; if (h > ch * 0.9) { h = ch * 0.9; w = h * aspect; }
      r = { x: (cw - w) / 2, y: (ch - h) / 2, w: w, h: h };
    }
    function handles() {
      var x = r.x, y = r.y, w = r.w, h = r.h;
      return [{ k: 'nw', x: x, y: y, c: 'nwse-resize' }, { k: 'ne', x: x + w, y: y, c: 'nesw-resize' }, { k: 'se', x: x + w, y: y + h, c: 'nwse-resize' }, { k: 'sw', x: x, y: y + h, c: 'nesw-resize' },
      { k: 'n', x: x + w / 2, y: y, c: 'ns-resize' }, { k: 'e', x: x + w, y: y + h / 2, c: 'ew-resize' }, { k: 's', x: x + w / 2, y: y + h, c: 'ns-resize' }, { k: 'w', x: x, y: y + h / 2, c: 'ew-resize' }];
    }
    function draw() {
      ctx.clearRect(0, 0, cw, ch); ctx.drawImage(img, 0, 0, cw, ch);
      ctx.fillStyle = 'rgba(0,0,0,.5)';
      ctx.fillRect(0, 0, cw, r.y); ctx.fillRect(0, r.y + r.h, cw, ch - r.y - r.h);
      ctx.fillRect(0, r.y, r.x, r.h); ctx.fillRect(r.x + r.w, r.y, cw - r.x - r.w, r.h);
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1; ctx.beginPath();
      for (var i = 1; i < 3; i++) { ctx.moveTo(r.x + r.w * i / 3, r.y); ctx.lineTo(r.x + r.w * i / 3, r.y + r.h); ctx.moveTo(r.x, r.y + r.h * i / 3); ctx.lineTo(r.x + r.w, r.y + r.h * i / 3); } ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
      if (isFace()) { // face guide: oval where the face should sit (same as Paint)
        ctx.save(); ctx.setLineDash([7, 5]); ctx.beginPath(); ctx.ellipse(r.x + r.w / 2, r.y + r.h * 0.46, r.w * 0.3, r.h * 0.34, 0, 0, 7);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.stroke(); ctx.restore();
      }
      handles().forEach(function (hd) {
        var corner = hd.k.length === 2, s = corner ? 8 : 6;
        ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1a3fa6'; ctx.lineWidth = 2;
        if (corner) { ctx.fillRect(hd.x - s, hd.y - s, s * 2, s * 2); ctx.strokeRect(hd.x - s, hd.y - s, s * 2, s * 2); }
        else { var hw = hd.k === 'n' || hd.k === 's', bw = hw ? 14 : 6, bh = hw ? 6 : 14; ctx.fillRect(hd.x - bw, hd.y - bh, bw * 2, bh * 2); ctx.strokeRect(hd.x - bw, hd.y - bh, bw * 2, bh * 2); }
      });
    }
    function pt(e) { var b = cv.getBoundingClientRect(); return { x: (e.clientX - b.left) * cw / b.width, y: (e.clientY - b.top) * ch / b.height, k: cw / b.width }; }
    function clamp() { r.w = Math.max(MIN, Math.min(r.w, cw)); r.h = Math.max(MIN, Math.min(r.h, ch)); r.x = Math.max(0, Math.min(r.x, cw - r.w)); r.y = Math.max(0, Math.min(r.y, ch - r.h)); }
    function pick(p) {
      var hit = 16 * p.k, hs = handles(), best = null, bd = 1e9;
      hs.forEach(function (hd) { var d = Math.max(Math.abs(p.x - hd.x), Math.abs(p.y - hd.y)); if (d < hit && d < bd - (hd.k.length === 2 ? 4 : 0)) { best = hd; bd = d; } });
      return best;
    }
    function resize(k, p, r0) {
      var L = k.indexOf('w') > -1, R = k.indexOf('e') > -1, T = k.indexOf('n') > -1, B = k.indexOf('s') > -1;
      var px = Math.max(0, Math.min(cw, p.x)), py = Math.max(0, Math.min(ch, p.y));
      if (!aspect) {
        var x1 = r0.x, x2 = r0.x + r0.w, y1 = r0.y, y2 = r0.y + r0.h;
        if (L) x1 = Math.min(px, x2 - MIN); if (R) x2 = Math.max(px, x1 + MIN); if (T) y1 = Math.min(py, y2 - MIN); if (B) y2 = Math.max(py, y1 + MIN);
        r = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 }; return;
      }
      var w, h, ax, ay;
      if (k.length === 2) { // corner: opposite corner stays fixed
        ax = L ? r0.x + r0.w : r0.x; ay = T ? r0.y + r0.h : r0.y;
        w = Math.max(Math.abs(px - ax), Math.abs(py - ay) * aspect);
        var rx = L ? ax : cw - ax, ry = T ? ay : ch - ay;
        w = Math.max(MIN, Math.min(w, rx, ry * aspect)); h = w / aspect;
        r = { x: L ? ax - w : ax, y: T ? ay - h : ay, w: w, h: h };
      } else if (L || R) { // side edge: grow around the vertical centre
        ax = L ? r0.x + r0.w : r0.x; w = Math.max(MIN, Math.min(Math.abs(px - ax), L ? ax : cw - ax, ch * aspect)); h = w / aspect;
        r = { x: L ? ax - w : ax, y: r0.y + r0.h / 2 - h / 2, w: w, h: h };
      } else { // top/bottom edge: grow around the horizontal centre
        ay = T ? r0.y + r0.h : r0.y; h = Math.max(MIN, Math.min(Math.abs(py - ay), T ? ay : ch - ay, cw / aspect)); w = h * aspect;
        r = { x: r0.x + r0.w / 2 - w / 2, y: T ? ay - h : ay, w: w, h: h };
      }
      clamp();
    }
    cv.addEventListener('pointerdown', function (e) {
      var p = pt(e); cv.setPointerCapture(e.pointerId); var hd = pick(p);
      if (hd) drag = { m: 'size', k: hd.k, r0: { x: r.x, y: r.y, w: r.w, h: r.h } };
      else if (p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) drag = { m: 'move', dx: p.x - r.x, dy: p.y - r.y };
      else drag = { m: 'new', sx: p.x, sy: p.y };
    });
    cv.addEventListener('pointermove', function (e) {
      var p = pt(e);
      if (!drag) { var hd = pick(p); cv.style.cursor = hd ? hd.c : (p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) ? 'move' : 'crosshair'; return; }
      if (drag.m === 'move') { r.x = p.x - drag.dx; r.y = p.y - drag.dy; clamp(); }
      else if (drag.m === 'size') resize(drag.k, p, drag.r0);
      else {
        var w = Math.abs(p.x - drag.sx), h = aspect ? w / aspect : Math.abs(p.y - drag.sy);
        r = { x: Math.min(drag.sx, p.x), y: aspect ? (p.y < drag.sy ? drag.sy - h : drag.sy) : Math.min(drag.sy, p.y), w: Math.max(MIN, w), h: Math.max(MIN, h) };
        if (aspect && p.x < drag.sx) r.x = drag.sx - r.w; clamp();
      }
      draw(); if (o.onChange) o.onChange();
    });
    var end = function () { drag = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    function faceBtn() { if (fbtn) { fbtn.style.display = (portrait() || !aspect) ? '' : 'none'; fbtn.setAttribute('aria-pressed', isFace() ? 'true' : 'false'); } }
    var _draw = draw; draw = function () { faceBtn(); _draw(); };
    fit(); draw();
    return {
      el: wrap,
      setAspect: function (a) { aspect = a || 0; fit(); draw(); if (o.onChange) o.onChange(); },
      rect: function () { var k = 1 / scale; return { x: r.x * k, y: r.y * k, w: r.w * k, h: r.h * k }; },
      getCanvas: function (w, h) {
        var c = document.createElement('canvas'), rr = this.rect();
        c.width = w || Math.round(rr.w); c.height = h || Math.round(rr.h);
        var x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
        x.drawImage(img, rr.x, rr.y, rr.w, rr.h, 0, 0, c.width, c.height); return c;
      }
    };
  };

  /* Draw a solid frame inside the edges of a canvas (size of the picture stays exactly the same). */
  CSC.addFrame = function (c, px, color) {
    px = Math.max(1, Math.min(5, Math.round(px) || 1)); var x = c.getContext('2d');
    x.save(); x.globalCompositeOperation = 'source-over'; x.fillStyle = color || '#000';
    x.fillRect(0, 0, c.width, px); x.fillRect(0, c.height - px, c.width, px); x.fillRect(0, px, px, c.height - 2 * px); x.fillRect(c.width - px, px, px, c.height - 2 * px);
    x.restore(); return c;
  };

  /* Print an HTML string in an isolated frame (keeps the page UI out of the printout). */
  CSC.printHTML = function (body, css) {
    var f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(f);
    var d = f.contentWindow.document; d.open();
    d.write('<!doctype html><html><head><meta charset="utf-8"><title>SevaSphere</title><style>@page{size:A4;margin:0}body{margin:0;font-family:Arial,sans-serif}' + (css || '') + '</style></head><body>' + body + '</body></html>');
    d.close();
    var go = function () { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(function () { f.remove(); }, 2000); };
    var imgs = [].slice.call(d.images), left = imgs.length;
    if (!left) return setTimeout(go, 100);
    imgs.forEach(function (im) { if (im.complete) { if (!--left) go(); } else im.onload = im.onerror = function () { if (!--left) go(); }; });
  };

  /* Mount a tool from the registry CSC.tools[name] into #tool-root.
     v28: if the tool's script did not load (missing file, stale cache, blocked download) it is fetched again with a cache-buster,
     and if that still fails the page names the exact file that is missing so it can be uploaded. */
  var TOOL_JS = ['assets/data/citizen-services.js', 'assets/js/tools-citizen.js', 'assets/js/borders.js', 'assets/js/tools-album.js', 'assets/js/tools-scan.js', 'assets/js/tools-docs.js', 'assets/js/tools-calc.js', 'assets/js/tools-extra.js', 'assets/js/tools-image.js', 'assets/js/tools-pdf.js'];
  var jsErrs = [];
  window.addEventListener('error', function (e) { if (e && e.filename && /assets\/js\//.test(e.filename)) jsErrs.push((e.filename.split('/').pop().split('?')[0]) + ': ' + e.message); });
  function runTool(name, root, fn) {
    try { fn(root); } catch (e) { console.error(e); root.innerHTML = '<p class="err">Something went wrong: ' + esc(e.message) + '</p>'; }
    proStudioFlash(name, root);
    singleFrame(name, root);
  }
  function loadOnce(url) {
    return new Promise(function (res) {
      var s = document.createElement('script'); s.src = url + (url.indexOf('?') < 0 ? '?r=' : '&r=') + Date.now();
      s.onload = function () { res(true); }; s.onerror = function () { res(false); }; document.head.appendChild(s);
    });
  }

  /* Single-frame layout (v4.21): photo and image tools fit one screen. CSS in assets/css/single-frame.css; add a tool name here to include it. */
  var SF_TOOLS = ['photo_resizer', 'sign_resizer', 'thumb_resizer', 'image_compressor', 'image_converter_pro', 'image_crop', 'bg_remover', 'ai_passport_studio', 'passport_photo_sheet', 'name_date_photo', 'photo_name_joiner', 'photo_sign_joiner', 'photo_signature_joiner', 'whatsapp_image_print', 'pan_aadhaar_print'];
  function singleFrame(name, root) {
    if (SF_TOOLS.indexOf(name) < 0 || !root) return;
    document.body.classList.add('sf');
    if (!document.getElementById('sf-css')) { var l = document.createElement('link'); l.id = 'sf-css'; l.rel = 'stylesheet'; l.href = 'assets/css/single-frame.css?v=421'; document.head.appendChild(l); }
    var src = document.querySelector('.seo-about .rel'), nav = document.getElementById('sf-rel');
    if (src && !nav) { nav = document.createElement('nav'); nav.id = 'sf-rel'; nav.className = 'sf-rel no-print'; nav.setAttribute('aria-label', 'Related tools'); nav.innerHTML = '<b>Related:</b>' + src.innerHTML; root.parentNode.insertBefore(nav, root.nextSibling); }
    function size() {
      var top = root.getBoundingClientRect().top + window.pageYOffset, rel = nav ? nav.offsetHeight + 8 : 0;
      root.style.setProperty('--sf-h', Math.max(360, window.innerHeight - top - rel - 6) + 'px');
    }
    size(); [150, 600, 1500].forEach(function (t) { setTimeout(size, t); });
    window.addEventListener('resize', size);
    if (window.ResizeObserver) new ResizeObserver(size).observe(document.body.firstElementChild || document.body);
  }
  CSC.mount = function (name) {
    var root = $('#tool-root'); if (!root) return;
    var fn = CSC.tools[name];
    if (fn) { runTool(name, root, fn); return; }
    root.innerHTML = '<p class="muted">Loading the tool…</p>';
    var missing = [], chain = Promise.resolve();
    TOOL_JS.forEach(function (u) { chain = chain.then(function () { return loadOnce(u).then(function (ok) { if (!ok) missing.push(u); }); }); });
    chain.then(function () {
      if (CSC.tools[name]) { runTool(name, root, CSC.tools[name]); return; }
      var why = jsErrs.length ? ' Script error: ' + esc(jsErrs[jsErrs.length - 1]) + '.' : '';
      var miss = missing.length ? ' These files were not found on the server: <b>' + missing.map(esc).join(', ') + '</b>. Upload the whole <b>assets</b> folder again.' : '';
      root.innerHTML = '<p class="err">This tool failed to load. Press Ctrl+F5 (on a phone: close the tab and open it again).' + miss + why + '</p>';
    });
  };

  /* Flashing Pro Studio message on photo, image, BG remove, crop and photo-print tools */
  var PS_TOOLS = ['photo_resizer', 'sign_resizer', 'thumb_resizer', 'image_compressor', 'image_converter_pro', 'image_crop', 'bg_remover', 'ai_passport_studio', 'passport_photo_sheet', 'name_date_photo', 'photo_name_joiner', 'photo_sign_joiner', 'photo_signature_joiner', 'whatsapp_image_print', 'pan_aadhaar_print', 'pvc_id_print', 'id_card_print', 'multiple_id_card_print', 'jpg_to_pdf'];
  function proStudioFlash(name, root) {
    if (PS_TOOLS.indexOf(name) < 0 || !root || !root.parentNode || document.getElementById('ps-flash')) return;
    var d = document.createElement('div'); d.id = 'ps-flash'; d.className = 'ps-flash no-print'; d.setAttribute('role', 'note');
    d.innerHTML = '<div class="ps-t"><b>Need BG Remove, Crop, Edit or Print? Use our most popular PRO STUDIO.</b>' +
      '<small>Photo, Image, BG Remove, Crop, Print 5 / 10 / 15 / 20 / 25 photos and Full A4 sheet (30 photos), all in one workspace. Photo, फोटो, BG Remove, Crop और A4 प्रिंट के लिए Pro Studio इस्तेमाल करें।</small></div>' +
      '<a class="ps-go" href="pro-studio.html"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i> Open Pro Studio</a>';
    root.parentNode.insertBefore(d, root);
  }

  /* ---------- Scrolling tagline (home page, between header and hero) ---------- */
  function tagline() {
    var band = $('#tagline-band'); if (!band) return;
    var view = $('.tg-view', band), track = $('.tg-track', band), first = track && $('.tg-seq', track); if (!view || !first) return;
    var base = first.innerHTML, timer = 0;
    function build() {
      track.classList.remove('tg-on'); track.innerHTML = '';
      var s = document.createElement('div'); s.className = 'tg-seq'; s.innerHTML = base; track.appendChild(s);
      var guard = 0; while (s.getBoundingClientRect().width < view.clientWidth + 60 && guard++ < 10) s.insertAdjacentHTML('beforeend', base);
      var c = s.cloneNode(true); c.setAttribute('aria-hidden', 'true');
      [].forEach.call(c.querySelectorAll('a,button'), function (a) { a.tabIndex = -1; });
      track.appendChild(c);
      track.style.setProperty('--tg-dur', Math.max(24, Math.round(s.getBoundingClientRect().width / 55)) + 's');
      track.classList.add('tg-on');
    }
    build();
    window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(build, 250); });
    var pb = $('.tg-pause', band);
    if (pb) pb.onclick = function () {
      var p = band.classList.toggle('tg-paused'); pb.setAttribute('aria-pressed', String(p));
      pb.setAttribute('aria-label', p ? 'Play scrolling message' : 'Pause scrolling message');
      pb.innerHTML = '<i class="fa-solid ' + (p ? 'fa-play' : 'fa-pause') + '" aria-hidden="true"></i>';
    };
  }

  /* ---------- Colourful icon on every tool page + related-tool chips ---------- */
  function pageIcon() {
    var head = $('.page-head'); if (!head || head.querySelector('.pg-ic')) return;
    var file = (location.pathname.split('/').pop() || '').replace(/\.html$/, ''), i = toolIndex(file);
    if (i >= 0) {
      var p = pal(i), s = document.createElement('span');
      s.className = 'pg-ic'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<i class="' + iconClass(TOOLS[i].icon) + '"></i>';
      head.insertBefore(s, head.firstChild); head.classList.add('has-ic');
      head.style.setProperty('--c', p[0]); head.style.setProperty('--c2', p[1]);
      try { if (getComputedStyle(head).textAlign === 'center') head.classList.add('pg-center'); } catch (e) { }
      if (!head.closest('main')) head.classList.add('pg-out');
    }
    $$('.seo-about .rel a').forEach(function (a) {
      var j = toolIndex((a.getAttribute('href') || '').replace(/\.html$/, '')); if (j < 0 || a.querySelector('i')) return;
      a.style.setProperty('--c', pal(j)[0]); a.style.setProperty('--c2', pal(j)[1]);
      a.insertAdjacentHTML('afterbegin', '<i class="' + iconClass(TOOLS[j].icon) + '" aria-hidden="true"></i>');
    });
  }

  /* ---------- 3D hover tilt for cards (mouse only; off when the visitor prefers reduced motion) ---------- */
  function tilt() {
    if (!window.matchMedia || !matchMedia('(hover:hover)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var SEL = '.tc,.gc,.qtile,.tool-card,.quick-card,.cat-item,.du-card,.topics a';
    function reset(el) { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); }
    document.addEventListener('mousemove', function (e) {
      var el = e.target.closest && e.target.closest(SEL); if (!el) return;
      var b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      el.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg'); el.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    }, { passive: true });
    document.addEventListener('mouseout', function (e) {
      var el = e.target.closest && e.target.closest(SEL); if (el && !el.contains(e.relatedTarget)) reset(el);
    }, { passive: true });
  }

  function init() { chrome(); home(); tagline(); pageIcon(); tilt(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
