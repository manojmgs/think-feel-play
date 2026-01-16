# 🔍 Troubleshooting Guide - Missing Geolocation Data

**Issue:** City, Country, and IP address not appearing in Firebase  
**Date:** January 14, 2026  
**Status:** Debugging in progress

---

## 🎯 Quick Diagnosis

### Most Likely Causes:

1. **Firestore Rules Not Deployed** (80% probability)
   - Metadata is collected but write to Firebase fails
   - Check: Browser console shows permission errors

2. **Geolocation API Blocked/Failed** (15% probability)
   - CORS issue
   - Rate limit exceeded
   - Network error

3. **Existing User (Not New User)** (5% probability)
   - Metadata only collected for NEW users
   - If you logged in before, you're marked as existing

---

## 🔧 Step-by-Step Troubleshooting

### Step 1: Check Browser Console (CRITICAL)

**Open Developer Tools:**
1. Press **F12** on your keyboard
2. Click **Console** tab
3. Clear console (trash icon)
4. Sign in with Google
5. Look for these logs:

**✅ SUCCESS - Should see:**
```
[AuthContext] 🆕 New user detected - collecting metadata...
[UserMetadata] Fetching geolocation from API...
[UserMetadata] API response status: 200
[UserMetadata] API response data: { ip: "...", city: "...", ... }
[UserMetadata] ✅ Geolocation fetched successfully: { ip: "...", city: "...", ... }
[AuthContext] 📊 Metadata collected: { deviceType: "Desktop", ip: "...", city: "...", ... }
[AuthContext] 💾 Saving to Firestore: { ... }
[AuthContext] ✅ New user saved with metadata: CQT8UmPK37fv3GsfalxdF0pR48j2
```

**❌ PROBLEM - Might see:**
```
[AuthContext] Existing user updated: CQT8UmPK37fv3GsfalxdF0pR48j2
// No metadata collection (because you're not a new user)
```

**OR:**
```
[UserMetadata] ❌ Failed to fetch geolocation: Error: ...
[UserMetadata] Using fallback geolocation: { ip: "Unknown", city: "Unknown", ... }
```

**OR:**
```
FirebaseError: Missing or insufficient permissions
// Firestore rules not deployed!
```

---

### Step 2: Use Debug Component

**Look for debug panel in bottom-right corner:**

1. You should see a white box with "🧪 Metadata Debug"
2. Click **"🔍 Test Metadata Collection"** button
3. Watch the results appear
4. Check if IP, City, Country show up

**If debug panel is not visible:**
- Refresh page (Ctrl+F5)
- Check browser console for errors

---

### Step 3: Check Firestore Rules

**CRITICAL: Rules must be deployed!**

1. Open: https://console.firebase.google.com/project/think-feel-play/firestore/rules
2. Check "Last published" timestamp
3. Should be TODAY (January 14, 2026)

**If NOT today:**
- Rules were NOT deployed
- Follow `FIRESTORE_RULES_DEPLOYMENT.md`
- Deploy rules manually or via CLI

---

### Step 4: Test as NEW User

**Your current user might be "existing"**

To test as truly NEW user:

**Option 1: Delete your user from Firebase**
1. Go to: https://console.firebase.google.com/project/think-feel-play/firestore/data
2. Find your user document (CQT8UmPK37fv3GsfalxdF0pR48j2)
3. Delete it
4. Sign out from your app
5. Sign in with Google again (now you're "new")

**Option 2: Use different Google account**
1. Open Chrome Incognito window
2. Go to: http://localhost:8082
3. Sign in with DIFFERENT Google account
4. Check Firebase Console for that user

**Option 3: Test with email/WhatsApp login**
1. Enter a NEW email: `test-metadata@example.com`
2. Click "Start Playing"
3. Check Firebase Console

---

### Step 5: Check Network Tab

**If geolocation still not working:**

1. Press F12 → **Network** tab
2. Clear network log
3. Sign in with Google
4. Look for request to: `ipapi.co`

**✅ SUCCESS:**
```
Request URL: https://ipapi.co/json/
Status: 200 OK
Response: { "ip": "...", "city": "...", "country": "..." }
```

**❌ FAILURE scenarios:**

**CORS Error:**
```
Access to fetch at 'https://ipapi.co/json/' from origin 'http://localhost:8082' 
has been blocked by CORS policy
```
**Solution:** Use alternative API (see below)

**Rate Limit:**
```
Status: 429 Too Many Requests
```
**Solution:** Wait or use alternative API

**Network Error:**
```
Failed to fetch
```
**Solution:** Check internet connection

---

## 🔄 Alternative Geolocation APIs

If ipapi.co is blocked, switch to alternative:

### Option 1: ip-api.com (No CORS issues)

**Update `UserMetadataService.ts`:**

```typescript
const response = await fetch('http://ip-api.com/json/', {
  method: 'GET'
});

const data = await response.json();

this.cachedGeoLocation = {
  ip: data.query || 'Unknown',
  city: data.city || 'Unknown',
  country: data.country || 'Unknown',
  countryCode: data.countryCode || 'XX',
  timezone: data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
  latitude: data.lat,
  longitude: data.lon,
};
```

### Option 2: ipinfo.io (Requires API key but more reliable)

**Get free API key:**
1. Sign up: https://ipinfo.io/signup
2. Get token: https://ipinfo.io/account/token

**Update `UserMetadataService.ts`:**

```typescript
const response = await fetch('https://ipinfo.io/json?token=YOUR_API_KEY', {
  method: 'GET'
});

const data = await response.json();

const [city, region] = (data.city || 'Unknown').split(',');

this.cachedGeoLocation = {
  ip: data.ip || 'Unknown',
  city: city.trim() || 'Unknown',
  country: data.country || 'Unknown',
  countryCode: data.country || 'XX',
  timezone: data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
  latitude: data.loc?.split(',')[0],
  longitude: data.loc?.split(',')[1],
};
```

---

## 🧪 Manual Test Script

**Test geolocation API directly in browser console:**

```javascript
// Test ipapi.co
fetch('https://ipapi.co/json/')
  .then(r => r.json())
  .then(data => console.log('✅ ipapi.co:', data))
  .catch(err => console.error('❌ ipapi.co failed:', err));

// Test ip-api.com
fetch('http://ip-api.com/json/')
  .then(r => r.json())
  .then(data => console.log('✅ ip-api.com:', data))
  .catch(err => console.error('❌ ip-api.com failed:', err));

// Test ipinfo.io (no key)
fetch('https://ipinfo.io/json')
  .then(r => r.json())
  .then(data => console.log('✅ ipinfo.io:', data))
  .catch(err => console.error('❌ ipinfo.io failed:', err));
```

Run this in browser console and see which API works!

---

## 📊 Check Firebase Console Directly

**Manual verification:**

1. Go to: https://console.firebase.google.com/project/think-feel-play/firestore/data
2. Click: `users` collection
3. Find your user document (CQT8UmPK37fv3GsfalxdF0pR48j2)
4. Expand the document
5. Look for these fields:

**Should have:**
- ✅ `deviceType: "Desktop"`
- ✅ `platform: "Win32"`
- ✅ `screen: "1366x768"`
- ✅ `language: "en-US"`
- ✅ `userAgent: "Mozilla/5.0..."`
- ✅ **`ip: "Your IP"`** ← Check this!
- ✅ **`city: "Your City"`** ← Check this!
- ✅ **`country: "Your Country"`** ← Check this!
- ✅ `countryCode: "XX"`
- ✅ `timezone: "Your/Timezone"`
- ✅ `firstLoginTimestamp: 1768420428446`

**If missing:**
- Metadata was NOT saved
- Check console for errors
- Deploy Firestore rules
- Try as new user

---

## 🎯 Common Issues & Solutions

### Issue 1: "Existing user updated" (No metadata)

**Problem:** You're not a NEW user, so metadata isn't collected

**Solution:**
- Delete your user from Firebase
- OR use different account
- OR test with email/WhatsApp login

### Issue 2: "Permission denied" error

**Problem:** Firestore rules not deployed

**Solution:**
```bash
firebase deploy --only firestore:rules
```

Or deploy manually in Firebase Console

### Issue 3: "CORS policy" error

**Problem:** Geolocation API blocked by browser

**Solution:**
- Switch to ip-api.com (no CORS issues)
- Or run from deployed domain (not localhost)

### Issue 4: "429 Too Many Requests"

**Problem:** Exceeded API rate limit (1000/day)

**Solution:**
- Wait for rate limit reset (next day)
- Use alternative API
- Get paid API key

### Issue 5: All fields show "Unknown"

**Problem:** Geolocation API failed

**Solution:**
- Check network connectivity
- Try alternative API
- Check browser console for specific error

---

## ✅ Verification Checklist

Before contacting support, verify:

- [ ] Firestore rules deployed (check timestamp)
- [ ] Browser console open (F12)
- [ ] Signed in as NEW user (or deleted old user)
- [ ] Debug component visible (bottom-right)
- [ ] Network tab shows API call
- [ ] No CORS errors in console
- [ ] Firebase Console open (check users collection)

---

## 🚨 Emergency Fixes

### Quick Fix 1: Force Metadata Collection

**If you're an existing user but want metadata:**

Temporarily modify `signInWithGoogle()`:

```typescript
// Force as new user for testing
const isNewUser = true; // Change from: !userDoc.exists()
```

### Quick Fix 2: Skip Geolocation (Use Fallback)

**If API keeps failing:**

```typescript
// In UserMetadataService.ts
async getGeoLocation(): Promise<GeoLocation | null> {
  // Skip API call entirely
  this.cachedGeoLocation = {
    ip: 'Test-IP',
    city: 'Test-City',
    country: 'Test-Country',
    countryCode: 'TC',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
  
  this.geoLocationFetched = true;
  return this.cachedGeoLocation;
}
```

### Quick Fix 3: Use Browser-Based Detection

**No API required:**

```typescript
// Detect timezone (always works)
const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

// Extract country from timezone (rough estimate)
const country = timezone.split('/')[0]; // "Europe/Warsaw" → "Europe"
```

---

## 📞 Getting Help

If still not working, provide:

1. **Browser console screenshot** (all logs)
2. **Network tab screenshot** (API calls)
3. **Firebase Console screenshot** (your user document)
4. **Which test scenario you tried**
5. **Any error messages**

---

**Document Status:** Ready for debugging  
**Last Updated:** January 14, 2026  
**Priority:** 🔴 CRITICAL - Must resolve before production

**Follow steps above and report back what you see! 🔍**

