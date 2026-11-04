# Print vs Preview Layout Fix

## Problem
The PDF output doesn't match the preview because the print page had an aggressive CSS reset that stripped all Tailwind utility classes (margins, padding, gaps) from the template components.

## Root Cause
The print page (`app/print/[resumeId]/page.tsx`) contained this CSS:
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  /* ... */
}
```

This universal selector (`*`) reset **all elements**, removing the Tailwind classes that templates rely on like:
- `mb-6`, `mt-4` (margins)
- `px-8`, `py-6` (padding)
- `gap-4`, `space-y-4` (flexbox gaps)

## Solution Applied

Changed the CSS reset to be more surgical - only resetting document-level elements:

```css
/* Only reset the document root, not all elements */
html, body, #__next, .print-root {
  margin: 0 !important;
  padding: 0 !important;
  background: white !important;
  min-height: auto !important;
}

/* Ensure colors print correctly - but don't reset spacing */
* {
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
  box-sizing: border-box;
  /* NO margin: 0 or padding: 0 here! */
}
```

## What Changed

### Before
- Universal `*` selector reset margin and padding on ALL elements
- Template Tailwind classes were overridden
- Layout collapsed in PDF

### After  
- Only document root elements (html, body) are reset
- Tailwind utility classes in templates work normally
- PDF layout matches preview

## Testing

1. **Start dev server:**
   ```bash
   npm run dev
   ```

2. **Test the print page directly:**
   - Get a resume ID from your database
   - Visit: `http://localhost:3000/print/{resumeId}?token=print`
   - This should now look identical to the preview

3. **Export to PDF:**
   - Go to your resume editor
   - Click "Export PDF"
   - The PDF should now match the preview

## Additional Notes

- The `isPrint={true}` prop still removes decorative elements (shadows, page labels)
- Page breaks are still handled correctly
- Colors still print accurately with `print-color-adjust: exact`
- The templates use relative units (`em`) so they scale properly across page sizes

## If Still Not Matching

Check these:

1. **Template-specific issues**: Some templates might have additional print-specific CSS
2. **Font loading**: Ensure fonts load the same in preview and print
3. **Theme data**: Verify the resume's theme (colors, spacing) loads correctly in print mode
4. **Image rendering**: Check if images/photos render at the same size in both modes

## Files Changed

- ✅ `app/print/[resumeId]/page.tsx` - Removed aggressive CSS reset
