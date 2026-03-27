# OpenMRS O3 Authentication: Advanced Integration Roadmap

This document details the exact technical requirements to resolve the "Fake Redirect" challenge and integrate the Authentication Module with the O3 UI.

---

## 1. The "Fake Redirect" Sequence
This diagram shows the specific interaction between the Backend Filter and the `openmrsFetch` logic.

```mermaid
sequenceDiagram
    participant O3 as O3 Login App
    participant Fetch as openmrsFetch (esm-api)
    participant Auth as AuthenticationFilter (Java)

    O3->>Fetch: POST /session (username/password)
    Fetch->>Auth: Request
    Note over Auth: Password Correct, MFA Needed
    Auth-->>Fetch: 401 Unauthorized + Location: /loginTotp.page
    
    Note over Fetch: [CRITICAL INTERCEPTION POINT]
    
    alt Current Logic (Broken)
        Fetch->>O3: navigate('/loginTotp.page')
        Note right of O3: SPA reloads, user leaves O3
    else Proposed Logic (Goal)
        Fetch->>Fetch: Intercept 401 + Location
        Fetch->>O3: Resolve Promise with { challenge: 'TOTP' }
        O3->>O3: Show React TOTP Input
    end

    O3->>Fetch: POST /auth/totp/verify (code)
    Fetch->>Auth: Validate
    Auth-->>O3: 200 OK + Session Cookie
```

---

## 2. Technical Requirements: Frontend (`openmrs-fetch.ts`)

In the `@openmrs/esm-api` package, specifically in `openmrsFetch`, the following logic must be modified:

### Target Block (Lines 201-218):
Current implementation force-navigates on auth failure:
```typescript
if (
  (url === makeUrl(sessionEndpoint) && response.status === 403) ||
  (redirectAuthFailure.enabled && redirectAuthFailure.errors.includes(response.status))
) {
  const location = redirectAuthFailure.url || response.headers.get('location');
  navigate({ to: location }); // <--- THIS IS THE GAP
}
```

### Requirement:
Implement a **"Challenge Detection"** check. If the `location` header contains a known challenge pattern (like `loginTotp.page`), the function must:
1.  **Stop** the `navigate()` call.
2.  **Parse** the location or response body for challenge metadata.
3.  **Return** a rejected promise with a custom `AuthChallengeError` that the Login UI can catch and handle.

---

## 3. Technical Requirements: Backend (`AuthenticationFilter.java`)

The backend must be made "SPA-Aware."

### Requirement:
In `AuthenticationFilter.handleAuthenticationFailure`, add logic to check for the `Accept: application/json` or a custom O3 header:
1.  **Identify O3 Requests:** If the request is from a modern API client (like O3), do **not** perform an HTTP 302 redirect.
2.  **Send 401 with Metadata:** Return a 401 status but include a `Location` header (the "Fake Redirect") that serves as a machine-readable string and optionally a JSON body:
    ```json
    {
      "status": "challenge_required",
      "scheme": "totp",
      "links": [{ "rel": "authenticate", "uri": "/auth/mfa/totp" }]
    }
    ```

---

## 4. Final Integration: The TOTP Submission
The project must implement a new REST strategy to submit the secondary token:
*   **Method:** `POST`
*   **Payload:** `{ "token": "123456", "sessionId": "..." }`
*   **Outcome:** Backend validates the token against the `UserLogin` object stored in the HTTP Session and marks the session as fully authenticated.
