package com.schemalabs;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

/** The intake page is open to visitors (UC-01); the Schema Labs Admin page and its API need the admin sign-in (UC-02). */
@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/admin.html", "/admin.js", "/api/admin/**").authenticated()
                        .anyRequest().permitAll())
                .formLogin(form -> form.loginPage("/login.html").loginProcessingUrl("/login")
                        .defaultSuccessUrl("/admin.html", true).failureUrl("/login.html?error"))
                .logout(logout -> logout.logoutSuccessUrl("/login.html?logout"))
                // A visitor has no session to protect, so the public intake post needs no CSRF token
                .csrf(csrf -> csrf.spa().ignoringRequestMatchers("/api/intake"))
                .build();
    }

    @Bean
    InMemoryUserDetailsManager users(@Value("${app.admin-username}") String username, @Value("${app.admin-password}") String password) {
        return new InMemoryUserDetailsManager(User.withUsername(username)
                .password(PasswordEncoderFactories.createDelegatingPasswordEncoder().encode(password)).roles("ADMIN").build());
    }
}
