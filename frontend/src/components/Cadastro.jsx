import { useState } from 'react';
import { tipos } from '../formatos';

function Numero({ campo, rotulo, valores, alterar, max, inteiro = false, opcional = false }) {
  return <label>{rotulo}
    <input type="number" name={campo} min="0" max={max} step={inteiro ? '1' : '0.01'}
      required={!opcional} placeholder={opcional ? '5' : undefined}
      value={valores[campo] ?? ''} onChange={alterar} />
  </label>;
}

export function Cadastro({ inicial, salvar, cancelar }) {
  const [valores, setValores] = useState(inicial ?? { matricula: '', nome: '', tipo: 'PADRAO' });
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  function alterar({ target }) {
    setValores(atuais => ({ ...atuais, [target.name]: target.value }));
  }

  async function enviar(evento) {
    evento.preventDefault();
    setErro('');
    setOcupado(true);
    const { matricula, nome, tipo, salarioBase, vendas, comissao, quantidade, valorUnidade } = valores;
    const dados = { matricula, nome, tipo, salarioBase };
    if (tipo === 'COMISSIONADO') Object.assign(dados, { vendas, comissao: comissao === '' ? null : comissao });
    if (tipo === 'PRODUCAO') Object.assign(dados, { quantidade: Number(quantidade), valorUnidade });
    try {
      await salvar(dados);
    } catch (falha) {
      setErro(falha.message);
      setOcupado(false);
    }
  }

  const numero = { valores, alterar };
  return <section className="panel editor" aria-labelledby="cadastro-titulo">
    <h2 id="cadastro-titulo">{inicial ? 'Editar colaborador' : 'Novo colaborador'}</h2>
    <form onSubmit={enviar}>
      <fieldset disabled={ocupado}>
        <div className="form-grid">
          <label>Matrícula<input name="matricula" required inputMode="numeric"
            pattern="[0-9]{6}" title="Use exatamente seis dígitos de 0 a 9."
            value={valores.matricula} onChange={alterar} /></label>
          <label>Nome completo<input name="nome" required maxLength="160"
            pattern={String.raw`\p{L}[\p{L}\p{M}]*(?: +\p{L}[\p{L}\p{M}]*)*`}
            title="Use apenas letras e espaços entre palavras."
            value={valores.nome} onChange={alterar} /></label>
          <label>Categoria<select name="tipo" value={valores.tipo} onChange={alterar}>
            {Object.entries(tipos).map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
          </select></label>
          <Numero {...numero} campo="salarioBase" rotulo="Salário base (R$)" />
          {valores.tipo === 'COMISSIONADO' && <>
            <Numero {...numero} campo="vendas" rotulo="Valor das vendas (R$)" />
            <Numero {...numero} campo="comissao" rotulo="Comissão (%) · padrão de 5%" max="100" opcional />
          </>}
          {valores.tipo === 'PRODUCAO' && <>
            <Numero {...numero} campo="quantidade" rotulo="Quantidade produzida" inteiro max="2147483647" />
            <Numero {...numero} campo="valorUnidade" rotulo="Valor por unidade (R$)" />
          </>}
        </div>
        {erro && <p role="alert" className="error">{erro}</p>}
        <div className="actions"><button type="button" className="secondary" onClick={cancelar}>Cancelar</button>
          <button>{ocupado ? 'Salvando…' : 'Salvar colaborador'}</button></div>
      </fieldset>
    </form>
  </section>;
}
