import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Cadastro } from './components/Cadastro';
import { Detalhes, Folha } from './components/Folha';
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
      setEditor(null);
      setErro('');
      setAviso(id ? 'Cadastro atualizado.' : 'Colaborador cadastrado.');
    } catch (falha) {
      if (falha.status === 401) sair();
      throw falha;
    }
  }

  function excluir(c) {
    if (!window.confirm('Excluir o cadastro de ' + c.nome + '?')) return;
    operar(async () => {
      await api('/colaboradores/' + c.id, { method: 'DELETE' });
      setLista(antiga => antiga.filter(item => item.id !== c.id));
      setDetalhe(null);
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

  return <>
    <header className="topbar no-print"><div className="account"><span>{sessao.usuario}</span>
      <button className="secondary" disabled={ocupado} onClick={() => operar(async () => {
        await api('/logout', { method: 'POST' });
        sair();
      })}>Sair</button></div></header>
    <main className="workspace">
      <div className="page-head no-print"><h1>Folha de pagamento</h1>
        {!folha && !editor && <button disabled={carregando || ocupado} onClick={() => {
          setDetalhe(null);
          setEditor({});
          setAviso('');
        }}>+ Novo colaborador</button>}</div>
      {erro && <div className="error no-print" role="alert">{erro} {lista.length === 0 && !folha &&
        <button className="secondary" disabled={carregando || ocupado} onClick={carregar}>Tentar novamente</button>}</div>}
      {aviso && <p className="notice no-print" role="status">{aviso}</p>}
      {folha ? <Folha {...folha} voltar={() => setFolha(null)} /> : editor ?
        <Cadastro inicial={editor.colaborador} salvar={salvar} cancelar={() => setEditor(null)} /> :
        <>
          <section className="panel"><div className="section-head"><h2>Colaboradores</h2>
            <div className="actions">
              <button className="secondary" disabled={ocupado || carregando} onClick={() => emitir('resumo')}>Ver resumo</button>
              <button className="secondary" disabled={ocupado || carregando} onClick={() => emitir('consolidada')}>Emitir folha consolidada</button>
            </div>
          </div>
          <div className="filters">
            <label>Pesquisar<input type="search" placeholder="Nome ou matrícula" value={busca} onChange={e => setBusca(e.target.value)} /></label>
            <label>Categoria<select value={tipo} onChange={e => setTipo(e.target.value)}>
              <option value="">Todas as categorias</option>
              {Object.entries(tipos).map(([id, nome]) => <option value={id} key={id}>{nome}</option>)}
            </select></label>
            <label>Ordenar por<select value={ordem} onChange={e => setOrdem(e.target.value)}>
              <option value="nome">Nome</option><option value="matricula">Matrícula</option><option value="salarioFinal">Salário final</option>
            </select></label>
          </div>
          {visiveis.length ? <div className="table-wrap"><table>
            <thead><tr><th>Colaborador</th><th>Matrícula</th><th>Categoria</th><th>Salário base</th><th>Salário final</th><th>Ações</th></tr></thead>
            <tbody>{visiveis.map(c => <tr key={c.id}>
              <th scope="row">{c.nome}</th><td>{c.matricula}</td><td><span className="tag">{tipos[c.tipo]}</span></td>
              <td>{moeda(c.salarioBase)}</td><td className="pay">{moeda(c.salarioFinal)}</td>
              <td><div className="row-actions">
                <button className="text-button" onClick={() => setDetalhe(detalhe === c.id ? null : c.id)}
                  aria-expanded={detalhe === c.id} aria-label={'Detalhes de ' + c.nome}>Detalhes</button>
                <button className="text-button" disabled={ocupado} aria-label={'Editar ' + c.nome} onClick={() => {
                  setEditor({ colaborador: c }); setDetalhe(null); setAviso('');
                }}>Editar</button>
                <button className="text-button danger" disabled={ocupado} aria-label={'Excluir ' + c.nome} onClick={() => excluir(c)}>Excluir</button>
              </div></td>
            </tr>)}</tbody>
          </table></div> : <p className="empty" role="status">{carregando ? 'Carregando colaboradores…' :
            erro && lista.length === 0 ? 'A lista de colaboradores está indisponível.' :
            lista.length ? 'Nenhum colaborador corresponde à busca.' : 'Nenhum colaborador cadastrado.'}</p>}</section>
          {visiveis.filter(c => c.id === detalhe).map(c => <section className="panel details-panel" key={c.id}>
            <div className="section-head"><h2>Remuneração de {c.nome}</h2>
              <button disabled={ocupado} onClick={() => emitir('individual', c.id)}>Emitir folha individual</button></div>
            <Detalhes colaborador={c} />
          </section>)}
        </>}
    </main>
  </>;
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
