# OpenMRS Architectural Analysis

This document outlines the high-level architecture of OpenMRS and a deep-dive into the Authentication system integration between the Backend and O3 Frontend.

---

## 1. High-Level OpenMRS Architecture (O3 Ecosystem)

The system is divided into a robust Java-based backend and a modern Micro-frontend (MFE) architecture.

```mermaid
graph TD
    subgraph "Frontend (O3 SPA)"
        direction TB
        Host["O3 Core Framework (Host)"]
        MF1["Login App (MFE)"]
        MF2["Patient Chart (MFE)"]
        ESM_API["esm-api (contains openmrsFetch)"]
        
        Host --> MF1
        Host --> MF2
        MF1 --> ESM_API
        MF2 --> ESM_API
    end

    subgraph "Backend (OpenMRS Core & Modules)"
        REST["REST Web Services Module"]
        AUTH_MOD["Authentication Module"]
        CORE["OpenMRS Core (Java/Spring)"]
        DB[("MySQL Database")]

        REST --> AUTH_MOD
        AUTH_MOD --> CORE
        CORE --> DB
    end

    ESM_API -- "JSON / HTTPS" --> REST
```

---

## 2. Authentication Section Architecture (The Challenge Flow)

This diagram shows the current "Gap" where the system breaks for O3 because of legacy redirect patterns.

### Current (Broken) Flow vs. Proposed Fix

```mermaid
sequenceDiagram
    participant User as Clinician (O3 UI)
    participant O3 as O3 Login App (React)
    participant Fetch as openmrsFetch (esm-api)
    participant Filter as AuthenticationFilter (Java)
    participant Scheme as TotpAuthenticationScheme (Java)

    User->>O3: Enters Username/Password
    O3->>Fetch: openmrsFetch('/session', POST)
    Fetch->>Filter: Request credentials
    Filter->>Scheme: Validate Primary Factors
    
    Note right of Scheme: Primary OK, TOTP Required
    
    Scheme-->>Filter: Challenge URL (/loginTotp.page)
    
    alt Current Legacy Flow
        Filter-->>Fetch: 401 Unauthorized + Location Header
        Fetch->>User: Force Navigation to Legacy UI Page
        Note over User, Fetch: SPA context lost
    else Proposed GSoC Fix
        Filter-->>Fetch: 200 OK (JSON Challenge: TOTP)
        Fetch->>O3: Return Challenge Response
        O3->>User: Show React TOTP Input Modal
        User->>O3: Enters 6-digit code
        O3->>Fetch: Call verify endpoint
        Fetch->>Filter: Validate TOTP
        Filter-->>User: Auth Success
    end
```

---

## 3. Key Components Analysis

| Component | Role in Authentication | Location |
| :--- | :--- | :--- |
| **`openmrsFetch`** | Wraps browser `fetch`. Handles REST base URLs and auth failures. | `openmrs-esm-core/packages/framework/esm-api` |
| **`AuthenticationFilter`** | A Servlet Filter that intercepts all web requests to enforce auth. | `openmrs-module-authentication/omod/.../web` |
| **`WebAuthenticationScheme`** | Interface for schemes that require UI interaction (Redirects/Challenges). | `openmrs-module-authentication/api` |
| **`TotpAuthenticationScheme`** | Implementation for Time-based One-Time Passwords calculation. | `openmrs-module-authentication/omod/.../web` |
| **`session` endpoint** | A REST resource that returns the currently authenticated state. | `openmrs-module-webservices-rest` |

---

## 4. Why This Matters
In the O3 architecture, the frontend is responsible for the user journey. The Backend should behave like a **Headless API**, providing status and options (*HATEOAS style*), rather than forcing the browser to navigate to physical `.page` or `.jsp` files. Your project will transform the Authentication module from a "Legacy Web App Extension" into a "Modern API Provider."
