# User Perspective: The Clinical "Crash"

This document explains what the technical "302 Redirect" issue actually feels like for a doctor or nurse using OpenMRS 3.

---

## 🏥 The Clinician's Nightmare

From a doctor's perspective, the "302 Redirect" isn't just a status code—it is an **Application Crash.**

```mermaid
graph LR
    subgraph "Server (Java/Spring)"
        A["Legacy Backend<br/>(JSP Era)"]
    end

    subgraph "Client / Browser"
        B["React Frontend<br/>(O3 SPA)"]
    end

    A -- "❌ 302 Redirect<br/>(The Issue)" --> B
    
    style B fill:#fecaca,stroke:#dc2626
    style A fill:#f1f5f9
```

### 1. The Disappearing App
Dr. Sarah enters her password in the modern, sleek OpenMRS 3 (O3) interface. She expects to stay in her current clinical context. Instead, the moment she hits "Log In," the **entire O3 app vanishes.**

### 2. The Era Jump
The browser screen goes white for a second, and suddenly she is no longer in a modern app. She is looking at a **clunky, 10-year-old webpage** asking for her MFA code.

### 3. Total Context Loss
*   **The Problem:** Any unsaved patient notes or draft orders she was working on are **permanently lost** because the React app was "killed" to load that legacy page.
*   **The Dead End:** After she enters her code on that legacy page, she is often left on a blank white screen or a "404 Not Found" because the legacy backend doesn't know how to send her back to the O3 app.

---

## 🎯 The Goal of Your GSoC Fix
Your fix replaces this "Crash" with a **Seamless Handshake.** 
Instead of the modern O3 app vanishing, a beautiful **React MFA Modal** will simply slide over the current screen. Dr. Sarah stays in her app, stays in her context, and keeps her patient data safe.
