# The Authentication Gap: Legacy Backend meeting React Frontend

This diagram explains the technical "Collision Point" that your project will resolve.

---

## 💥 The Point of Failure (The Missing Modal)

When the modern React app talks to a legacy backend filter that doesn't understand SPAs, the application "crashes" back to the JSP era.

```mermaid
graph TD
    subgraph "The Modern Layer (Browser Memory)"
        REACT["<b>React O3 App</b><br/>(Maintains clinical context)"]
    end

    subgraph "The Legacy Layer (Java Server)"
        FILTER["<b>AuthenticationFilter.java</b><br/>(Expects SSR Flow)"]
        JSP["<b>Legacy /loginmfa.page</b><br/>(Hard-coded JSP/GSP)"]
    end

    %% THE FLOW
    REACT -- "1. POST /session<br/>(credentials)" --> FILTER
    FILTER -- "2. Check Multi-factor Status" --> FILTER
    
    %% THE GAP (THE ISSUE)
    FILTER -- "3. 302 REDIRECT /loginmfa.page<br/>(THE ISSUE)" --> BROWSER_CORE["Native Browser Navigation"]
    
    %% THE CRASH
    BROWSER_CORE -- "4. Kills React Processes" --> REACT
    BROWSER_CORE -- "5. Hard Page Load" --> JSP
    
    %% STYLES
    style REACT fill:#2563eb,color:#fff,stroke:#1e3a8a
    style FILTER fill:#f97316,color:#fff,stroke:#7c2d12
    style BROWSER_CORE fill:#9b1c1c,color:#fff,stroke:#b91c1c
    style JSP fill:#64748b,color:#fff,stroke:#1e293b
```

---

## 📍 Identifying "The Issue"
The issue occurs at **Step 3** in the diagram. 

*   **At the Backend:** The Java code performs a `sendRedirect()` which is a "Move Order" intended for old JSP pages.
*   **At the Browser:** The browser receives this "Move Order" and obeys it globally, wiping out the entire **React O3 App** from its memory. Since the app is an SPA, everything Dr. Sarah was doing is lost.

**Your Goal:** You are changing Step 3 from a **"Global Move Order"** to a **"Modern JSON Signal."** Instead of the browser killing the React app, it should deliver those instructions *to* the React app so it can show a modal.
