const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

// Standard Windows Chrome/Edge executable paths
const CHROME_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Users\\' + process.env.USERNAME + '\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe'
];

function findChrome() {
  for (const p of CHROME_PATHS) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function run() {
  const chromePath = findChrome();
  if (!chromePath) {
    console.error('Error: Google Chrome or Microsoft Edge was not found on your system.');
    process.exit(1);
  }

  console.log('Using browser executable at:', chromePath);

  // Load files
  const dataPath = path.join(__dirname, 'data.json');
  const templatePath = path.join(__dirname, 'template.html');
  const outputPath = path.join(__dirname, 'arogyadhansampada_reena_joshi_plan.pdf');

  if (!fs.existsSync(dataPath) || !fs.existsSync(templatePath)) {
    console.error('Error: data.json or template.html is missing.');
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  let html = fs.readFileSync(templatePath, 'utf8');

  // Inject the data directly into the window object of the template
  const injectionScript = `<script>window.reportData = ${JSON.stringify(data)};</script>`;
  html = html.replace('<script>', injectionScript + '\n<script>');

  // Temporarily write the injected HTML file to print
  const tempHtmlPath = path.join(__dirname, 'temp_print.html');
  fs.writeFileSync(tempHtmlPath, html, 'utf8');

  console.log('Launching headless browser...');
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  const fileUrl = 'file:///' + tempHtmlPath.replace(/\\/g, '/');
  
  console.log('Loading template page...');
  await page.goto(fileUrl, { waitUntil: 'networkidle0' });

  console.log('Printing to PDF...');
  await page.pdf({
    path: outputPath,
    format: 'A4',
    margin: {
      top: '15mm',
      bottom: '15mm',
      left: '15mm',
      right: '15mm'
    },
    printBackground: true,
    preferCSSPageSize: true
  });

  console.log('Closing browser...');
  await browser.close();

  // Clean up temporary HTML file
  fs.unlinkSync(tempHtmlPath);

  console.log('PDF successfully generated at:', outputPath);
}

run().catch(err => {
  console.error('Generation failed:', err);
});
