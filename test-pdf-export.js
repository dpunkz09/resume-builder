/**
 * PDF Export Diagnostic Script
 * Run this to test if PDF generation works independently
 * 
 * Usage: node test-pdf-export.js
 */

const { chromium } = require('playwright');

async function testPDFExport() {
  console.log('🔍 Testing PDF Export Configuration...\n');
  
  let browser;
  try {
    // Test 1: Check if Playwright browsers are installed
    console.log('✓ Step 1: Launching Chromium browser...');
    browser = await chromium.launch({
      headless: true,
      args: ['--disable-dev-shm-usage', '--no-sandbox'],
    });
    console.log('✓ Browser launched successfully\n');

    // Test 2: Create a context and page
    console.log('✓ Step 2: Creating browser context...');
    const context = await browser.newContext({
      viewport: { width: 794, height: 1123 }, // A4 size
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    console.log('✓ Context created successfully\n');

    // Test 3: Navigate to a test page
    console.log('✓ Step 3: Testing navigation...');
    await page.setContent(`
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { 
              margin: 0; 
              padding: 20px; 
              font-family: Arial, sans-serif; 
            }
            .test-content {
              background: #f0f0f0;
              padding: 20px;
              border-radius: 8px;
            }
          </style>
        </head>
        <body>
          <div class="test-content" data-ready="true">
            <h1>PDF Export Test</h1>
            <p>If you can see this in a PDF, the export is working!</p>
          </div>
        </body>
      </html>
    `);
    console.log('✓ HTML content loaded\n');

    // Test 4: Wait for the ready selector
    console.log('✓ Step 4: Checking data-ready selector...');
    await page.waitForSelector('[data-ready="true"]', { timeout: 5000 });
    console.log('✓ Ready selector found\n');

    // Test 5: Generate PDF
    console.log('✓ Step 5: Generating PDF...');
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' }
    });
    console.log(`✓ PDF generated successfully (${pdf.length} bytes)\n`);

    await context.close();
    await browser.close();

    console.log('✅ All tests passed! PDF generation is working correctly.\n');
    console.log('📌 Next steps:');
    console.log('   1. Make sure your dev server is running: npm run dev');
    console.log('   2. Check server logs when you try to export');
    console.log('   3. Verify NEXT_PUBLIC_APP_URL is set correctly in .env');
    console.log('   4. Try exporting a resume and check the detailed error messages\n');
    
  } catch (error) {
    console.error('\n❌ Test failed!');
    console.error('Error:', error.message);
    console.error('\nPossible solutions:');
    console.error('   1. Run: npx playwright install chromium');
    console.error('   2. Restart your terminal/IDE');
    console.error('   3. Check if you have enough disk space');
    console.error('   4. On Windows, try running as administrator\n');
    
    if (browser) {
      try {
        await browser.close();
      } catch (e) {
        // Ignore
      }
    }
    
    process.exit(1);
  }
}

testPDFExport();
