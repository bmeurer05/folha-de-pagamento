package com.meurer.folhapagamento.service;

import com.meurer.folhapagamento.model.Colaborador;
import com.meurer.folhapagamento.model.Tipo;
import com.meurer.folhapagamento.repository.ColaboradorRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class ColaboradorServiceTest {
    private final ColaboradorRepository repositorio = mock(ColaboradorRepository.class);
    private final ColaboradorService servico = new ColaboradorService(repositorio);
    private final BigDecimal base = new BigDecimal("2000.00");

    @BeforeEach
    void ecoarCadastroSalvo() {
        when(repositorio.saveAndFlush(any(Colaborador.class))).thenAnswer(invocacao -> invocacao.getArgument(0));
    }

    @Test
    void mantemSomenteOSalarioBaseNaCategoriaPadrao() {
        var colaborador = servico.salvar(null,
            new DadosColaborador("010001", "Ana", Tipo.PADRAO, base, null, null, null, null));

        assertEquals(base, colaborador.getSalarioFinal());
        assertNull(colaborador.getVendas());
        assertNull(colaborador.getQuantidade());
    }

    @Test
    void aplicaComissaoPadraoEPreservaPercentualZero() {
        var vendas = new BigDecimal("10000.00");
        var comissaoPadrao = servico.salvar(null,
            new DadosColaborador("010001", "João da Silva", Tipo.COMISSIONADO, base, vendas, null, null, null));
        var semComissao = servico.salvar(null,
            new DadosColaborador("010002", "Ana", Tipo.COMISSIONADO, base, vendas, BigDecimal.ZERO, null, null));

        assertEquals("010001", comissaoPadrao.getMatricula());
        assertEquals(new BigDecimal("2500.00"), comissaoPadrao.getSalarioFinal());
        assertEquals(base, semComissao.getSalarioFinal());
    }

    @Test
    void alteraCategoriaECalculaProducao() {
        var anterior = new Colaborador("010001", "Ana", Tipo.COMISSIONADO, base);
        anterior.definirComissao(new BigDecimal("10000.00"), new BigDecimal("5.00"));
        when(repositorio.findById(1L)).thenReturn(Optional.of(anterior));

        var alterado = servico.salvar(1L,
            new DadosColaborador("010001", "Ana Silva", Tipo.PRODUCAO, base, null, null, 100, new BigDecimal("5.00")));

        assertSame(anterior, alterado);
        assertEquals("Ana Silva", alterado.getNome());
        assertEquals(Tipo.PRODUCAO, alterado.getTipo());
        assertNull(alterado.getVendas());
        assertEquals(new BigDecimal("2500.00"), alterado.getSalarioFinal());
    }

    @Test
    void rejeitaProducaoSemValorPorUnidadeAntesDeSalvar() {
        var dados = new DadosColaborador("010001", "Ana", Tipo.PRODUCAO, base, null, null, 100, null);

        var erro = assertThrows(ResponseStatusException.class, () -> servico.salvar(null, dados));

        assertEquals(HttpStatus.BAD_REQUEST, erro.getStatusCode());
        assertEquals("Informe o valor por unidade.", erro.getReason());
        verify(repositorio, never()).saveAndFlush(any());
    }

    @Test
    void geraFolhaIndividualEConsolidadaEExcluiRegistroExistente() {
        var ana = new Colaborador("010001", "Ana", Tipo.PADRAO, base);
        var bruno = new Colaborador("020001", "Bruno", Tipo.PADRAO, base);
        when(repositorio.findById(1L)).thenReturn(Optional.of(ana));
        when(repositorio.findAll(Sort.by("nome", "matricula"))).thenReturn(List.of(ana, bruno));

        assertEquals(List.of(ana), servico.gerarFolha(1L).colaboradores());
        assertEquals(new BigDecimal("4000.00"), servico.gerarFolha(null).total());
        servico.excluir(1L);

        verify(repositorio).delete(ana);
        var erro = assertThrows(ResponseStatusException.class, () -> servico.excluir(2L));
        assertEquals(HttpStatus.NOT_FOUND, erro.getStatusCode());
    }
}
