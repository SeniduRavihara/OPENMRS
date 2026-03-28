# Simple Conflict: Legacy Backend vs. React Frontend

This diagram shows the simplest view of the technical conflict you are addressing for GSoC 2026.

---

## 💥 The Collision Point

The failure occurs because the **Server** issues a command that the **Browser** interprets globally, destroying the user's React session.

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

---

## 📍 Point of the Issue
The issue is the **302 Redirect (HTTP Redirect Order)**.

1.  **Backend Role:** It assumes the browser is in a "Page-at-a-Time" flow and sends a redirect to a physical JSP/GSP page.
2.  **React Role:** It is an SPA (Single Page Application) that maintains clinical state in memory. 
3.  **The Crash:** When the browser follows that 302 redirect, it completely **flushes the React app from memory.** The doctor is kicked from a modern 2026 UI into a 2012 legacy page.
