# OpenMRS Ecosystem & Architecture Guide

OpenMRS is not a single application—it is a **Modular Platform.** This guide explains how the different repositories you've seen (Core, Modules, and ESMs) work together.

---

## 1. The Modular Architecture (The "Plugin" Model)
OpenMRS is built like a "Base Engine" with "Plugins."

*   **OpenMRS Core:** The heavy machinery (Database, Patient Models, API).
*   **Modules (.omod):** These are Java plugins. They add features (like MFA, Appointments, or Radiology) without changing the Core.
*   **Frontend (O3 ESMs):** Modern React applications that talk to the backend via the REST API.

---

## 2. The Architectural Map
This diagram shows how your **MFA Login** data moves through the different repositories.

```mermaid
graph TD
    subgraph "Frontend Layer (React / Microfrontends)"
        O3_SHELL["O3 Shell (The Browser App)"]
        LOGIN_APP["esm-login-app (The UI)"]
        O3_SHELL --- LOGIN_APP
    end

    subgraph "API Gateway"
        REST["REST Web Services Module<br/>(/ws/rest/v1)"]
    end

    subgraph "Backend Engine (Java / Spring)"
        CORE["OpenMRS Core (The Foundation)"]
        
        subgraph "The Authentication Era Conflict"
            AUTH_MODULE["Authentication Module<br/>(The Logic / 'The Brain')"]
            LEGACY_UI["Legacy UI Module<br/>(Old JSP/GSP Views)"]
        end
    end

    %% The Data Journey
    LOGIN_APP -- "1. POST /session" --> REST
    REST -- "2. Check Credentials" --> AUTH_MODULE
    AUTH_MODULE -- "3. Verify User" --> CORE
    
    %% The Broken Path
    AUTH_MODULE -- "❌ 4. Old-School Redirect" --> LEGACY_UI
    LEGACY_UI -- "❌ 5. Browser Page Reload" --> O3_SHELL
    
    %% THE PROJECT FIX (The Modern Path)
    AUTH_MODULE -- "✅ 4. JSON Message (Challenge Needed)" --> REST
    REST -- "✅ 5. API Response" --> LOGIN_APP
    LOGIN_APP -- "✅ 6. Show React OTP Modal" --> O3_SHELL
```

---

## 3. How the Pieces Connect "Really"
*   **Java to Java:** Modules (like the Authentication Module) connect to the **Core** using Spring Dependency Injection. They share the same database and memory.
*   **Java to React:** The **REST Module** acts as a bridge. It converts Java objects into JSON that your React app can understand.
*   **React to React:** Different O3 apps (like Login, Patient Chart, etc.) are connected using **Single-SPA**, which lets them appear as one seamless application even if they are in different repos.

---

## 4. Your Strategic Role
The **Authentication Module** was built for the **Legacy UI** era. It expects to "talk" to JSPs by redirecting them.

**Your Job:** You are the engineer building the **Modern Bridge**. You are teaching an old, heavy Java module how to ignore the old JSP views and talk directly to the new React Login App using modern JSON messages.
