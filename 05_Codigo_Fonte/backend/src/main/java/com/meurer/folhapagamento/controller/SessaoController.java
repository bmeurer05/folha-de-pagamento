package com.meurer.folhapagamento.controller;

import java.security.Principal;
import java.util.Map;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class SessaoController {
    @GetMapping("/csrf")
    public CsrfToken csrf(CsrfToken token) { return token; }

    @GetMapping("/sessao")
    public Map<String, String> sessao(Principal administrador) {
        return Map.of("usuario", administrador.getName());
    }
}
