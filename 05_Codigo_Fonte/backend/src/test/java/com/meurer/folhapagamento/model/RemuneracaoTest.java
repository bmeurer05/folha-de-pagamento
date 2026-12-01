package com.meurer.folhapagamento.model;

import com.meurer.folhapagamento.service.Folha;
import java.math.BigDecimal;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.assertEquals;

class RemuneracaoTest {
    @Test
    void remuneraAsTresCategoriasETotalizaAmostra() {
        var padrao = new Colaborador("P001", "Ana", Tipo.PADRAO, valor("2000"));
        var comissionado = new Colaborador("C001", "Bruno", Tipo.COMISSIONADO, valor("2000"));
        comissionado.definirComissao(valor("10000"), valor("10"));
        var producao = new Colaborador("Q001", "Carla", Tipo.PRODUCAO, valor("1500"));
        producao.definirProducao(100, valor("5"));

        assertEquals(valor("2000.00"), padrao.getSalarioFinal());
        assertEquals(valor("3000.00"), comissionado.getSalarioFinal());
        assertEquals(valor("2000.00"), producao.getSalarioFinal());
        assertEquals(valor("7000.00"), new Folha(List.of(padrao, comissionado, producao)).total());
    }

    @ParameterizedTest
    @CsvSource({"10000, 0, 0.00", "10000, 100, 10000.00", "0.10, 5, 0.01", "0.09, 5, 0.00"})
    void calculaComissaoComLimitesEArredondamento(String vendas, String percentual, String esperado) {
        var colaborador = new Colaborador("C001", "Bruno", Tipo.COMISSIONADO, valor("0"));
        colaborador.definirComissao(valor(vendas), valor(percentual));
        assertEquals(valor(esperado), colaborador.getSalarioFinal());
    }

    @ParameterizedTest
    @CsvSource({"0, 5", "100, 0"})
    void calculaProducaoSemAdicional(int quantidade, String unitario) {
        var colaborador = new Colaborador("Q001", "Carla", Tipo.PRODUCAO, valor("1500"));
        colaborador.definirProducao(quantidade, valor(unitario));
        assertEquals(valor("1500.00"), colaborador.getSalarioFinal());
    }

    private static BigDecimal valor(String valor) {
        return new BigDecimal(valor);
    }
}
