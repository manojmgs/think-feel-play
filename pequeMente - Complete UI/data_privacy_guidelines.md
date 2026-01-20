# DATA PRIVACY & PROTECTION GUIDELINES
## For Educational Apps with Children's Data (US, UK, EU Compliance)

---

## CRITICAL RULES (NON-NEGOTIABLE)

### 1. AGE VERIFICATION & CONSENT

**Under 13 (US - COPPA):**
- ❌ NEVER collect data from children under 13 without verifiable parental consent
- ✅ Use email verification to parent BEFORE any data collection
- ✅ Parent must actively opt-in (not opt-out)

**Under 16 (EU - GDPR):**
- ❌ NEVER collect data from children under 16 without parental consent
- ✅ Age gate at signup: "How old are you?"
- ✅ If under 16 → require parent email verification

**Under 13 (UK - Age Appropriate Design Code):**
- ❌ NEVER use data for profiling or behavioral advertising
- ✅ Default settings must be most privacy-protective
- ✅ Geolocation OFF by default
- ✅ Data sharing OFF by default

---

## 2. WHAT YOU CAN COLLECT (MINIMUM NECESSARY)

### ✅ ALLOWED:
- Child's first name only (NOT full name)
- Age or birth year (NOT exact birthdate)
- Game progress data
- Decision patterns (anonymized)
- Time spent
- Learning analytics

### ❌ PROHIBITED WITHOUT SPECIAL CONSENT:
- Full name
- Email address (for child)
- Phone number
- Physical address
- Photographs
- Voice recordings
- Precise geolocation
- Biometric data
- Any personally identifiable information (PII)

---

## 3. DATA STORAGE & SECURITY

### ENCRYPTION (MANDATORY):
```
✅ Data in transit: TLS 1.3 minimum
✅ Data at rest: AES-256 encryption
✅ Database: Encrypted backups
✅ API communications: HTTPS only
```

### ACCESS CONTROL:
```
✅ Role-based access (RBAC)
✅ Principle of least privilege
✅ Multi-factor authentication for admin access
✅ Audit logs for all data access
```

### DATA RETENTION:
```
✅ Keep only as long as necessary
✅ Delete upon account deletion request
✅ Auto-delete inactive accounts after 3 years (notify before deletion)
✅ Allow parent to download all child data before deletion
```

---

## 4. PARENTAL RIGHTS (MUST IMPLEMENT)

### Parents MUST be able to:
1. **View** all data collected about their child
2. **Download** all data in portable format (JSON/CSV)
3. **Delete** all data permanently within 30 days of request
4. **Correct** inaccurate data
5. **Control** what data is collected (granular consent)
6. **Revoke** consent at any time

### Implementation:
```
Parent Dashboard → "My Child's Data" section:
- View all stored data
- Download button (exports JSON)
- Delete account button (with confirmation)
- Privacy settings (toggle each data type)
- Contact support for corrections
```

---

## 5. CONSENT REQUIREMENTS

### Initial Signup Flow:
```
Step 1: Parent creates account
Step 2: Parent receives email verification
Step 3: Parent confirms email
Step 4: Parent adds child profile
Step 5: Parent reads privacy policy (plain language)
Step 6: Parent explicitly consents:
   □ I consent to collect learning analytics
   □ I consent to AI-powered insights (optional)
   □ I consent to share data with school (if applicable)
   □ I have read the privacy policy

Step 7: Only THEN can child play
```

### Ongoing Consent:
```
✅ Re-confirm consent annually
✅ Notify parent of any policy changes
✅ Require new consent for new data types
✅ Easy opt-out at any time
```

---

## 6. THIRD-PARTY SHARING (STRICT LIMITS)

### ❌ NEVER share child data with:
- Advertisers
- Data brokers
- Social media platforms
- Marketing companies
- Any non-essential third parties

### ✅ ONLY share with:
- Analytics providers (with Data Processing Agreement)
- Cloud hosting (AWS, Google Cloud with proper contracts)
- Schools (with explicit parent consent)
- Payment processors (parent data only, not child)

### Data Processing Agreements (DPAs) REQUIRED:
```
All third parties MUST sign DPA that guarantees:
- They won't use data for their own purposes
- They'll delete data when you delete it
- They'll secure data to same standard
- They won't share with others
- They're GDPR/COPPA compliant
```

---

## 7. PRIVACY POLICY (PLAIN LANGUAGE)

### MUST include:
1. What data you collect (bullet list)
2. Why you collect it (specific purposes)
3. How long you keep it (retention period)
4. Who can see it (no third parties except X)
5. How to delete it (simple instructions)
6. How to contact you (email, phone)
7. Last updated date

### Example Privacy Policy Snippet:
```
WHAT WE COLLECT:
• Your child's first name (to personalize the experience)
• Age (to show age-appropriate content)
• Game progress (to save their place)
• Thinking patterns (to show you their growth)

WE DO NOT COLLECT:
• Full name, email, address, phone number
• Photos, videos, or voice recordings
• Location data
• Any data from other apps

WHY WE COLLECT IT:
• To show you how your child's thinking develops
• To adapt challenges to their skill level
• To save progress between sessions

WHO CAN SEE IT:
• Only you (the parent)
• Your child's teacher (if you give permission)
• No one else. Ever.

HOW LONG WE KEEP IT:
• As long as your account is active
• Deleted within 30 days if you request deletion
• Auto-deleted after 3 years of inactivity

HOW TO DELETE:
• Go to Settings → Delete Account
• Or email us: privacy@yourapp.com
• We'll delete everything within 30 days
```

---

## 8. SECURITY BREACH PROTOCOL

### If data breach occurs:

**Within 72 hours:**
1. Notify all affected parents by email
2. Notify data protection authorities:
   - US: FTC (if COPPA violation)
   - EU: Local DPA (if GDPR breach)
   - UK: ICO (if UK users affected)
3. Document the breach (what, when, how many affected)

**Notification must include:**
- What happened
- What data was exposed
- What you're doing about it
- How parents can protect themselves
- Contact information for questions

---

## 9. COOKIES & TRACKING

### ❌ BANNED for children:
- Advertising cookies
- Social media tracking pixels
- Cross-site tracking
- Behavioral profiling

### ✅ ALLOWED (with disclosure):
- Essential cookies (login, session)
- Analytics cookies (anonymized, aggregated only)
- Preference cookies (settings, language)

### Cookie Banner:
```
"We use cookies to save your login and remember your settings.
We do NOT use cookies for advertising or tracking.
[Accept Essential Only] [Accept All]"
```

---

## 10. AI & AUTOMATED DECISIONS

### If using AI for insights:
```
✅ Disclose AI usage in privacy policy
✅ Allow parents to opt-out of AI features
✅ Don't use AI for automated decisions affecting child
✅ Human review for any high-stakes decisions
✅ Explain how AI works (in simple terms)
```

### Example Disclosure:
```
"We use AI to generate summaries of your child's progress.
This is optional. You can turn it off in Settings.
AI never makes decisions about your child—only provides information."
```

---

## 11. SCHOOL DATA SHARING

### If schools use your app:
```
✅ Separate Data Processing Agreement with school
✅ School is data controller, you are data processor
✅ Still need parental consent (school can't waive this)
✅ FERPA compliance (US schools)
✅ Student data cannot be used for commercial purposes
✅ Data deleted when student leaves school (or graduates)
```

---

## 12. INTERNATIONAL TRANSFERS

### If you store data outside user's country:
```
✅ Use Standard Contractual Clauses (EU)
✅ Notify users where data is stored
✅ Ensure same level of protection
✅ Prefer EU/UK/US cloud providers with compliance certifications
```

---

## 13. COMPLIANCE CHECKLIST

### Before Launch:

**Legal:**
- [ ] Privacy policy written (plain language)
- [ ] Terms of service (separate from privacy policy)
- [ ] COPPA compliance verified (US)
- [ ] GDPR compliance verified (EU)
- [ ] UK Age Appropriate Design Code compliance
- [ ] Data Processing Agreements with all vendors

**Technical:**
- [ ] Encryption implemented (transit & rest)
- [ ] Age gate at signup
- [ ] Parental consent flow
- [ ] Parent dashboard (view/download/delete data)
- [ ] Account deletion process
- [ ] Data export functionality
- [ ] Audit logging enabled
- [ ] Security testing completed

**Operational:**
- [ ] Data breach response plan documented
- [ ] Privacy officer assigned
- [ ] Staff trained on data handling
- [ ] Regular security audits scheduled
- [ ] Annual compliance review scheduled

---

## 14. RECOMMENDED CERTIFICATIONS

### Get these to build trust:
```
✅ COPPA Safe Harbor (US) - iKeepSafe, PRIVO, or TRUSTe
✅ Student Privacy Pledge signatory
✅ SOC 2 Type II certification (for enterprise)
✅ ISO 27001 certification (data security)
```

---

## 15. RED FLAGS TO AVOID

### ❌ NEVER do these:
1. Sell child data to anyone
2. Use child data for advertising
3. Share data without consent
4. Collect more than necessary
5. Keep data longer than needed
6. Make deletion difficult
7. Hide important info in fine print
8. Default to least-private settings
9. Require unnecessary permissions
10. Use dark patterns to get consent

---

## 16. PENALTIES FOR NON-COMPLIANCE

### US (COPPA):
- Up to $50,120 per violation
- Each child affected = separate violation
- FTC enforcement actions are public

### EU (GDPR):
- Up to €20 million OR 4% of global revenue (whichever is higher)
- Per violation basis

### UK (ICO):
- Up to £17.5 million OR 4% of global revenue
- Reputational damage

**Bottom line: Compliance is cheaper than penalties.**

---

## 17. PRACTICAL IMPLEMENTATION CHECKLIST

### Week 1:
- [ ] Write privacy policy (use lawyer or template)
- [ ] Implement age gate
- [ ] Set up parent email verification

### Week 2:
- [ ] Build parent dashboard
- [ ] Add data export feature
- [ ] Implement account deletion

### Week 3:
- [ ] Enable encryption (TLS, AES)
- [ ] Set up access controls
- [ ] Implement audit logging

### Week 4:
- [ ] Test all privacy features
- [ ] Train team on compliance
- [ ] Document data breach protocol

### Before Launch:
- [ ] Legal review of privacy policy
- [ ] Security penetration test
- [ ] Final compliance audit

---

## 18. RESOURCES

### US:
- FTC COPPA Rules: ftc.gov/coppa
- Student Privacy Pledge: studentprivacypledge.org

### EU:
- GDPR Text: gdpr.eu
- Data Protection Authorities: edpb.europa.eu

### UK:
- ICO Age Appropriate Design Code: ico.org.uk/aadc
- ICO Children's Code: ico.org.uk/for-organisations/childrens-code

### Templates:
- Privacy policy generator: iubenda.com, termly.io
- DPA templates: gdpr.eu/data-processing-agreement

---

## YOUR SIMPLE COMPLIANCE FORMULA

```
1. Collect ONLY what you need
2. Get PARENT consent (not child)
3. Encrypt EVERYTHING
4. Let parents VIEW, DOWNLOAD, DELETE
5. NEVER sell or advertise with child data
6. Delete when ASKED or after 3 years
7. Plain language PRIVACY POLICY
8. NOTIFY if breach within 72 hours
```

**Follow these 8 rules = 90% compliant**

---

## FINAL NOTE

**When in doubt:**
- Choose more privacy, not less
- Ask parent permission
- Make it easy to delete
- Use plain language
- Be transparent

**You're dealing with children's data. Treat it like gold. Protect it like your own child's data.**

---

## Version: 1.0
**Last Updated:** January 2026  
**Legal Disclaimer:** This is guidance only. Consult a qualified attorney for legal advice specific to your situation.