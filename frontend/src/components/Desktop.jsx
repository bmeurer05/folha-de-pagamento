import { useEffect, useRef, useState } from 'react';

export function Comando({ texto, icone, desabilitado, executar }) {
  return <button type="button" className="command" disabled={desabilitado} onClick={executar}>
    <span className={'icon icon-' + icone} aria-hidden="true" />
    {texto}
  </button>;
}

export function Menu({ titulo, comandos }) {
  const [aberto, setAberto] = useState(false);
  const gatilho = useRef(null);

  function fechar() {
    setAberto(false);
    gatilho.current.focus();
  }

  return <div className="menu" onBlur={evento => {
    if (!evento.currentTarget.contains(evento.relatedTarget)) setAberto(false);
  }} onKeyDown={evento => {
    if (aberto && evento.key === 'Escape') {
      evento.preventDefault();
      fechar();
    }
  }}>
    <button type="button" ref={gatilho} aria-expanded={aberto} onClick={() => setAberto(!aberto)}>{titulo}</button>
    {aberto && <ul className="menu-list">{comandos.map(comando => <li key={comando.texto}>
      <Comando {...comando} executar={() => {
        fechar();
        comando.executar();
      }} />
    </li>)}</ul>}
  </div>;
}

export function ConfirmarExclusao({ colaborador, cancelar, confirmar }) {
  const janela = useRef(null);

  useEffect(() => { janela.current.showModal(); }, []);

  return <dialog className="dialog" ref={janela} aria-labelledby="exclusao-titulo"
    aria-describedby="exclusao-texto" onCancel={evento => {
      evento.preventDefault();
      cancelar();
    }}>
    <h2 className="titlebar" id="exclusao-titulo">Confirmar exclusão</h2>
    <div className="dialog-body">
      <p id="exclusao-texto">Excluir o cadastro de <strong>{colaborador.nome}</strong>?</p>
      <div className="actions">
        <button autoFocus onClick={cancelar}>Cancelar</button>
        <button onClick={confirmar}>Excluir</button>
      </div>
    </div>
  </dialog>;
}
