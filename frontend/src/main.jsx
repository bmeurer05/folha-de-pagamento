import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Cadastro } from './components/Cadastro';
import { Detalhes, Folha } from './components/Folha';
import { ConfirmarExclusao } from './components/ConfirmarExclusao';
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
      <h1>Folha de pagamento</h1>
      <p>Login</p>
      <fieldset disabled={ocupado}>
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
      setDetalhe(anterior => anterior === c.id ? null : anterior);
      setSelecionado(anterior => anterior === c.id ? null : anterior);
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

  function editar(c) {
    setSelecionado(c.id);
    setEditor({ colaborador: c });
    setDetalhe(null);
    setAviso('');
  }

  function consultar(c) {
    setSelecionado(c.id);
    setDetalhe(detalhe === c.id ? null : c.id);
  }

  const atual = visiveis.find(c => c.id === selecionado);
  const quantidade = folha?.dados.colaboradores.length ?? visiveis.length;
  const total = folha ? quantidade : lista.length;
  const estado = carregando ? 'Carregando registros…' : ocupado ? 'Processando…' :
    erro ? 'Erro na operação' : aviso || (editor ? 'Cadastro em edição' : folha ? 'Visualização da folha' : 'Pronto');

  return <div className="app-shell">
    <header className="topbar no-print"><div className="account"><span>{sessao.usuario}</span>
      <button className="secondary" disabled={ocupado || !!editor} onClick={() => operar(async () => {
        await api('/logout', { method: 'POST' });
        sair();
      })}>Sair</button></div></header>
    <main className="workspace">
      <div className="page-head no-print"><h1>Folha de pagamento</h1>
        {!folha && !editor && <button disabled={carregando || ocupado} onClick={() => {
          setDetalhe(null);
          setEditor({});
          setAviso('');
        }}>Novo colaborador</button>}</div>
      {erro && <div className="error no-print" role="alert">{erro} {lista.length === 0 && !folha &&
        <button className="secondary" disabled={carregando || ocupado} onClick={carregar}>Tentar novamente</button>}</div>}
      {folha ? <Folha {...folha} voltar={() => setFolha(null)} /> : editor ?
        <Cadastro inicial={editor.colaborador} salvar={salvar} cancelar={() => setEditor(null)} /> :
        <>
          <section className="panel" aria-labelledby="colaboradores-titulo"><div className="section-head"><h2 id="colaboradores-titulo">Colaboradores</h2>
            <div className="actions">
              <button className="secondary" disabled={ocupado || carregando} onClick={() => emitir('resumo')}>Ver resumo</button>
              <button className="secondary" disabled={ocupado || carregando} onClick={() => emitir('consolidada')}>Emitir folha consolidada</button>
            </div>
          </div>
          <fieldset className="filters" aria-label="Pesquisa e ordenação">
            <label>Pesquisar<input type="search" placeholder="Nome ou matrícula" value={busca} onChange={e => setBusca(e.target.value)} /></label>
            <label>Categoria<select value={tipo} onChange={e => setTipo(e.target.value)}>
              <option value="">Todas as categorias</option>
              {Object.entries(tipos).map(([id, nome]) => <option value={id} key={id}>{nome}</option>)}
            </select></label>
            <label>Ordenar por<select value={ordem} onChange={e => setOrdem(e.target.value)}>
              <option value="nome">Nome</option><option value="matricula">Matrícula</option><option value="salarioFinal">Salário final</option>
            </select></label>
          </fieldset>
          <div className="toolbar" role="group" aria-label="Operações no registro selecionado">
            <button className="secondary" disabled={!atual || ocupado} onClick={() => consultar(atual)}
              aria-expanded={!!atual && detalhe === atual.id}>Detalhes</button>
            <button className="secondary" disabled={!atual || ocupado} onClick={() => editar(atual)}>Editar</button>
            <button className="secondary danger" disabled={!atual || ocupado} onClick={() => setExclusao(atual)}>Excluir</button>
            <button className="secondary" disabled={!atual || ocupado} onClick={() => emitir('individual', atual.id)}>Folha individual</button>
          </div>
          <div className="table-wrap"><table className="datagrid" aria-labelledby="colaboradores-titulo">
            <thead><tr><th scope="col" aria-label="Seleção" className="row-selector"></th><th scope="col">Colaborador</th><th scope="col">Matrícula</th><th scope="col">Categoria</th><th scope="col">Salário base</th><th scope="col">Salário final</th><th scope="col">Ações</th></tr></thead>
            <tbody>{visiveis.map(c => <tr key={c.id} className={selecionado === c.id ? 'selected' : undefined}
              onClick={() => setSelecionado(c.id)}>
              <td className="row-selector"><input type="radio" name="colaborador-selecionado"
                checked={selecionado === c.id} onChange={() => setSelecionado(c.id)}
                aria-label={'Selecionar ' + c.nome + ', matrícula ' + c.matricula} /></td>
              <th scope="row">{c.nome}</th><td>{c.matricula}</td><td><span className="tag">{tipos[c.tipo]}</span></td>
              <td>{moeda(c.salarioBase)}</td><td className="pay">{moeda(c.salarioFinal)}</td>
              <td><div className="row-actions">
                <button className="text-button" onClick={() => consultar(c)}
                  aria-expanded={detalhe === c.id} aria-label={'Detalhes de ' + c.nome}>Detalhes</button>
                <button className="text-button" disabled={ocupado} aria-label={'Editar ' + c.nome} onClick={() => editar(c)}>Editar</button>
                <button className="text-button danger" disabled={ocupado} aria-label={'Excluir ' + c.nome} onClick={() => setExclusao(c)}>Excluir</button>
              </div></td>
            </tr>)}</tbody>
          </table>
          {!visiveis.length && <p className="empty" role="status">{carregando ? 'Carregando colaboradores…' :
            erro && lista.length === 0 ? 'A lista de colaboradores está indisponível.' :
            lista.length ? 'Nenhum colaborador corresponde à busca.' : 'Nenhum colaborador cadastrado.'}</p>}</div></section>
          {atual && detalhe === atual.id && <section className="panel details-panel">
            <div className="section-head"><h2>Remuneração de {atual.nome}</h2>
              <button disabled={ocupado} onClick={() => emitir('individual', atual.id)}>Emitir folha individual</button></div>
            <Detalhes colaborador={atual} />
          </section>}
        </>}
    </main>
    <footer className="statusbar no-print" aria-label="Estado do sistema">
      <span>{quantidade} de {total} registros</span>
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
