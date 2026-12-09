package com.schemalabs;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Loads the CSRF token so the sign-in page gets its XSRF-TOKEN cookie before posting. */
@RestController
public class CsrfController {

    @GetMapping("/api/csrf")
    public void csrf(CsrfToken token) {
        token.getToken();
    }
}
