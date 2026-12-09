"use server";

import { chromium } from "playwright";
import { db } from "@/db";
import { resumes, subscriptions } from "@/db/schema";
import { createPrintToken } from "@/lib/print-token";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { eq, and } from "drizzle-orm";
import { PAGE_SIZES } from "@/lib/page-sizes";

export async function exportResumeToPDF(
  resumeId: string,
  _addWatermark?: boolean
): Promise<{ success?: boolean; error?: string; pdf?: Buffer; details?: string }> {
  let browser;
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session?.user) {
      return { error: "Unauthorized" };
    }

    // Verify resume belongs to user
    const [resume] = await db
      .select()
      .from(resumes)
      .where(and(eq(resumes.id, resumeId), eq(resumes.userId, session.user.id)))
      .limit(1);

    if (!resume) {
      return { error: "Resume not found or unauthorized" };
    }

    const [subscription] = await db.select().from(subscriptions).where(eq(subscriptions.userId, session.user.id)).limit(1);
    const addWatermark = subscription?.plan !== "pro" || subscription.status !== "active";

    const theme = (resume.theme || {}) as { pageSize?: "a4" | "letter" | "folio"; margins?: string };
    const pageSizeKey = (theme.pageSize as keyof typeof PAGE_SIZES) || "a4";
    
    // Ensure we have a valid page size
    const size = PAGE_SIZES[pageSizeKey] || PAGE_SIZES.a4;
    
    console.log(`[PDF Export] Page size: ${pageSizeKey}`, size);
    
    if (!size || !size.width) {
      console.error(`[PDF Export] Invalid page size configuration:`, { pageSizeKey, size });
      return { 
        error: "Invalid page size configuration", 
        details: `Page size "${pageSizeKey}" is not properly defined` 
      };
    }

    // Get the base URL from environment or construct it
    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.PORT ? `http://localhost:${process.env.PORT}` : "http://localhost:3000");
    const printUrl = new URL(`/print/${resumeId}`, baseUrl);
    printUrl.searchParams.set("token", createPrintToken(resumeId));

    console.log(`[PDF Export] Starting export for resume ${resumeId}`);


    // Launch browser and generate PDF
    browser = await chromium.launch({
      headless: true,
      args: ['--disable-dev-shm-usage', '--no-sandbox'],
    });

    console.log(`[PDF Export] Browser launched`);

    const context = await browser.newContext({
      viewport: {
        width: Math.ceil(size.width),
        height: Math.ceil(size.height),
      },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();

    // Enable console logging from the page
    page.on('console', msg => console.log(`[Browser Console] ${msg.type()}: ${msg.text()}`));
    page.on('pageerror', error => console.error(`[Browser Error] ${error}`));

    console.log(`[PDF Export] Navigating to print page...`);

    // Navigate to print page
    const response = await page.goto(printUrl.toString(), {
      waitUntil: "networkidle",
      timeout: 30000,
    });

    if (!response || !response.ok()) {
      const status = response?.status() || 'no response';
      console.error(`[PDF Export] Navigation failed with status: ${status}`);
      await browser.close();
      return { 
        error: "Failed to load print page", 
        details: `HTTP ${status}` 
      };
    }

    console.log(`[PDF Export] Page loaded successfully`);

    // Check if data-ready attribute exists at all
    const hasReadyAttr = await page.evaluate(() => {
      return document.querySelector('[data-ready]') !== null;
    });

    console.log(`[PDF Export] Has data-ready element: ${hasReadyAttr}`);

    // Wait for layout calculation and pages to be ready
    try {
      await page.waitForSelector('[data-ready="true"]', { timeout: 20000 });
      console.log(`[PDF Export] Page is ready for PDF generation`);
    } catch (waitError) {
      console.error(`[PDF Export] Timeout waiting for data-ready="true"`);
      
      // Get current state for debugging
      const debugInfo = await page.evaluate(() => {
        const readyEl = document.querySelector('[data-ready]');
        return {
          hasReadyElement: !!readyEl,
          readyValue: readyEl?.getAttribute('data-ready'),
          bodyContent: document.body?.innerText?.substring(0, 200),
          errorOnPage: document.querySelector('.error-message')?.textContent
        };
      });
      
      console.error(`[PDF Export] Debug info:`, JSON.stringify(debugInfo, null, 2));
      await browser.close();
      return { 
        error: "Page failed to render", 
        details: "Timeout waiting for content to be ready. Page may have rendering errors." 
      };
    }

    // Wait for fonts to load
    await page.evaluate(() => document.fonts.ready);
    console.log(`[PDF Export] Fonts loaded`);

    // Add watermark for free tier users directly on each page sheet
    if (addWatermark) {
      await page.evaluate(() => {
        const sheets = document.querySelectorAll(".page-sheet");
        sheets.forEach((sheet) => {
          const watermarkDiv = document.createElement("div");
          watermarkDiv.style.cssText = `
            position: absolute;
            bottom: 12px;
            right: 16px;
            background: rgba(0, 0, 0, 0.05);
            color: rgba(0, 0, 0, 0.4);
            padding: 4px 10px;
            border-radius: 4px;
            font-size: 11px;
            font-family: system-ui, -apple-system, sans-serif;
            z-index: 9999;
            pointer-events: none;
          `;
          watermarkDiv.textContent = "Created with JPAWORX Resume Builder - Upgrade to remove";
          sheet.appendChild(watermarkDiv);
        });
      });

      // Wait a bit for watermark to render
      await page.waitForTimeout(100);
      console.log(`[PDF Export] Watermark added`);
    }

    // Generate PDF with exact paper dimensions matching the preview
    const pdfOptions: any = {
      printBackground: true,
      preferCSSPageSize: true,
      width: size.widthStr,
      height: size.heightStr,
      margin: {
        top: "0px",
        right: "0px",
        bottom: "0px",
        left: "0px",
      },
    };

    if (size.format) {
      pdfOptions.format = size.format;
    }

    console.log(`[PDF Export] Generating PDF...`);
    const pdf = await page.pdf(pdfOptions);
    console.log(`[PDF Export] PDF generated successfully, size: ${pdf.length} bytes`);

    await context.close();
    await browser.close();

    return { success: true, pdf: Buffer.from(pdf) };
  } catch (error) {
    console.error("[PDF Export] Fatal error:", error);
    
    // Close browser if it's still open
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        console.error("[PDF Export] Error closing browser:", closeError);
      }
    }
    
    // Provide more detailed error message
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    
    console.error("[PDF Export] Error stack:", errorStack);
    
    return { 
      error: "Failed to generate PDF", 
      details: "Check the server export configuration and Chromium installation." 
    };
  }
}
