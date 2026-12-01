package com.meurer.folhapagamento.controller;

import com.meurer.folhapagamento.model.Colaborador;
import com.meurer.folhapagamento.model.Tipo;
import com.meurer.folhapagamento.service.ColaboradorService;
import com.meurer.folhapagamento.service.DadosColaborador;
import com.meurer.folhapagamento.service.Folha;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.csrf.DefaultCsrfToken;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ControllersTest {
    @Test
    void encaminhaOperacoesDoCadastroEEmiteFolha() {
        var servico = mock(ColaboradorService.class);
        var controller = new PagamentoController(servico);
        var dados = new DadosColaborador("010001", "Ana", Tipo.PADRAO, new BigDecimal("2000.00"),
            null, null, null, null);
        var colaborador = new Colaborador(dados.matricula(), dados.nome(), dados.tipo(), dados.salarioBase());
        var lista = List.of(colaborador);
        var folha = new Folha(lista);
        when(servico.listar()).thenReturn(lista);
        when(servico.salvar(null, dados)).thenReturn(colaborador);
        when(servico.salvar(1L, dados)).thenReturn(colaborador);
        when(servico.gerarFolha(1L)).thenReturn(folha);

        assertEquals(lista, controller.listar());
        assertSame(colaborador, controller.cadastrar(dados));
        assertSame(colaborador, controller.alterar(1L, dados));
        assertSame(folha, controller.emitir(1L));
        controller.excluir(1L);
        verify(servico).excluir(1L);
    }

    @Test
    void apresentaTokenEUsuarioDaSessao() {
        var controller = new SessaoController();
        var token = new DefaultCsrfToken("X-CSRF-TOKEN", "_csrf", "token-de-teste");

        assertSame(token, controller.csrf(token));
        assertEquals(Map.of("usuario", "admin"), controller.sessao(() -> "admin"));
    }

    @Test
    void traduzOsTiposDeErroDaApi() {
        var controller = new ErrosController();
        var resultado = new BeanPropertyBindingResult(new Object(), "dados");
        resultado.addError(new FieldError("dados", "matricula", "Informe a matrícula."));
        var validacao = new MethodArgumentNotValidException(null, resultado);

        assertEquals("matricula: Informe a matrícula.", controller.validacao(validacao).get("mensagem"));
        assertEquals("Confira o formato dos dados informados.", controller.formato().get("mensagem"));
        assertEquals("Já existe um colaborador com esta matrícula.", controller.duplicidade().get("mensagem"));
        var resposta = controller.negocio(new ResponseStatusException(HttpStatus.NOT_FOUND, "Registro ausente."));
        assertEquals(HttpStatus.NOT_FOUND, resposta.getStatusCode());
        assertEquals(Map.of("mensagem", "Registro ausente."), resposta.getBody());
    }
}
