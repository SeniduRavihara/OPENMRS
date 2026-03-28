package com.openmrs.demo;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.ui.Model;

@Controller
public class LegacyController {

    @GetMapping("/mfa-challenge")
    public String challenge(Model model) {
        System.out.println("☕ [Java] Rendering Legacy Challenge Page...");
        return "legacy-challenge"; // Thymeleaf template
    }

    @PostMapping("/mfa-verify")
    @ResponseBody
    public String verify() {
        System.out.println("☕ [Java] Verifying Code on Server...");
        return "<h1>Java Dashboard</h1><p>You have successfully logged in via the LEGACY Java Redirect Flow.</p>";
    }
}
