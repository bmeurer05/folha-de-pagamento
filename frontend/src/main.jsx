import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Cadastro } from './components/Cadastro';
import { Detalhes, Folha } from './components/Folha';
import { Comando, ConfirmarExclusao, Menu } from './components/Desktop';
import { comparar, compararSalarios, moeda, normalizar, tipos } from './formatos';
import { api } from './services/api';
import './styles.css';

function Login({ entrar }) {
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function enviar(evento) {
    evento.preventDefault();
    const dados = new URLSearchParams(new FormData(evento.currentTarget));
    setOcupado(true);
    setErro('');
    try {
      await api('/login', { method: 'POST', body: dados });
      entrar(await api('/sessao'));
    } catch (falha) {
      setErro(falha.status === 401 ? 'Usuário ou senha inválidos.' : falha.message);
      setOcupado(false);
    }
  }

  return <main className="login">
    <form className="login-form" onSubmit={enviar}>
      <h1 className="titlebar">Folha de pagamento</h1>
      <fieldset disabled={ocupado}>
        <legend>Login</legend>
        <label>Usuário<input name="username" autoComplete="username" required /></label>
        <label>Senha<input name="password" type="password" autoComplete="current-password" required /></label>
        {erro && <p role="alert" className="error">{erro}</p>}
        <button>{ocupado ? 'Entrando…' : 'Entrar'}</button>
      </fieldset>
    </form>
  </main>;
}

function Painel({ sessao, sair }) {
  const [lista, setLista] = useState([]);
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState('');
  const [ordem, setOrdem] = useState('nome');
  const [editor, setEditor] = useState(null);
  const [detalhe, setDetalhe] = useState(null);
  const [selecionado, setSelecionado] = useState(null);
  const [exclusao, setExclusao] = useState(null);
  const [folha, setFolha] = useState(null);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);

  function tratar(falha) {
    if (falha.status === 401) sair();
    else setErro(falha.message);
  }

  async function carregar() {
    setErro('');
    setCarregando(true);
    try { setLista(await api('/colaboradores')); }
    catch (falha) { tratar(falha); }
    finally { setCarregando(false); }
  }

  useEffect(() => { carregar(); }, []);

  async function operar(operacao) {
    setOcupado(true);
    setErro('');
    setAviso('');
    try { await operacao(); }
    catch (falha) { tratar(falha); }
    finally { setOcupado(false); }
  }

  async function salvar(dados) {
    const id = editor.colaborador?.id;
    try {
      const registro = await api('/colaboradores' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', body: dados });
      setLista(antiga => id ? antiga.map(c => c.id === id ? registro : c) : [...antiga, registro]);
      setSelecionado(registro.id);
      setEditor(null);
      setErro('');
      setAviso(id ? 'Cadastro atualizado.' : 'Colaborador cadastrado.');
    } catch (falha) {
      if (falha.status === 401) sair();
      throw falha;
    }
  }

  function excluir(c) {
    setExclusao(null);
    operar(async () => {
      await api('/colaboradores/' + c.id, { method: 'DELETE' });
      setLista(antiga => antiga.filter(item => item.id !== c.id));
      setDetalhe(null);
      setSelecionado(null);
      setAviso('Colaborador excluído.');
    });
  }

  function emitir(modo, id) {
    operar(async () => {
      const dados = await api('/folha' + (id ? '?id=' + id : ''));
      setFolha({ modo, dados });
    });
  }

  const termo = normalizar(busca.trim());
  const visiveis = lista.filter(c => (!tipo || c.tipo === tipo) &&
    [c.nome, c.matricula].some(texto => normalizar(texto).includes(termo)))
    .sort((a, b) => ordem === 'salarioFinal' ? compararSalarios(a.salarioFinal, b.salarioFinal) : comparar(a[ordem], b[ordem]));

  const atual = visiveis.find(c => c.id === selecionado);
  const emConsulta = !folha && !editor;
  const indisponivel = ocupado || carregando || !emConsulta;
  const novo = { texto: 'Novo', icone: 'novo', desabilitado: indisponivel, executar: () => {
    setDetalhe(null);
    setEditor({});
    setAviso('');
  } };
  const editar = { texto: 'Editar', icone: 'editar', desabilitado: indisponivel || !atual, executar: () => {
    setEditor({ colaborador: atual });
    setDetalhe(null);
    setAviso('');
  } };
  const remover = { texto: 'Excluir', icone: 'excluir', desabilitado: indisponivel || !atual, executar: () => setExclusao(atual) };
  const consultar = { texto: 'Detalhes', icone: 'detalhes', desabilitado: indisponivel || !atual,
    executar: () => setDetalhe(detalhe === selecionado ? null : selecionado) };
  const individual = { texto: 'Folha individual', icone: 'documento', desabilitado: indisponivel || !atual,
    executar: () => emitir('individual', atual.id) };
  const consolidada = { texto: 'Folha consolidada', icone: 'documento', desabilitado: indisponivel,
    executar: () => emitir('consolidada') };
  const resumo = { texto: 'Resumo', icone: 'resumo', desabilitado: indisponivel, executar: () => emitir('resumo') };
  const sairComando = { texto: 'Sair', icone: 'sair', desabilitado: ocupado || !!editor, executar: () => operar(async () => {
    await api('/logout', { method: 'POST' });
    sair();
  }) };
  const voltar = { texto: 'Voltar', icone: 'voltar', executar: () => setFolha(null) };
  const imprimir = { texto: 'Imprimir', icone: 'imprimir', executar: () => window.print() };
  const ferramentas = folha ? [voltar, imprimir] : [novo, editar, remover, consultar, individual, consolidada, resumo];
  const quantidade = folha ? folha.dados.colaboradores.length : visiveis.length;
  const estado = carregando ? 'Carregando registros…' : ocupado ? 'Processando…' :
    erro ? 'Erro na operação' : aviso || (editor ? 'Cadastro em edição' : folha ? 'Visualização da folha' : 'Pronto');

  return <div className="desktop">
    <header className="no-print">
      <h1 className="titlebar">Folha de pagamento</h1>
      <nav className="menubar" aria-label="Menu principal">
        <Menu titulo="Arquivo" comandos={folha ? [voltar, imprimir, sairComando] : [sairComando]} />
        <Menu titulo="Colaboradores" comandos={[novo, editar, remover, consultar]} />
        <Menu titulo="Folha" comandos={[individual, consolidada, resumo]} />
      </nav>
      <div className="toolbar" role="group" aria-label="Operações principais">
        {ferramentas.map(comando => <Comando key={comando.texto} {...comando} />)}
      </div>
    </header>
    <main className="workspace">
      {erro && <div className="error no-print" role="alert">{erro} {lista.length === 0 && !folha &&
        <button className="secondary" disabled={carregando || ocupado} onClick={carregar}>Tentar novamente</button>}</div>}
      {folha ? <Folha {...folha} /> : editor ?
        <Cadastro inicial={editor.colaborador} salvar={salvar} cancelar={() => setEditor(null)} /> :
        <>
          <section className="panel"><h2 className="section-head" id="colaboradores-titulo">Colaboradores</h2>
          <fieldset className="filters"><legend>Pesquisa e ordenação</legend>
          <div className="filter-controls">
            <label>Pesquisar<input type="search" placeholder="Nome ou matrícula" value={busca} onChange={e => setBusca(e.target.value)} /></label>
            <label>Categoria<select value={tipo} onChange={e => setTipo(e.target.value)}>
              <option value="">Todas as categorias</option>
              {Object.entries(tipos).map(([id, nome]) => <option value={id} key={id}>{nome}</option>)}
            </select></label>
            <label>Ordenar por<select value={ordem} onChange={e => setOrdem(e.target.value)}>
              <option value="nome">Nome</option><option value="matricula">Matrícula</option><option value="salarioFinal">Salário final</option>
            </select></label>
          </div></fieldset>
          <div className="table-wrap"><table className="datagrid" aria-labelledby="colaboradores-titulo">
            <thead><tr><th className="row-selector" scope="col" aria-label="Seleção"></th><th scope="col">Matrícula</th><th scope="col">Colaborador</th><th scope="col">Categoria</th><th scope="col" className="money">Salário base</th><th scope="col" className="money">Salário final</th></tr></thead>
            <tbody>{visiveis.map(c => <tr key={c.id} className={selecionado === c.id ? 'selected' : undefined}
              onClick={() => setSelecionado(c.id)}>
              <td className="row-selector"><input type="radio" name="colaborador-selecionado" checked={selecionado === c.id}
                onChange={() => setSelecionado(c.id)} aria-label={'Selecionar ' + c.nome + ', matrícula ' + c.matricula} /></td>
              <td>{c.matricula}</td><th scope="row">{c.nome}</th><td>{tipos[c.tipo]}</td>
              <td className="money">{moeda(c.salarioBase)}</td><td className="money">{moeda(c.salarioFinal)}</td>
            </tr>)}</tbody>
          </table>
          {!visiveis.length && <p className="empty" role="status">{carregando ? 'Carregando colaboradores…' :
            erro && lista.length === 0 ? 'A lista de colaboradores está indisponível.' :
            lista.length ? 'Nenhum colaborador corresponde à busca.' : 'Nenhum colaborador cadastrado.'}</p>}</div></section>
          {atual && detalhe === atual.id && <section className="panel details-panel">
            <h2 className="section-head">Remuneração de {atual.nome}</h2>
            <Detalhes colaborador={atual} />
          </section>}
        </>}
    </main>
    <footer className="statusbar no-print" aria-label="Estado do sistema">
      <span>{quantidade} de {folha ? quantidade : lista.length} registros</span>
      <span>Usuário: {sessao.usuario}</span>
      <span role="status">{estado}</span>
    </footer>
    {exclusao && <ConfirmarExclusao colaborador={exclusao} cancelar={() => setExclusao(null)}
      confirmar={() => excluir(exclusao)} />}
  </div>;
}

function App() {
  const [sessao, setSessao] = useState(undefined);
  const [erro, setErro] = useState('');

  function carregarSessao() {
    setErro('');
    api('/sessao').then(setSessao).catch(falha => {
      if (falha.status === 401) setSessao(null);
      else setErro('Não foi possível conectar ao servidor.');
    });
  }

  useEffect(carregarSessao, []);

  if (erro) return <main className="workspace"><p role="alert">{erro}</p><button onClick={carregarSessao}>Tentar novamente</button></main>;
  if (sessao === undefined) return <main className="workspace" role="status">Verificando sessão…</main>;
  return sessao ? <Painel sessao={sessao} sair={() => setSessao(null)} /> : <Login entrar={setSessao} />;
}

createRoot(document.getElementById('root')).render(<App />);
