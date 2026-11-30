package com.meurer.folhapagamento.controller;

import com.meurer.folhapagamento.model.Colaborador;
import com.meurer.folhapagamento.service.*;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class PagamentoController {
    private final ColaboradorService servico;

    public PagamentoController(ColaboradorService servico) {
        this.servico = servico;
    }

    @GetMapping("/colaboradores")
    public List<Colaborador> listar() { return servico.listar(); }

    @PostMapping("/colaboradores")
    @ResponseStatus(HttpStatus.CREATED)
    public Colaborador cadastrar(@Valid @RequestBody DadosColaborador dados) {
        return servico.salvar(null, dados);
    }

    @PutMapping("/colaboradores/{id}")
    public Colaborador alterar(@PathVariable long id, @Valid @RequestBody DadosColaborador dados) {
        return servico.salvar(id, dados);
    }

    @DeleteMapping("/colaboradores/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable long id) { servico.excluir(id); }

    @GetMapping("/folha")
    public Folha emitir(@RequestParam(required = false) Long id) {
        return servico.gerarFolha(id);
    }
}
