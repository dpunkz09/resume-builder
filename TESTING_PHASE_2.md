# Phase 2 Testing Guide: Resume Editor + Live Preview

## What Was Built in Phase 2

### Editor Features

- **Split-view layout**: Editor on left, live preview on right
- **Autosave**: Debounced save (1 second after typing stops)
- **Personal Info Editor**: Name, headline, email, phone, location, website, social links
- **Summary Editor**: Professional summary textarea
- **Sections Manager**: Add/remove/reorder sections with visibility toggles
- **Experience Editor**: Work experience with position, company, dates, location, highlights
- **Education Editor**: Degrees with institution, field, GPA, graduation date
- **Skills Editor**: Skill categories with comma-separated skills
- **Live Preview**: Real-time formatted preview with proper section rendering

## Testing Checklist

### 1. Basic Editor Access

- [ ] Navigate to dashboard
- [ ] Click on a resume to edit it
- [ ] Verify split-view loads (editor left, preview right)
- [ ] Check that save status shows "Saved" or "Saving..."

### 2. Personal Info Section

- [ ] Fill in your full name → verify it appears in preview header
- [ ] Add headline → verify it shows below name
- [ ] Add contact info (email, phone, location) → verify in preview
- [ ] Add website → verify it's a clickable link in preview
- [ ] Add social links (LinkedIn, GitHub, etc.) → verify they appear

### 3. Professional Summary

- [ ] Write a paragraph in the summary → verify it renders in preview
- [ ] Clear the summary → verify "Professional Summary" section disappears

### 4. Add Experience Section

- [ ] Click "+ Experience" button
- [ ] Section should expand automatically
- [ ] Click "+ Add Experience" in the section
- [ ] Fill in:
  - Company name
  - Position/title
  - Start date
  - End date (or check "Currently Working Here")
  - Location (optional)
- [ ] Add 2-3 highlights/bullet points
- [ ] Verify experience appears formatted in preview with bullets

### 5. Add Education Section

- [ ] Click "+ Education" button
- [ ] Click "+ Add Education"
- [ ] Fill in:
  - Degree (e.g., "Bachelor of Science")
  - Institution name
  - Field of study
  - Graduation date
  - GPA (optional)
- [ ] Verify education appears in preview

### 6. Add Skills Section

- [ ] Click "+ Skills" button
- [ ] Click "+ Add Skill Category"
- [ ] Enter category name (e.g., "Programming Languages")
- [ ] Enter skills as comma-separated (e.g., "JavaScript, TypeScript, Python")
- [ ] Add another category (e.g., "Frameworks")
- [ ] Verify skills appear formatted as "Category: skill1, skill2..." in preview

### 7. Section Management Features

- [ ] **Visibility Toggle**: Click "Visible" button → it should turn to "Hidden" and section disappears from preview
- [ ] **Reordering**: Use up/down arrows to move sections → verify preview order changes
- [ ] **Expand/Collapse**: Click the arrow icon to collapse a section → content hides
- [ ] **Delete Section**: Click X button → section is removed

### 8. Multiple Items Per Section

- [ ] Add 2-3 work experiences → all should appear in preview
- [ ] Add 2-3 education entries → all should appear
- [ ] Remove an item → verify it disappears from preview

### 10. Add Certifications Section

- [ ] Add 2-3 work experiences → all should appear in preview
- [ ] Add 2-3 education entries → all should appear
- [ ] Remove an item → verify it disappears from preview

### 10. Add Certifications Section

- [ ] Click "+ Certifications" button
- [ ] Click "+ Add Certification"
- [ ] Fill in:
  - Certification name (e.g., "AWS Certified Solutions Architect")
  - Issuing organization (e.g., "Amazon Web Services")
  - Issue date
  - Expiry date (optional)
  - Credential URL (optional)
- [ ] Add 1-2 more certifications
- [ ] Verify they appear in preview with dates aligned right
- [ ] If URL provided, verify it's a clickable link

### 11. Add Languages Section

- [ ] Click "+ Languages" button
- [ ] Click "+ Add Language"
- [ ] Select language and proficiency level from dropdown
- [ ] Add 2-3 languages with different proficiency levels
- [ ] Verify they appear in preview with proficiency on the right

### 12. Add References Section

- [ ] Click "+ References" button
- [ ] Click "+ Add Reference"
- [ ] Fill in:
  - Full name
  - Title/Position
  - Company (optional)
  - Email (optional)
  - Phone (optional)
  - Relationship (optional)
- [ ] Add 2-3 references
- [ ] Verify they appear formatted in preview
- [ ] Check that the note about "References available upon request" is visible

### 13. Autosave Testing

- [ ] Make a change (e.g., edit name)
- [ ] Watch for "Saving..." indicator
- [ ] Wait 1-2 seconds → should change to "Saved"
- [ ] Refresh the page → changes should persist

### 13. Autosave Testing

- [ ] Make a change (e.g., edit name)
- [ ] Watch for "Saving..." indicator
- [ ] Wait 1-2 seconds → should change to "Saved"
- [ ] Refresh the page → changes should persist

### 14. Preview Formatting

- [ ] Verify preview has proper spacing between sections
- [ ] Check that section headers are styled (uppercase, colored)
- [ ] Verify dates align to the right for experience/education/certifications
- [ ] Check that bullet points render correctly for experience highlights
- [ ] Verify skills format as "Category: skill1, skill2"
- [ ] Check languages show proficiency on the right
- [ ] Verify certifications with URLs show clickable "View Credential" links
- [ ] Check references display all contact information

### 15. Empty States

- [ ] Create a new resume → verify it shows empty preview message
- [ ] Add a section but don't add items → verify "No [section] added yet" message
- [ ] Hide all sections → verify clean preview with just header

### 16. Edge Cases

- [ ] Very long name → verify it doesn't break layout
- [ ] Many bullet points (10+) → verify they all render
- [ ] Special characters in fields → verify they display correctly
- [ ] Multiple resumes → verify each has independent content

## Known Limitations (Future Phases)

- **Templates**: Only "classic" theme available (Phase 3)
- **PDF Export**: Not yet implemented (Phase 3)
- **Projects Section**: Editor placeholder only (Phase 2 enhancement)
- **AI Features**: Not yet available (Phase 5)
- **Billing**: Free tier only, no paid upgrades yet (Phase 4)

## Expected Behavior

### Autosave

- Debounced by 1 second
- Visual indicator shows save status
- All changes persist to database

### Preview Updates

- Real-time (as you type)
- No page refresh needed
- Only visible sections appear

### Performance

- Should feel snappy even with many items
- No lag when typing
- Preview renders instantly

## Common Issues & Fixes

### Preview not updating

- Check browser console for errors
- Verify autosave is working (watch "Saving..." indicator)
- Refresh the page

### Section not expanding

- Click the arrow icon on the left of section name
- Newly added sections auto-expand

### Can't delete item

- Look for the red trash icon next to each item
- Section delete is the X on the far right of section header

## Next Steps After Testing

If everything works:

1. Test with real resume content
2. Report any bugs or UI issues
3. Ready to proceed to Phase 3: Templates + PDF Export

If issues found:

- Note which test case failed
- Describe expected vs actual behavior
- Check browser console for errors
