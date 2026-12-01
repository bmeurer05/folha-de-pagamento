package com.meurer.folhapagamento.config;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class SegurancaTest {
    @ParameterizedTest
    @CsvSource({"' ', senha", "admin, ' '"})
    void rejeitaCredencialAdministrativaEmBranco(String usuario, String senha) {
        var erro = assertThrows(IllegalArgumentException.class,
            () -> new Seguranca().administrador(usuario, senha));

        assertEquals("Configure ADMIN_USER e ADMIN_PASSWORD.", erro.getMessage());
    }
}
