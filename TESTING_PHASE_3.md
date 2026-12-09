# Phase 3 Testing Guide: Templates + Theming + PDF Export

## What Was Built in Phase 3

### Templates

- **Classic**: Traditional single-column with border headers
- **Modern**: Bold colored header background with modern formatting
- **Minimal**: Elegant centered design with subtle styling
- **ATS**: Plain text format optimized for applicant tracking systems

### Theme Customization

- Accent color picker (8 presets + custom color selector)
- Font selection (Inter, Roboto, Arial, Times New Roman)
- Font size (Small, Medium, Large)
- Line spacing (Compact, Normal, Relaxed)
- Page margins (Narrow, Normal, Wide)
- Page size (A4 vs US Letter)

### PDF Export

- Server-side PDF generation using Playwright
- Download resume as PDF with selected template and theme
- Proper page formatting and print styling

## Testing Checklist

### 1. Template Selection

- [ ] Navigate to resume editor
- [ ] See 4 template options displayed: Classic, Modern, Minimal, ATS
- [ ] Click on each template
- [ ] Verify preview updates immediately with selected template
- [ ] Check that template selection auto-saves

### 2. Template Styles

#### Classic Template

- [ ] Select Classic template
- [ ] Verify header has colored bottom border
- [ ] Check section headers are uppercase with colored underline
- [ ] Verify clean, traditional layout

#### Modern Template

- [ ] Select Modern template
- [ ] Verify header has colored background (full width)
- [ ] Check white text on colored background
- [ ] Verify section headers have colored underline
- [ ] Check bold, contemporary styling

#### Minimal Template

- [ ] Select Minimal template
- [ ] Verify centered header text
- [ ] Check subtle, elegant styling
- [ ] Verify bullet points use em-dashes (—) instead of dots
- [ ] Check skills display with bullet separators (•)

#### ATS Template

- [ ] Select ATS template
- [ ] Verify completely plain text format
- [ ] Check no decorative elements
- [ ] Verify Arial font (hard-coded for ATS compatibility)
- [ ] Check simple, scannable layout

### 3. Accent Color Customization

- [ ] Click on each of the 8 preset colors
- [ ] Verify preview updates with new color immediately
- [ ] Check color appears in:
  - Header/name
  - Section headers
  - Links (where applicable)
- [ ] Use custom color picker
- [ ] Select a custom color and verify it applies

### 4. Font Selection

- [ ] Select "Inter" → verify preview font changes
- [ ] Select "Roboto" → verify preview font changes
- [ ] Select "Arial" → verify preview font changes
- [ ] Select "Times New Roman" → verify preview font changes
- [ ] Note: ATS template always uses Arial regardless of selection

### 5. Font Size

- [ ] Select "Small" → verify text gets smaller
- [ ] Select "Medium" → verify normal size
- [ ] Select "Large" → verify text gets bigger
- [ ] Check that all content adjusts proportionally

### 6. Line Spacing

- [ ] Select "Compact" → verify tighter line height
- [ ] Select "Normal" → verify standard spacing
- [ ] Select "Relaxed" → verify more breathing room
- [ ] Check readability at each setting

### 7. Page Margins

- [ ] Select "Narrow" → verify less white space around edges
- [ ] Select "Normal" → verify standard margins
- [ ] Select "Wide" → verify more white space
- [ ] Check that narrower margins fit more content

### 8. Page Size

- [ ] Select "A4" → note setting saved
- [ ] Select "US Letter" → note setting saved
- [ ] Check PDF export uses correct page size

### 9. Theme Persistence

- [ ] Change multiple theme settings
- [ ] Refresh the page
- [ ] Verify all theme settings persisted
- [ ] Check that autosave indicator shows "Saved"

### 10. PDF Export - Basic Functionality

- [ ] Click "Export PDF" button
- [ ] Wait for "Exporting..." indicator
- [ ] Verify PDF downloads automatically
- [ ] Open PDF in viewer
- [ ] Check that content matches preview

### 11. PDF Export - Template Verification

For each template:

- [ ] Select template
- [ ] Export PDF
- [ ] Verify PDF matches the on-screen preview
- [ ] Check colors are preserved
- [ ] Verify fonts render correctly
- [ ] Check that special characters display properly

### 12. PDF Export - Theme Settings

- [ ] Change accent color → Export → Verify color in PDF
- [ ] Change font → Export → Verify font in PDF
- [ ] Change font size → Export → Verify size in PDF
- [ ] Change margins → Export → Verify margins in PDF
- [ ] Change page size (A4 vs Letter) → Export → Verify page dimensions

### 13. PDF Export - Multi-Page Handling

- [ ] Create a resume with lots of content (3+ pages worth)
- [ ] Export PDF
- [ ] Verify content flows across multiple pages
- [ ] Check that section breaks don't split awkwardly
- [ ] Verify no cut-off text between pages

### 14. PDF Export - ATS Compatibility

- [ ] Select ATS template
- [ ] Export PDF
- [ ] Open PDF in viewer
- [ ] Try to select/copy text → should work perfectly
- [ ] Verify no images or decorative elements
- [ ] Check simple, clean formatting

### 15. PDF Export - Error Handling

- [ ] Try exporting without internet (if applicable)
- [ ] Try exporting a very long resume (10+ pages)
- [ ] Verify error messages are helpful if something fails
- [ ] Check that button returns to normal state after error

### 16. Combined Testing

- [ ] Create resume with all sections filled
- [ ] Switch between all 4 templates
- [ ] Customize each theme setting
- [ ] Export PDF for each template
- [ ] Verify all PDFs are high quality

### 17. Performance

- [ ] Template switching should be instant
- [ ] Theme changes should update preview < 100ms
- [ ] PDF generation should complete in < 10 seconds
- [ ] No lag when typing in editor

## Known Issues / Limitations

### Fonts in PDF

- Custom fonts require proper server setup to embed in PDF
- System fonts (Arial, Times) always work
- Web fonts (Inter, Roboto) may fall back if not loaded

### PDF File Size

- PDFs with lots of content may be 100-500KB
- This is normal for text-based PDFs

### Browser Compatibility

- Export works in all modern browsers
- PDF opens automatically (may require popup permission)

## Expected Behavior

### Template Switching

- Instant visual update in preview
- No content loss
- Auto-saves selection

### Theme Changes

- Real-time preview updates
- Debounced autosave (800ms)
- All settings persist across sessions

### PDF Export

- Matches on-screen preview exactly
- Text is selectable (important for ATS)
- Colors and fonts preserved
- Multi-page layout handled gracefully

## Common Issues & Fixes

### PDF doesn't download

- Check browser popup blocker
- Check download permissions
- Try different browser

### PDF looks different from preview

- Wait for preview to fully load before exporting
- Ensure all autosaves completed (check "Saved" indicator)
- Try refreshing page and exporting again

### Export button stuck on "Exporting..."

- Refresh page
- Check browser console for errors
- Report error message if shown

### Fonts look wrong in PDF

- This is expected for some system configurations
- ATS template always uses Arial (most compatible)
- Consider using ATS template for maximum compatibility

## Phase 3 Acceptance Criteria

✅ **Templates:**

- [ ] 4 distinct templates available
- [ ] Templates can be switched with instant preview update
- [ ] All sections render correctly in each template

✅ **Theme Customization:**

- [ ] All 8 theme settings are functional
- [ ] Changes update preview in real-time
- [ ] Settings persist after page refresh

✅ **PDF Export:**

- [ ] Export button works from editor
- [ ] PDF matches on-screen preview
- [ ] Text is selectable (ATS-readable)
- [ ] Multi-page layouts work without awkward breaks
- [ ] Works on both A4 and US Letter page sizes

✅ **Quality:**

- [ ] No TypeScript errors
- [ ] No console errors during normal use
- [ ] Performance is acceptable
- [ ] All features work together smoothly

## Next Steps

After Phase 3 testing passes:

- **Phase 4**: Billing + Plan Limits (Stripe integration, upgrade prompts, plan gating)
- **Phase 5**: AI Features (rewrite bullets, generate summary, tailor to job description)
- **Phase 6**: Growth + Polish (landing page, SEO, onboarding, analytics)
