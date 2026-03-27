# GSoC 2026 Proposal: Integrating O3 with the Authentication Module

*   **Student:** [Your Name]
*   **University:** [Your University]
*   **Mentors:** Jayasanka Weerasinghe, Ian Bacher
*   **Project Title:** Seamless Multi-Factor Authentication (MFA) Integration for OpenMRS 3.x (O3)

---

## 1. Introduction
OpenMRS 3.x (O3) provides a modern, responsive user experience for clinicians. However, the advanced security features of the **Authentication Module**—such as Two-Factor Authentication (TOTP) and custom authentication schemes—are currently disconnected from the O3 frontend. My goal is to bridge this gap by modernizing the communication between the backend authentication filters and the O3 frontend libraries, ensuring that security-conscious implementations can use O3 without sacrificing advanced authentication workflows.

## 2. Problem Understanding (The Gap)
After exploring the `openmrs-module-authentication` and `openmrs-esm-core` repositories, I have identified the root cause of the current integration failure:

### A. The Backend "Redirect" Trap
In [`AuthenticationFilter.java`](file:///home/senidu/PROJECTS/OPENMRS/openmrs-module-authentication/omod/src/main/java/org/openmrs/module/authentication/web/AuthenticationFilter.java), the current logic depends on a 401 Unauthorized response coupled with a `Location` header redirecting to a Legacy UI page (e.g., `/loginTotp.page`). 
*   **File:** `AuthenticationFilter.java:L178-186`
*   **Result:** This legacy approach is designed for traditional web apps but breaks the Single-Page Application (SPA) flow of O3.

### B. The Frontend "Navigate" Response
In [`openmrs-fetch.ts`](file:///home/senidu/PROJECTS/OPENMRS/openmrs-esm-core/packages/framework/esm-api/src/openmrs-fetch.ts), the `openmrsFetch` utility automatically handles these redirects by calling `navigate({ to: location })`.
*   **File:** `openmrs-fetch.ts:L201-210`
*   **Result:** This force-navigates the user away from the O3 application into the Legacy UI environment just to enter a TOTP code, resulting in a fractured user experience.

---

## 3. Proposed Solution
Instead of a "hard redirect" to a new page, I propose a **JSON-based Step Authentication Flow**.

### Phase A: Backend Modernization (`openmrs-module-authentication`)
*   **Challenge States:** Introduce a mechanism where the `AuthenticationFilter` detects JSON-based requests (O3) and returns a JSON payload instead of a 401 redirect.
*   **New Response Format:**
    ```json
    {
      "authenticated": false,
      "challengeType": "TOTP",
      "sessionId": "XYZ-123",
      "links": [{ "rel": "verify", "uri": "/auth/totp/verify" }]
    }
    ```
*   **Endpoint Update:** Ensure the TOTP validation endpoint supports RESTful POST requests from O3.

### Phase B: Frontend Framework (`openmrs-esm-core`)
*   **Extend `openmrsFetch`**: Modify the interceptor in `openmrs-fetch.ts` to recognize a "Challenge" status. Instead of calling `navigate`, it will return the challenge data to the calling login component.
*   **Challenge Handler**: Implement a central "Challenge Handler" that can trigger an Overlay or Modal for OTP entry without losing the application state.

### Phase C: O3 UI Components
*   **TOTP Screen:** Create a modern React-based TOTP entry screen using the Carbon Design System.
*   **Accountability:** Integrate "Change History" views in the O3 Patient Chart where authentication events related to record access are logged.

---

## 4. Implementation Flow
1.  **Login Attempt:** O3 → Backend (`/ws/rest/v1/session`)
2.  **Challenge Issued:** Backend → O3 (JSON: `challengeType: TOTP`)
3.  **UI Switch:** O3 detects challenge → Renders TOTP Input Component.
4.  **Verification:** O3 → Backend (`/auth/totp/verify`)
5.  **Final Auth:** UI completes login and refreshes session.

---

## 5. Technology Stack
*   **Backend:** Java, Spring Security (Potential migration), OpenMRS Core.
*   **Frontend:** TypeScript, React, Carbon Design System.
*   **Communication:** RESTful APIs, JSON, `openmrsFetch` (RxJS-based).

---

## 6. Timeline (Estimated)
| Week | Focus Area | Deliverables |
| :--- | :--- | :--- |
| **Week 1-2** | **Community Bonding** | Setting up local O3 dev environment; Finalizing JSON schema for challenges. |
| **Week 3-4** | **Backend (Java)** | Modifying `AuthenticationFilter` to support JSON-based challenges. |
| **Week 5-6** | **Backend (Java)** | Updating `TotpAuthenticationScheme` and verification endpoints. |
| **Week 7** | **Midterm Eval** | **Demo: Backend issuing JSON TOTP challenges to Postman.** |
| **Week 8-9** | **Frontend (Core)** | Extending `openmrsFetch` to catch and return authentication challenges. |
| **Week 10-11** | **Frontend (UI)** | Building the O3 TOTP/MFA React components. |
| **Week 12-13** | **Polishing** | Unit testing, documentation on Wiki, and final bug fixes. |

---

## 7. Why Me?
I have already explored the `openmrs-module-authentication` and `openmrs-esm-core` repositories and performed a deep dive into the code. I have a strong foundation in **React/TypeScript** and **Java/Spring**, and I am passionate about improving global health through secure and user-friendly software.
