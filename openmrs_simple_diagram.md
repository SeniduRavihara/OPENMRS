# OpenMRS O3 Authentication: A Simple View

This document explains the project's goal in the simplest possible terms.

---

## 1. The Problem: The "Legacy Break"
The current system is like a bridge that suddenly stops. Because the old system wants to **redirect** the browser, the new O3 app "breaks" and has to reload an old-looking page.

```mermaid
graph LR
    A["Clinician"] --> B("O3 Login App")
    B -- "1. Logs In" --> C{"Backend"}
    C -- "2. Needs MFA" --> D["302 Redirect"]
    D -- "3. Kicks User Out" --> E["Legacy UI Page"]
    E --> F["❌ User leaves the modern O3 app!"]
    
    style E fill:#f96,stroke:#333,stroke-width:2px
    style F fill:#fff,stroke:none
```

---

## 2. Your Goal: The "Seamless Handshake"
Your project builds a **modern API bridge**. Instead of redirecting the whole browser, the backend just sends a "Challenge" message, and the O3 app stays open.

```mermaid
graph LR
    A["Clinician"] --> B("O3 Login App")
    B -- "1. Logs In" --> C{"Backend"}
    C -- "2. Sends Challenge JSON" --> B
    B -- "3. Shows TOTP Input" --> A
    A -- "4. Enters 6-digit code" --> B
    B -- "5. Validates" --> C
    C -- "6. Success" --> B
    B --> G["✅ User stays inside O3 throughout!"]
    
    style B fill:#bbf,stroke:#333,stroke-width:2px
    style G fill:#fff,stroke:none
```

---

## 3. The Backend vs. Frontend Bridge
The "Special Sauce" of your project is modifying the communication between these two parts:

| Component | Role in the Simple Story |
| :--- | :--- |
| **Backend Filter** | Changes from "Go to another page" to "Here is the challenge." |
| **`openmrsFetch`** | Changes from "Following the redirect" to "Catching the challenge." |
| **Login UI** | Changes from "One-page login" to "Multi-step smart login." |
