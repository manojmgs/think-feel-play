# Clean Architecture - File Cleanup Guide

## Date: February 9, 2026

## Overview
This document identifies files that can be archived, removed, or kept for specific purposes.

---

## 1. Test Files (Development Only)

### **Keep for Development:**
These files are useful for debugging Firebase/Firestore connectivity:

```
public/
├── firebase-test.html      # Keep - Firebase auth testing (639 lines)
└── firestore-test.html     # Keep - Firestore integration testing (115 lines)
```

**Recommendation:** ✅ Keep in `public/` folder
- Useful for debugging production Firebase issues
- Only 754 lines total
- Not included in production build
- Helpful for QA testing

---

## 2. HTML Files

### **Root HTML:**
```
index.html                  # ✅ REQUIRED - Main app entry point
```

### **Public HTML:**
```
public/firebase-test.html   # ✅ Keep - Development testing
public/firestore-test.html  # ✅ Keep - Development testing
```

**Action:** No cleanup needed - all HTML files serve a purpose.

---

## 3. Unused/Duplicate TS/TSX Files

### **Check for Duplicates:**
Run this command to find potential duplicates:

\`\`\`powershell
# Find files with similar names
Get-ChildItem -Path "src" -Recurse -Include "*.ts","*.tsx" | 
  Group-Object Name | 
  Where-Object { $_.Count -gt 1 } | 
  Format-Table Name, Count
\`\`\`

### **Legacy Files to Archive:**

#### **After Testing New Architecture:**
1. `src/contexts/AuthContext.tsx` (1,013 lines)
   - Archive as: `src/contexts/legacy/AuthContextLegacy.tsx`
   - Replace with: `src/contexts/AuthContextRefactored.tsx`

2. `src/services/profiles/ProfileCreationService.ts`
   - Check if still used after FTUE refactoring
   - May be consolidated into `ApiClient.ftue.complete()`

---

## 4. Configuration Files

### **Keep All:**
```
✅ components.json          # Shadcn UI config
✅ eslint.config.js         # Linting rules
✅ tsconfig.json            # TypeScript config
✅ vite.config.ts           # Build config
✅ tailwind.config.ts       # Tailwind CSS
✅ package.json             # Dependencies
```

---

## 5. Documentation Files

### **Current Documentation:**
```
Root directory has 50+ .md files!
```

### **Consolidation Strategy:**

#### **Keep & Organize:**
Create `docs/` structure:

\`\`\`
docs/
├── architecture/
│   ├── ARCHITECTURE_REFACTORING_SUMMARY.md
│   ├── IMPLEMENTATION_SUMMARY.md
│   └── STORAGE_SYNC_ARCHITECTURE.md
│
├── guides/
│   ├── TESTING_INSTRUCTIONS.md
│   ├── DEPLOYMENT_CHECKLIST.md
│   └── QUESTION_BANK_GUIDE.md
│
├── features/
│   ├── FTUE-plan.md
│   ├── LANGUAGEBEE_ARCHITECTURE.md
│   └── SANTA_TIMER_IMPLEMENTATION.md
│
├── phases/
│   ├── PHASE1-parent-ftue.md
│   ├── PHASE2-kid-profiles.md
│   ├── PHASE3-teacher-ftue.md
│   ├── PHASE4-compliance.md
│   └── PHASE5-mobile-sync.md
│
└── legacy/
    └── (Move old/completed docs here)
\`\`\`

#### **Archive These:**
Move to `docs/legacy/`:
- `FIX_SUMMARY.md` (completed fixes)
- `SESSION_SUMMARY.md` (old sessions)
- `DEMO_PROFILE_FIX_SUMMARY.md` (completed)
- `EMAIL_ALREADY_IN_USE_FIX.md` (completed)
- `FIRESTORE_USER_DOC_FIX.md` (completed)

---

## 6. Data Files

### **Check These:**
```
Root directory:
├── dev_mark_resp.json      # ❓ Development data - move to /mock-server/
├── resp3.json              # ❓ Development data - move to /mock-server/
├── resp4.json              # ❓ Development data - move to /mock-server/
├── response.json           # ❓ Development data - move to /mock-server/
├── response2.json          # ❓ Development data - move to /mock-server/
└── duplicates_by_role.csv  # ❓ QA artifact - move to /tests/
```

**Action:** Move to appropriate directories.

---

## 7. Text Files

### **Root Directory:**
```
├── Age Based Skills and Desgin.txt       # → docs/design/
├── Complete Age-Specific Design Rules... # → docs/design/
├── Complete Technical Data Models...     # → docs/architecture/
├── FAQ for Your Team                     # → docs/guides/
├── master desgin review 25 jan.txt      # → docs/reviews/
├── Rule Engine Algorithms...            # → docs/algorithms/
├── santa                                # → docs/features/ or delete
├── santa rule                           # → docs/features/ or delete
└── Marketing Playbook...                # → docs/marketing/
```

**Action:** Organize into `docs/` subdirectories.

---

## 8. Cleanup Script

Create `scripts/cleanup-architecture.ps1`:

\`\`\`powershell
#!/usr/bin/env pwsh
# Architecture Cleanup Script

Write-Host "🧹 Starting architecture cleanup..." -ForegroundColor Green

# 1. Create docs structure
Write-Host "Creating docs/ structure..."
$docsDirs = @(
    "docs/architecture",
    "docs/guides",
    "docs/features",
    "docs/phases",
    "docs/legacy",
    "docs/design",
    "docs/reviews",
    "docs/algorithms",
    "docs/marketing"
)

foreach ($dir in $docsDirs) {
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
}

# 2. Move JSON files to mock-server
Write-Host "Moving JSON test files..."
$jsonFiles = @("dev_mark_resp.json", "resp3.json", "resp4.json", "response.json", "response2.json")
foreach ($file in $jsonFiles) {
    if (Test-Path $file) {
        Move-Item -Path $file -Destination "mock-server/" -Force
        Write-Host "  Moved $file" -ForegroundColor Yellow
    }
}

# 3. Move text files to docs
Write-Host "Organizing documentation..."
Move-Item -Path "Age Based Skills and Desgin.txt" -Destination "docs/design/" -Force -ErrorAction SilentlyContinue
Move-Item -Path "Complete Age-Specific Design Rules*" -Destination "docs/design/" -Force -ErrorAction SilentlyContinue
Move-Item -Path "FAQ for Your Team" -Destination "docs/guides/" -Force -ErrorAction SilentlyContinue
Move-Item -Path "Marketing Playbook*" -Destination "docs/marketing/" -Force -ErrorAction SilentlyContinue

# 4. Archive completed MD files
Write-Host "Archiving completed documentation..."
$legacyDocs = @(
    "FIX_SUMMARY.md",
    "SESSION_SUMMARY.md",
    "DEMO_PROFILE_FIX_SUMMARY.md",
    "EMAIL_ALREADY_IN_USE_FIX.md",
    "FIRESTORE_USER_DOC_FIX.md"
)

foreach ($doc in $legacyDocs) {
    if (Test-Path $doc) {
        Move-Item -Path $doc -Destination "docs/legacy/" -Force
        Write-Host "  Archived $doc" -ForegroundColor Cyan
    }
}

Write-Host "✅ Cleanup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Review docs/legacy/ and delete if no longer needed"
Write-Host "2. Test application to ensure nothing broke"
Write-Host "3. Commit changes with message: 'chore: Clean architecture and organize documentation'"
\`\`\`

---

## 9. Backup Before Cleanup

\`\`\`powershell
# Create backup
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupDir = "backup_$timestamp"
New-Item -ItemType Directory -Path $backupDir

# Copy important files
Copy-Item -Path "src/contexts/AuthContext.tsx" -Destination "$backupDir/" -Force
Copy-Item -Path "src/services/api/ApiClient.ts" -Destination "$backupDir/" -Force

Write-Host "✅ Backup created: $backupDir"
\`\`\`

---

## 10. Verification Checklist

After cleanup:

- [ ] Run `npm run build` - No errors
- [ ] Run `npm run lint` - No new warnings
- [ ] Run `npm run type-check` - TypeScript passes
- [ ] Test FTUE flow - Works correctly
- [ ] Test authentication - Login/logout works
- [ ] Test API calls - All endpoints respond
- [ ] Check bundle size - Should be smaller
- [ ] Verify documentation is accessible

---

## Summary

### **Keep:**
- ✅ All HTML files (index.html + test files)
- ✅ All configuration files
- ✅ Core TypeScript/TSX files

### **Organize:**
- 📁 Move .md files to `docs/` subdirectories
- 📁 Move .txt files to `docs/` subdirectories  
- 📁 Move JSON test data to `mock-server/`
- 📁 Move CSV artifacts to `tests/`

### **Archive:**
- 📦 Legacy AuthContext after new one is tested
- 📦 Completed fix documentation to `docs/legacy/`

### **Delete (After Verification):**
- ❌ None recommended yet - wait for QA completion

---

## Next Steps

1. ✅ Run cleanup script
2. ✅ Test application thoroughly
3. ✅ Commit organized structure
4. ⏳ Monitor for 1 sprint
5. ⏳ Delete legacy files if no issues

---

**Status:** Ready for execution after manual QA approval.

