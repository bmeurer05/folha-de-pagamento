package com.meurer.folhapagamento.service;

import com.meurer.folhapagamento.model.Colaborador;
import com.meurer.folhapagamento.model.Tipo;
import com.meurer.folhapagamento.repository.ColaboradorRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class ColaboradorService {
    private static final BigDecimal COMISSAO_PADRAO = new BigDecimal("5.00");
    private final ColaboradorRepository repositorio;

    public ColaboradorService(ColaboradorRepository repositorio) {
        this.repositorio = repositorio;
    }

    public List<Colaborador> listar() {
        return repositorio.findAll(Sort.by("nome", "matricula"));
    }

    public Colaborador buscar(long id) {
        return repositorio.findById(id).orElseThrow(() ->
            new ResponseStatusException(HttpStatus.NOT_FOUND, "Colaborador não encontrado."));
    }

    @Transactional
    public Colaborador salvar(Long id, DadosColaborador dados) {
        String matricula = dados.matricula().strip();
        String nome = dados.nome().strip();
        Colaborador colaborador;
        if (id == null) {
            colaborador = new Colaborador(matricula, nome, dados.tipo(), dados.salarioBase());
        } else {
            colaborador = buscar(id);
            colaborador.atualizar(matricula, nome, dados.tipo(), dados.salarioBase());
        }
        Tipo tipo = Objects.requireNonNull(dados.tipo());
        if (tipo == Tipo.COMISSIONADO) {
            colaborador.definirComissao(
                obrigatorio(dados.vendas(), "Informe o valor das vendas."),
                dados.comissao() == null ? COMISSAO_PADRAO : dados.comissao());
        } else if (tipo == Tipo.PRODUCAO) {
            colaborador.definirProducao(
                obrigatorio(dados.quantidade(), "Informe a quantidade produzida."),
                obrigatorio(dados.valorUnidade(), "Informe o valor por unidade."));
        }
        return repositorio.saveAndFlush(colaborador);
    }

    @Transactional
    public void excluir(long id) {
        repositorio.delete(buscar(id));
    }

    public Folha gerarFolha(Long id) {
        return new Folha(id == null ? listar() : List.of(buscar(id)));
    }

    private static <T> T obrigatorio(T valor, String mensagem) {
        if (valor == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
        }
        return valor;
    }
}
