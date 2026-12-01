package com.meurer.folhapagamento;

import com.jayway.jsonpath.JsonPath;
import com.meurer.folhapagamento.model.Colaborador;
import com.meurer.folhapagamento.model.Tipo;
import com.meurer.folhapagamento.repository.ColaboradorRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(useMainMethod = SpringBootTest.UseMainMethod.ALWAYS, properties = {
    "spring.datasource.url=jdbc:h2:mem:folha-integracao;MODE=MySQL",
    "spring.datasource.username=sa",
    "spring.datasource.password=",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "folha.admin.username=admin",
    "folha.admin.password=SenhaApenasParaTeste"
})
@AutoConfigureMockMvc
class AplicacaoTest {
    @Autowired
    private MockMvc mvc;

    @Autowired
    private ColaboradorRepository repositorio;

    @Test
    void iniciaAplicacaoEAtualizaColaboradorPersistidoPelaApi() throws Exception {
        var salvo = repositorio.saveAndFlush(
            new Colaborador("020001", "Ana", Tipo.PADRAO, new BigDecimal("2000.00")));

        var sessao = new MockHttpSession();
        sessao = (MockHttpSession) mvc.perform(post("/api/login")
                .session(sessao).header("X-CSRF-TOKEN", csrf(sessao))
                .param("username", "admin").param("password", "SenhaApenasParaTeste"))
            .andExpect(status().isNoContent())
            .andReturn().getRequest().getSession(false);

        mvc.perform(put("/api/colaboradores/{id}", salvo.getId())
                .session(sessao).header("X-CSRF-TOKEN", csrf(sessao))
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"matricula":"020001","nome":"Ana Silva","tipo":"PRODUCAO",
                     "salarioBase":2000.00,"quantidade":100,"valorUnidade":5.00}
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.salarioFinal").value("2500.00"));

        var recarregado = repositorio.findById(salvo.getId()).orElseThrow();
        assertEquals("Ana Silva", recarregado.getNome());
        assertEquals(new BigDecimal("2500.00"), recarregado.getSalarioFinal());
    }

    private String csrf(MockHttpSession sessao) throws Exception {
        var resposta = mvc.perform(get("/api/csrf").session(sessao))
            .andExpect(status().isOk()).andReturn().getResponse();
        return JsonPath.read(resposta.getContentAsString(), "$.token");
    }
}
