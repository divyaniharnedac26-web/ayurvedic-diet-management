# ArogyaDhanSampada PDF Plan Generator

A self-contained, high-fidelity PDF report generator for the ArogyaDhanSampada personalized Ayurvedic diet plan. It renders the structured JSON data into an elegant, print-optimized document that exactly matches the design layout guidelines (deep green/sage colors, custom metric boxes, meal matrices, daily routines, and herbal support).

## Structure
*   `template.html`: The HTML/CSS/JS print template. It dynamically adapts based on the plan's `duration_type` ("1 Day" | "1 Week" | "1 Month").
*   `data.json`: Sample input JSON payload describing a user profile, prakriti percentages, meal schedule, dinacharya routine, and herbal support.
*   `generate.js`: The automation script that compiles `template.html` + `data.json` into the output PDF using headless Chrome/Edge.

## How it works
The system supports two integration modes:
1.  **Server-side Node.js Service (Automated headless printing)**: Uses a headless browser (`puppeteer-core`) to load the HTML with the injected data payload and prints the page directly to a PDF file on the server disk.
2.  **Client-side Web Browser (Interactive export)**: Uses the `html2pdf.js` library via CDN inside `template.html`. The user opens the report in their browser and clicks the **Export PDF** button to download it directly.

---

## Instructions for server-side generation

### 1. Install dependencies
First, navigate to this directory and install `puppeteer-core` (this package is lightweight as it does not download the Chromium binary, instead using your local Chrome or Edge installation):
```bash
npm install puppeteer-core
```

### 2. Generate the PDF
Run the script to compile `data.json` and `template.html` into a PDF:
```bash
node generate.js
```

The script will automatically detect Google Chrome or Microsoft Edge on your Windows system and generate the output file:
`arogyadhansampada_reena_joshi_plan.pdf`

---

## Dynamic Behavior and Adaptability
*   **Meal Matrix UX**:
    *   **1 Day**: Displays a single-column, 4-row table of meals.
    *   **1 Week**: Displays a wide, 7-column matrix covering Day 1 to Day 7.
    *   **1 Month**: Automatically aggregates the day array into blocks of 7 days, rendering 4 distinct weekly matrix tables separated by page breaks.
*   **Data Resiliency**: The table rendering loops dynamically scan the keys of the JSON payload. If you modify or add meal keys (e.g. adding "early_morning_tea"), the columns and headers will automatically update to reflect the new keys without breaking the layout.
