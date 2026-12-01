package com.meurer.folhapagamento.service;

import com.meurer.folhapagamento.model.Tipo;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record DadosColaborador(
    @NotBlank(message = "Informe a matrícula.")
    @Pattern(regexp = "[0-9]{6}", message = "A matrícula deve conter exatamente seis dígitos de 0 a 9.") String matricula,
    @NotBlank(message = "Informe o nome.") @Size(max = 160)
    @Pattern(regexp = "\\p{L}[\\p{L}\\p{M}]*(?: +\\p{L}[\\p{L}\\p{M}]*)*",
             message = "O nome deve conter apenas letras e espaços entre palavras.") String nome,
    @NotNull(message = "Selecione a categoria.") Tipo tipo,
    @NotNull(message = "Informe o salário base.")
    @PositiveOrZero(message = "O salário base não pode ser negativo.")
    @Digits(integer = 15, fraction = 2) BigDecimal salarioBase,
    @PositiveOrZero(message = "O valor das vendas não pode ser negativo.")
    @Digits(integer = 15, fraction = 2) BigDecimal vendas,
    @DecimalMin(value = "0", message = "A comissão deve estar entre 0% e 100%.")
    @DecimalMax(value = "100", message = "A comissão deve estar entre 0% e 100%.")
    @Digits(integer = 3, fraction = 2) BigDecimal comissao,
    @PositiveOrZero(message = "A quantidade produzida não pode ser negativa.") Integer quantidade,
    @PositiveOrZero(message = "O valor unitário não pode ser negativo.")
    @Digits(integer = 15, fraction = 2) BigDecimal valorUnidade
) {}
