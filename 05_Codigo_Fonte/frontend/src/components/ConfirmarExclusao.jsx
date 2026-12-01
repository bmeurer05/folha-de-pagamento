import { useEffect, useRef } from 'react';

export function ConfirmarExclusao({ colaborador, cancelar, confirmar }) {
  const janela = useRef(null);
  const botaoCancelar = useRef(null);

  useEffect(() => {
    const dialog = janela.current;
    const gatilho = document.activeElement;
    dialog.showModal();
    botaoCancelar.current.focus();
    return () => {
      dialog.close();
      if (gatilho instanceof HTMLElement && gatilho.isConnected) gatilho.focus();
    };
  }, []);

  return <dialog className="dialog" ref={janela} aria-labelledby="exclusao-titulo"
    aria-describedby="exclusao-texto" onCancel={evento => {
      evento.preventDefault();
      cancelar();
    }}>
    <h2 id="exclusao-titulo">Confirmar exclusão</h2>
    <p id="exclusao-texto">Excluir o cadastro de <strong>{colaborador.nome}</strong>?</p>
    <div className="actions">
      <button ref={botaoCancelar} className="secondary" onClick={cancelar}>Cancelar</button>
      <button className="delete-button" onClick={confirmar}>Excluir</button>
    </div>
  </dialog>;
}
