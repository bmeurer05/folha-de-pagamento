package com.meurer.folhapagamento.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class Seguranca {
    @Bean
    InMemoryUserDetailsManager administrador(@Value("${folha.admin.username}") String usuario,
                                              @Value("${folha.admin.password}") String senha) {
        if (usuario.isBlank() || senha.isBlank()) {
            throw new IllegalArgumentException("Configure ADMIN_USER e ADMIN_PASSWORD.");
        }
        return new InMemoryUserDetailsManager(User.withUsername(usuario)
            .password("{bcrypt}" + new BCryptPasswordEncoder().encode(senha))
            .roles("ADMIN").build());
    }

    @Bean
    SecurityFilterChain filtros(HttpSecurity http,
                                @Value("${server.servlet.session.cookie.name:JSESSIONID}") String cookieSessao) throws Exception {
        return http
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/csrf", "/api/login").permitAll()
                .requestMatchers("/api/**").hasRole("ADMIN")
                .anyRequest().permitAll())
            .requestCache(cache -> cache.disable())
            .exceptionHandling(errors -> errors
                .authenticationEntryPoint((req, res, ex) -> res.setStatus(401)))
            .formLogin(login -> login.loginProcessingUrl("/api/login")
                .successHandler((req, res, auth) -> res.setStatus(204))
                .failureHandler((req, res, ex) -> res.setStatus(401)))
            .logout(logout -> logout.logoutUrl("/api/logout")
                .deleteCookies(cookieSessao)
                .logoutSuccessHandler((req, res, auth) -> res.setStatus(204)))
            .build();
    }
}
