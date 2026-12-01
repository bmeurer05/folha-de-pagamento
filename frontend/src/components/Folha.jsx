import { moeda, tipos } from '../formatos';

export function Detalhes({ colaborador: c }) {
  return <dl className="details">
    <div><dt>Salário base</dt><dd>{moeda(c.salarioBase)}</dd></div>
    {c.tipo === 'COMISSIONADO' && <>
      <div><dt>Vendas</dt><dd>{moeda(c.vendas)}</dd></div>
      <div><dt>Comissão</dt><dd>{c.comissao.toLocaleString('pt-BR')}%</dd></div>
    </>}
    {c.tipo === 'PRODUCAO' && <>
      <div><dt>Quantidade</dt><dd>{c.quantidade.toLocaleString('pt-BR')}</dd></div>
      <div><dt>Valor por unidade</dt><dd>{moeda(c.valorUnidade)}</dd></div>
    </>}
    <div><dt>Adicional</dt><dd>{moeda(c.adicional)}</dd></div>
    <div><dt>Salário final</dt><dd>{moeda(c.salarioFinal)}</dd></div>
  </dl>;
}

export function Folha({ dados, modo, voltar }) {
  const titulo = { individual: 'Folha individual', consolidada: 'Folha consolidada', resumo: 'Resumo da folha' }[modo];
  return <section className="panel report">
    <div className="report-head"><div><h2 id="folha-titulo">{titulo}</h2>
      <p>{dados.colaboradores.length} {dados.colaboradores.length === 1 ? 'colaborador' : 'colaboradores'}</p></div>
      <div className="actions no-print"><button className="secondary" onClick={voltar}>Voltar</button>
        <button onClick={() => window.print()}>Imprimir</button></div>
    </div>
    {modo !== 'resumo' && <div className="table-wrap"><table aria-labelledby="folha-titulo">
      <thead><tr><th scope="col">Matrícula</th><th scope="col">Nome</th><th scope="col">Categoria</th><th scope="col" className="money">Salário final</th></tr></thead>
      <tbody>{dados.colaboradores.map(c => <tr key={c.id}><td>{c.matricula}</td><td>{c.nome}</td>
        <td>{tipos[c.tipo]}</td><td className="money">{moeda(c.salarioFinal)}</td></tr>)}</tbody>
    </table></div>}
    {modo === 'individual' && <Detalhes colaborador={dados.colaboradores[0]} />}
    <div className="total"><span>Total da folha</span><strong>{moeda(dados.total)}</strong></div>
  </section>;
}
