import { useEffect, useRef } from 'react';
import pagina from '../../public/fita/index.html?raw';
import initInicio from '../legacy/inicio';
import '../styles/inicio.css';

/* A tela Início usa o mesmo conteúdo da página /fita (uma fonte só), sem o topo, as abas e a tela de carregamento. */
const conteudo = pagina
  .slice(pagina.indexOf('<main>') + 6, pagina.indexOf('</main>'))
  .replaceAll('../assets/', 'assets/')
  .replaceAll('href="/#', 'href="#');

export default function PageInicio() {
  const raiz = useRef<HTMLDivElement>(null);
  const iniciado = useRef(false);
  useEffect(() => {
    if (iniciado.current) return;
    iniciado.current = true;
    initInicio(raiz.current!);
  }, []);
  return (
    <div className="page" id="pg-inicio" data-titulo="Início">
      <div className="fita" ref={raiz} dangerouslySetInnerHTML={{ __html: conteudo }} />
      <a className="pg-next" href="#pg-ofertas"><small>Próximo</small><span>Black Friday</span><b aria-hidden="true">→</b></a>
    </div>
  );
}
