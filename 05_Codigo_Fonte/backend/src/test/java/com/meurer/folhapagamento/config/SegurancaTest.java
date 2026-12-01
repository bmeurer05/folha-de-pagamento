package com.meurer.folhapagamento.config;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class SegurancaTest {
    @Test
    void armazenaSenhaCodificadaEAtribuiPapelAdministrativo() {
        var usuario = new Seguranca().administrador("admin", "senha-de-teste").loadUserByUsername("admin");

        assertEquals("admin", usuario.getUsername());
        assertEquals("ROLE_ADMIN", usuario.getAuthorities().iterator().next().getAuthority());
        assertTrue(PasswordEncoderFactories.createDelegatingPasswordEncoder()
            .matches("senha-de-teste", usuario.getPassword()));
    }

    @ParameterizedTest
    @CsvSource({"' ', senha", "admin, ' '"})
    void rejeitaCredencialAdministrativaEmBranco(String usuario, String senha) {
        var erro = assertThrows(IllegalArgumentException.class,
            () -> new Seguranca().administrador(usuario, senha));

        assertEquals("Configure ADMIN_USER e ADMIN_PASSWORD.", erro.getMessage());
    }
}
