# GSoC 2026 Proposal: Integrate O3 with the Authentication Module

## Student Information
*   **Student:** [Your Name]
*   **Project:** Integrate O3 with the Authentication module
*   **Mentors:** @beryl, @Jayasanka, @Ian Bacher

---

## 1. Problem Statement: The "MFA Gap"
Currently, the OpenMRS **Authentication Module** supports modern security features like TOTP (Time-based One-Time Password), but it is incompatible with the **OpenMRS 3 (O3)** frontend. 

### The Conflict:
*   **The Backend (2012 Era):** Sends a `302 Redirect` to a legacy JSP/GSP page when MFA is required.
*   **The Frontend (2021 Era):** O3 is a Single-Page App (SPA). When the browser follows that redirect, the modern React application is destroyed, interrupting the clinician’s workflow and blocking patient care.

---

## 2. Proposed Solution: The "JSON Challenge" Bridge
Instead of a physical "Page Redirect," I propose moving to a "Headless" communication model using **RESTful JSON Challenges.**

### Technical Breakdown:
1.  **Backend (Java):** Update the `AuthenticationFilter` to return a `401 Unauthorized` with a JSON payload (e.g., `{ "status": "challenge", "type": "totp" }`) instead of `sendRedirect()`.
2.  **Bridge (TypeScript):** Modify `openmrs-fetch.ts` to intercept this challenge and prevent the automatic `navigate()` call.
3.  **UI (React):** Create a new TOTP input modal in the `esm-login-app` that allows the user to stay within the O3 experience while completing their multi-factor check.

---

## 3. Implementation Roadmap
*   **Phase 1:** Modify the Java Authentication Module to support JSON challenges.
*   **Phase 2:** Update the O3 fetch interceptors to handle the "MFA Required" signal.
*   **Phase 3:** Design and build the React TOTP challenge modal according to Carbon Design System standards.
*   **Phase 4:** End-to-end testing with mock and real OpenMRS instances.

---

## 🌟 4. Future Cloud-Native Extensions (Bonus Features)
To future-proof this project, I have identified several high-impact cloud-native extensions that could be implemented as follow-up projects:

### A. The "MFA Legacy-Bridge Proxy"
A **Cloud Function** (Lambda/Firebase) that acts as a real-time translator. It intercepts redirects from **older** (Legacy-only) OpenMRS installs and "translates" them into modern JSON challenges for O3. This allows hospitals to modernize their UI without touching a single line of old Java code.

### B. "One-Tap" Push MFA
Integrating O3 with a Cloud Function that triggers **Mobile Push Notifications** (via Firebase Cloud Messaging). A doctor can simply tap "Approve" on their phone to log in, bypassing the need to type 6-digit codes.

### C. WhatsApp/SMS MFA Integration
Using Cloud Functions to bridge OpenMRS with **WhatsApp (Twilio/Infobip)** for hospitals where doctors may not have dedicated TOTP apps but always have messaging access.

---

## 5. Conclusion
By solving the "MFA Gap," this project brings enterprise-grade security to the modern OpenMRS 3.x platform, ensuring that hospitals around the world can secure their patient data without sacrificing the clinician experience.
