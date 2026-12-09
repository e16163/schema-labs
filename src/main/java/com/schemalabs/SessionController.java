package com.schemalabs;

import java.security.Principal;
import java.util.Map;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** The admin page asks who is signed in, and loads the CSRF token so its first post has the XSRF-TOKEN cookie. */
@RestController
public class SessionController {

    @GetMapping("/api/me")
    public Map<String, String> me(Principal user) {
        return Map.of("username", user.getName());
    }

    @GetMapping("/api/csrf")
    public void csrf(CsrfToken token) {
        token.getToken();
    }
}
