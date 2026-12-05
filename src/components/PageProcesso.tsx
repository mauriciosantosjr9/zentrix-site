import React from 'react';

/* Mesma marcação e classes do index.html original. */
export default function PageProcesso() {
  return (
    <>
<div className="page" id="pg-processo" data-titulo="Como funciona">
<section className="alt" id="processo">
  <div className="wrap">
    <div className="head"><span className="eyebrow">Método de trabalho</span><h2>Como trabalhamos</h2></div>
    <ol className="steps">
      <li><b>01</b><h3>Diagnóstico</h3><p>Entendemos seu negócio, público e objetivos.</p></li>
      <li><b>02</b><h3>Estratégia</h3><p>Definimos identidade, estrutura e escopo.</p></li>
      <li><b>03</b><h3>Criação</h3><p>Desenvolvemos e refinamos a experiência.</p></li>
      <li><b>04</b><h3>Entrega</h3><p>Validamos o projeto e combinamos sua publicação.</p></li>
    </ol>
  </div>
</section>

<section id="duvidas">
  <div className="wrap faq">
    <div className="head"><span className="eyebrow">Perguntas frequentes</span><h2>Antes de começarmos.</h2></div>
    <details><summary>Preciso contratar todas as soluções?</summary><p>Não. O escopo é personalizado e pode começar apenas com um site.</p></details>
    <details><summary>Quanto custa um projeto?</summary><p>Os pacotes começam em R$ 394,50 durante a Black Friday (até 2 de janeiro). Projetos fora dos pacotes recebem orçamento sob medida pelo WhatsApp.</p></details>
    <details><summary>O site funciona no celular?</summary><p>Sim. Todo site é feito e testado para celular, tablet e computador.</p></details>
    <details><summary>Como funciona o NFC?</summary><p>Uma tag configurada abre um endereço digital quando aproximada de um aparelho compatível.</p></details>
  </div>
</section>
<a className="pg-next" href="#pg-contato"><small>Próximo</small><span>Contato</span><b aria-hidden="true">→</b></a>
</div>
    </>
  );
}
