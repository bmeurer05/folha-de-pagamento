package com.meurer.folhapagamento.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Entity
@Table(uniqueConstraints = @UniqueConstraint(columnNames = "matricula", name = "uk_colaborador_matricula"))
public class Colaborador {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 40)
    private String matricula;
    @Column(nullable = false, length = 160)
    private String nome;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private Tipo tipo;
    @Column(nullable = false, precision = 17, scale = 2)
    private BigDecimal salarioBase;
    @Column(precision = 17, scale = 2)
    private BigDecimal vendas;
    @Column(precision = 5, scale = 2)
    private BigDecimal comissao;
    private Integer quantidade;
    @Column(precision = 17, scale = 2)
    private BigDecimal valorUnidade;

    protected Colaborador() {}

    public Colaborador(String matricula, String nome, Tipo tipo, BigDecimal salarioBase) {
        atualizar(matricula, nome, tipo, salarioBase);
    }

    public void atualizar(String matricula, String nome, Tipo tipo, BigDecimal salarioBase) {
        this.matricula = matricula;
        this.nome = nome;
        this.tipo = tipo;
        this.salarioBase = salarioBase;
        vendas = null;
        comissao = null;
        quantidade = null;
        valorUnidade = null;
    }

    public void definirComissao(BigDecimal vendas, BigDecimal comissao) {
        this.vendas = vendas;
        this.comissao = comissao;
    }

    public void definirProducao(Integer quantidade, BigDecimal valorUnidade) {
        this.quantidade = quantidade;
        this.valorUnidade = valorUnidade;
    }

    public Long getId() { return id; }
    public String getMatricula() { return matricula; }
    public String getNome() { return nome; }
    public Tipo getTipo() { return tipo; }
    @JsonFormat(shape = JsonFormat.Shape.STRING)
    public BigDecimal getSalarioBase() { return salarioBase; }
    @JsonFormat(shape = JsonFormat.Shape.STRING)
    public BigDecimal getVendas() { return vendas; }
    public BigDecimal getComissao() { return comissao; }
    public Integer getQuantidade() { return quantidade; }
    @JsonFormat(shape = JsonFormat.Shape.STRING)
    public BigDecimal getValorUnidade() { return valorUnidade; }

    @JsonFormat(shape = JsonFormat.Shape.STRING)
    public BigDecimal getAdicional() {
        return tipo.adicional(this).setScale(2, RoundingMode.HALF_UP);
    }

    @JsonFormat(shape = JsonFormat.Shape.STRING)
    public BigDecimal getSalarioFinal() {
        return salarioBase.add(getAdicional()).setScale(2, RoundingMode.HALF_UP);
    }
}
