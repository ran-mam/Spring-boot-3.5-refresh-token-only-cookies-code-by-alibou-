package com.backend.app.security;

import static com.backend.app.modal.Role.ADMIN;
import static com.backend.app.modal.Role.MANAGER;
import static com.backend.app.modal.Role.USER;

import java.util.Arrays;
import java.util.Collections;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.logout.LogoutHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfiguration {
        private final JwtAuthenticationFilter jwtAuthFilter;
        private final AuthenticationProvider authenticationProvider;
        private final LogoutHandler logoutHandler;

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
                return http
                                .csrf(AbstractHttpConfigurer::disable)
                                .authorizeHttpRequests(auth -> auth
                                                .requestMatchers("/api/v1/auth/**").permitAll()
                                                .requestMatchers("/api/v1/management/**")
                                                .hasAnyRole(ADMIN.name(), MANAGER.name())
                                                .requestMatchers("/api/v1/user/**")
                                                .hasAnyRole(USER.name())
                                                .anyRequest().authenticated())
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                                .authenticationProvider(authenticationProvider)
                                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
                                .cors(cors -> cors.configurationSource(new CorsConfigurationSource() {
                                        @Override
                                        @Nullable
                                        public CorsConfiguration getCorsConfiguration(
                                                        @NonNull HttpServletRequest request) {
                                                CorsConfiguration corsConfiguration = new CorsConfiguration();
                                                corsConfiguration.setAllowedOrigins(Arrays.asList(
                                                                "http://localhost:4200/",
                                                                "http://localhost:3300/"));

                                                corsConfiguration.setAllowedMethods(Collections.singletonList("*"));
                                                corsConfiguration.setAllowCredentials(true);
                                                corsConfiguration.setAllowedHeaders(Collections.singletonList("*"));
                                                corsConfiguration.setExposedHeaders(Arrays.asList("Authorization"));
                                                corsConfiguration.setMaxAge(3600l);

                                                return corsConfiguration;
                                        }
                                }))
                                .logout(logout -> logout.logoutUrl("/api/v1/auth/logout")
                                                .addLogoutHandler(logoutHandler)
                                                .logoutSuccessHandler((request, response,
                                                                authentication) -> SecurityContextHolder
                                                                                .clearContext()))
                                .build();
        }

}
