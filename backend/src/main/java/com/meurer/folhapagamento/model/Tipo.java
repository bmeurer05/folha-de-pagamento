package com.meurer.folhapagamento.model;

import java.math.BigDecimal;

public enum Tipo {
    PADRAO {
        public BigDecimal adicional(Colaborador c) { return BigDecimal.ZERO; }
    },
    COMISSIONADO {
        public BigDecimal adicional(Colaborador c) {
            return c.getVendas().multiply(c.getComissao()).movePointLeft(2);
        }
    },
    PRODUCAO {
        public BigDecimal adicional(Colaborador c) {
            return c.getValorUnidade().multiply(BigDecimal.valueOf(c.getQuantidade()));
        }
    };

    public abstract BigDecimal adicional(Colaborador colaborador);
}
