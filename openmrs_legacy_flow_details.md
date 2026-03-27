# The Legacy OpenMRS Authentication Flow

This is a deep-dive into how the "Traditional" OpenMRS UI handles logging in and MFA using **Server-Side Rendering.**

---

## 1. The Legacy Story: Step-by-Step

In this world, the **Server is the Master**, and the **Browser is just a Follower.**

1.  **The Interception:** You try to go to `/index.page` (The Dashboard). The server sees you aren't logged in.
2.  **Redirect #1:** The server says *"Stop! Go to the Login Room."* It sends a Redirect Order.
3.  **The First Reload:** Your browser kills the current vision and reloads into a new HTML page called **login.jsp**. You now see a username/password box.
4.  **The Submission:** You type your password and hit "Enter." The browser "unloads" the login page and sends your data to the server.
5.  **The "Challenge" Decision:** The server checks your password. It’s correct! But it realizes you have TOTP (MFA) enabled.
6.  **Redirect #2 (The Critical Step):** Instead of just asking for the code there, the server says *"Wait! Go to the Security Room."* It sends another Redirect Order.
7.  **The Second Reload:** Your browser kills the login page and reloads into a third HTML page called **loginTotp.gsp**. You now see an input box for the 6-digit code.
8.  **The Final Submission:** You type your TOTP code and hit "Enter." The browser unloads the security room and sends the code to the server.
9.  **Redirect #3:** The server validates the code. *"Perfect! Now go back to where you started."* It sends a final Redirect Order to `/index.page`.
10. **The Third Reload:** Your browser reloads one last time, and you finally see your patient chart.

---

## 2. The Legacy Sequence Diagram

```mermaid
sequenceDiagram
    participant User as Clinician (Browser)
    participant Filter as AuthenticationFilter (Java)
    participant JSP as Login Page (JSP/2004 Era)
    participant Auth as Auth Module (Brain)
    participant GSP as TOTP Challenge (GSP/2012 Era)

    User->>Filter: Request Dashboard
    Filter-->>User: [302 REDIRECT] to /login.page
    User->>JSP: Fetch Login HTML
    
    User->>Filter: [HTTP POST] (Credentials)
    Filter->>Auth: Hand over credentials
    
    Auth-->>User: [302 REDIRECT] to /loginTotp.page
    User->>GSP: Fetch TOTP HTML
    
    User->>Filter: [HTTP POST] (TOTP Code)
    Filter->>Auth: Hand over code
    Auth-->>User: [302 REDIRECT] back to Dashboard
```

---

## 3. The Ghost of Templates Past: JSP vs. GSP

You will notice two different file extensions in OpenMRS: `.jsp` and `.gsp`. Here is why:

| Engine | Era | Language | Description |
| :--- | :--- | :--- | :--- |
| **JSP** | 2004+ | Java | The "Foundation." Used for the original OpenMRS pages. |
| **GSP** | 2012+ | Groovy | The "UI Framework." Introduced to make modern UI components simpler. |
| **TSX** | 2021+ | React | **OpenMRS 3 (O3).** The modern architecture you are building for. |

**Why both are still here?**
OpenMRS evolves by building **on top** of old code, not by deleting it. When TOTP was added (around 2013), developers built the MFA challenge in **GSP**, but they kept the main Login page in **JSP** because it still worked fine. 

---

## 4. Why This "Kills" the New Era (O3)

In **O3 (React/TSX)**, we break the "Moving Orders" rule.
*   O3 is a **Single-Page App.** It wants to stay on **Step 1** forever. 
*   When the server sends a **302 Redirect (Move Order)**, the browser tries to follow it, which **destroys the React App.** 

**Your project converts those "Redirects" into "JSON Data Messages" so the React app stays alive!**
