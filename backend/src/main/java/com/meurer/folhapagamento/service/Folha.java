package com.meurer.folhapagamento.service;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.meurer.folhapagamento.model.Colaborador;
import java.math.BigDecimal;
import java.util.List;

public record Folha(List<Colaborador> colaboradores, @JsonFormat(shape = JsonFormat.Shape.STRING) BigDecimal total) {
    public Folha(List<Colaborador> colaboradores) {
        this(List.copyOf(colaboradores), colaboradores.stream()
            .map(Colaborador::getSalarioFinal).reduce(new BigDecimal("0.00"), BigDecimal::add));
    }
}
