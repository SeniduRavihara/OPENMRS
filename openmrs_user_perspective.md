# The Clinician's Nightmare: A User Perspective Flow

This is what actually happens to a doctor or nurse trying to use OpenMRS 3.x with MFA enabled today.

---

## 🏥 The User Journey (Mermaid Flow)

```mermaid
journey
    title The Broken MFA Experience
    section Login Start
      Clinician at O3 Login: 5: Clinician
      Enters Password: 5: Clinician
      Clicks "Log In": 5: Clinician
    section The Technical Gap
      API Call to Backend: 3: openmrsFetch
      Backend sends 401 Redirect: 1: Auth Filter
      Bridge force-navigates: 1: openmrsFetch
    section The Frustration
      O3 App Disappears: 1: Clinician
      Legacy/404 Page Loads: 1: Clinician
      "What happened to my chart?": 1: Clinician
```

---

## 📜 Step-by-Step Story

### 1. The Expectation
Dr. Sarah opens her tablet to check a patient’s latest vitals. She sees the clean, modern OpenMRS 3 (O3) login screen. She enters her credentials, knowing her account is secured with TOTP.

### 2. The Multi-Step Challenge
As soon as she clicks **"Log In"**, she expects to see a simple box asking for her 6-digit code (MFA).

### 3. The "Era Collision"
Suddenly, the modern O3 app **vanishes.**
*   The browser's address bar changes. 
*   The screen goes white for a second. 
*   The high-end React interface is gone.

### 4. The Result: A Dead End
Instead of being asked for a TOTP code **inside** the app, she is now staring at a **server error page (404)** or a **broken legacy JSP page** from 10 years ago. 

**Result:** Dr. Sarah is stuck. She cannot see her patients. She has to call the IT department and ask them to **disable her MFA** just so she can do her job.

---

## 💡 The Fix (Your Project)
Your project ensures that in **Step 3**, instead of "Vanishing," the O3 app stays open and smoothly transition to a modern TOTP input modal, just like our `mfa-demo`.
