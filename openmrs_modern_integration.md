# Modern OpenMRS 3 (O3) Interaction Model

This document outlines the modern, headless communication pattern that O3 uses to interact with the OpenMRS Backend.

---

## 🏗️ The Architectural Pattern (The "Modern" Way)

In the O3 era, the server acts exclusively as a **Data Provider (Headless API)**, and the browser handles all **UI Orchestration**.

```mermaid
graph LR
    subgraph "Server (Java/Spring)"
        A["Provides raw<br/><b>JSON DATA</b>"]
    end

    subgraph "Browser (React / O3)"
        B["Responsible for<br/><b>BUILDING THE UI</b>"]
    end

    A -- "JSON / REST API" --> B
    B -- "Interprets Data" --> B
```

---

## 📊 Comparison: The Legacy vs. Modern Request

| Feature | Legacy (JSP/GSP) | Modern (O3 / React) |
| :--- | :--- | :--- |
| **Request Type** | Synchronous Form Post | Asynchronous `fetch()` Promise |
| **Response Content** | Compiled HTML / 302 Redirect | Raw JSON Data / 401 Challenge |
| **Browser Action** | Unloads page, loads new URL | Stays on page, updates state |

---

## 🎯 The GSoC Goal

Your project ensures that the **Authentication Module** stops behaving like the "Legacy" model (issuing hard redirects to JSP/GSP pages) and starts behaving like the **Modern** model (providing JSON challenges that the React Login App can catch and handle in-place).
