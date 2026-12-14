/* Quem entra pelo endereço principal vê primeiro a história 3D, uma vez por visita.
   Links para uma tela (#pg-...) vão direto ao site. */
(function () {
  try {
    if (location.pathname !== "/" || location.hash || location.search) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("zx-historia") || !document.createElement("canvas").getContext("webgl2")) return;
    location.replace("/historia/");
  } catch (e) { /* sem armazenamento: segue direto para o site */ }
})();
