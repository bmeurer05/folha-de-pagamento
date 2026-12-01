package com.meurer.folhapagamento.controller;

import com.meurer.folhapagamento.config.Seguranca;
import com.meurer.folhapagamento.model.Colaborador;
import com.meurer.folhapagamento.repository.ColaboradorRepository;
import com.meurer.folhapagamento.service.ColaboradorService;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(properties = {
    "folha.admin.username=admin",
    "folha.admin.password=SenhaApenasParaTeste"
})
@Import({ColaboradorService.class, Seguranca.class})
class PagamentoWebTest {
    private static final String CADASTRO = """
        {"matricula":"010001","nome":"Ana","tipo":"PADRAO","salarioBase":2000.00}
        """;

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ColaboradorRepository repositorio;

    @Test
    void protegeCadastroEEmiteFolhaAposAutenticacao() throws Exception {
        mvc.perform(get("/api/colaboradores")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/login")).andExpect(status().isForbidden());
        var sessao = autenticar();

        when(repositorio.saveAndFlush(any(Colaborador.class))).thenAnswer(invocacao -> {
            Colaborador registro = invocacao.getArgument(0);
            when(repositorio.findById(1L)).thenReturn(Optional.of(registro));
            return registro;
        });

        mvc.perform(get("/api/sessao").session(sessao))
            .andExpect(jsonPath("$.usuario").value("admin"));
        mvc.perform(get("/api/colaboradores").session(sessao))
            .andExpect(status().isOk());
        mvc.perform(post("/api/colaboradores").session(sessao).header("X-CSRF-TOKEN", csrf(sessao))
                .contentType(MediaType.APPLICATION_JSON).content(CADASTRO))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.salarioFinal").value("2000.00"));
        mvc.perform(get("/api/folha").session(sessao).param("id", "1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.total").value("2000.00"));
        mvc.perform(delete("/api/colaboradores/1").session(sessao).header("X-CSRF-TOKEN", csrf(sessao)))
            .andExpect(status().isNoContent());
        mvc.perform(post("/api/logout").session(sessao).header("X-CSRF-TOKEN", csrf(sessao)))
            .andExpect(status().isNoContent());
    }

    @Test
    void retornaErrosDeValidacaoFormatoDuplicidadeERegistroInexistente() throws Exception {
        var sessao = autenticar();
        var token = csrf(sessao);

        mvc.perform(post("/api/colaboradores").session(sessao).header("X-CSRF-TOKEN", token)
                .contentType(MediaType.APPLICATION_JSON).content(CADASTRO.replace("010001", "123")))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.mensagem").value(org.hamcrest.Matchers.startsWith("matricula:")));
        mvc.perform(post("/api/colaboradores").session(sessao).header("X-CSRF-TOKEN", token)
                .contentType(MediaType.APPLICATION_JSON).content("{"))
            .andExpect(status().isBadRequest());
        mvc.perform(put("/api/colaboradores/1").session(sessao).header("X-CSRF-TOKEN", token)
                .contentType(MediaType.APPLICATION_JSON).content(CADASTRO))
            .andExpect(status().isNotFound());

        when(repositorio.saveAndFlush(any())).thenThrow(new DataIntegrityViolationException("matrícula"));
        mvc.perform(post("/api/colaboradores").session(sessao).header("X-CSRF-TOKEN", token)
                .contentType(MediaType.APPLICATION_JSON).content(CADASTRO))
            .andExpect(status().isConflict());
    }

    private MockHttpSession autenticar() throws Exception {
        var sessao = new MockHttpSession();
        mvc.perform(post("/api/login").session(sessao).header("X-CSRF-TOKEN", csrf(sessao))
                .param("username", "admin").param("password", "incorreta"))
            .andExpect(status().isUnauthorized());
        return (MockHttpSession) mvc.perform(post("/api/login").session(sessao).header("X-CSRF-TOKEN", csrf(sessao))
                .param("username", "admin").param("password", "SenhaApenasParaTeste"))
            .andExpect(status().isNoContent()).andReturn().getRequest().getSession(false);
    }

    private String csrf(MockHttpSession sessao) throws Exception {
        var resposta = mvc.perform(get("/api/csrf").session(sessao))
            .andExpect(status().isOk()).andReturn().getResponse();
        return com.jayway.jsonpath.JsonPath.read(resposta.getContentAsString(), "$.token");
    }
}
