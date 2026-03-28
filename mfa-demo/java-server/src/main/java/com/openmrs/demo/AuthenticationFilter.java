package com.openmrs.demo;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import java.io.IOException;

@Component
public class AuthenticationFilter implements Filter {

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) 
            throws IOException, ServletException {
        
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        // 🩺 SIMULATE LOGIN ATTEMPT
        if (httpRequest.getServletPath().equals("/login") && httpRequest.getMethod().equalsIgnoreCase("POST")) {
            
            System.out.println("☕ [Java] Processing Login Request...");
            
            // 🛑 THE BUG: Forced Server-Side Redirect
            // Even if the user is O3, we issue a 302 to a legacy page
            System.out.println("💣 [Java] AuthenticationFilter.java: Issuing forced sendRedirect to /loginTotp.page");
            httpResponse.sendRedirect("/mfa-challenge"); 
            return;
        }

        chain.doFilter(request, response);
    }
}
