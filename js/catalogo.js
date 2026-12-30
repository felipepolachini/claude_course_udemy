// Busca, filtros, ordenação e paginação sobre os cartões já presentes no HTML.
const POR_PAGINA = 15;

const lista = document.querySelector(".lista-cursos");
const campoBusca = document.querySelector("#busca");
const formFiltros = document.querySelector("#filtros");
const abrirFiltros = document.querySelector(".abrir-filtros");
const verResultados = document.querySelector(".ver-resultados");
const ordem = document.querySelector("#ordem");
const contagem = document.querySelector("#contagem");
const limpar = document.querySelector(".limpar");
const paginacao = document.querySelector(".paginacao");
const vazio = document.querySelector(".vazio");

const semAcento = (s) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const cartoes = [...lista.children].map((el) => ({
    el,
    texto: semAcento(el.dataset.busca),
}));

let pagina = 1;
let visiveis = [];

function botaoPagina(destino, conteudo, descricao, desativado = false) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.innerHTML = conteudo;
    botao.setAttribute("aria-label", descricao);
    botao.disabled = desativado;
    botao.addEventListener("click", () => {
        mostrarPagina(destino);
        contagem.focus({ preventScroll: true });
        document.querySelector("#cursos").scrollIntoView();
    });
    return botao;
}

function mostrarPagina(numero) {
    const total = Math.max(1, Math.ceil(visiveis.length / POR_PAGINA));
    pagina = Math.min(Math.max(1, numero), total);
    const exibidos = new Set(visiveis.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA));
    for (const c of cartoes) c.el.hidden = !exibidos.has(c);

    const numeros = Array.from({ length: total }, (_, i) => {
        const botao = botaoPagina(i + 1, i + 1, `Página ${i + 1}`);
        if (i + 1 === pagina) botao.setAttribute("aria-current", "page");
        return botao;
    });
    paginacao.replaceChildren(
        botaoPagina(pagina - 1, '← <span class="rotulo">Anterior</span>', "Página anterior", pagina === 1),
        ...numeros,
        botaoPagina(pagina + 1, '<span class="rotulo">Próxima</span> →', "Próxima página", pagina === total),
    );
    paginacao.hidden = total === 1;

    // Guarda a página para quem abre um curso e volta.
    history.replaceState({ pagina }, "");
}

// Mudar busca, filtro ou ordem volta para a primeira página.
function atualizar(numero = 1) {
    const palavras = semAcento(campoBusca.value).split(/\s+/).filter(Boolean);
    const marcados = {};
    for (const [campo, valor] of new FormData(formFiltros)) (marcados[campo] ||= []).push(valor);

    // Dentro de um grupo vale qualquer opção marcada; entre grupos, todas.
    visiveis = cartoes.filter(({ el, texto }) =>
        palavras.every((p) => texto.includes(p)) &&
        Object.entries(marcados).every(([campo, valores]) => valores.includes(el.dataset[campo])));

    const campo = ordem.value;
    visiveis.sort((a, b) => campo === "atualizado"
        ? b.el.dataset.atualizado.localeCompare(a.el.dataset.atualizado)
        : b.el.dataset[campo] - a.el.dataset[campo]);
    lista.append(...visiveis.map((c) => c.el));

    const quantos = Object.values(marcados).flat().length;
    contagem.textContent = visiveis.length === 1 ? "1 curso" : `${visiveis.length} cursos`;
    verResultados.textContent = `Ver ${contagem.textContent}`;
    abrirFiltros.textContent = quantos ? `Filtrar cursos (${quantos})` : "Filtrar cursos";
    limpar.hidden = !quantos && !palavras.length;
    vazio.hidden = visiveis.length > 0;
    mostrarPagina(numero);
}

campoBusca.addEventListener("input", () => atualizar());
campoBusca.form.addEventListener("submit", (e) => {
    e.preventDefault();
    document.querySelector("#cursos").scrollIntoView();
});
formFiltros.addEventListener("change", () => atualizar());
formFiltros.addEventListener("submit", (e) => {
    e.preventDefault();
    alternarFiltros(false);
    abrirFiltros.focus({ preventScroll: true });
    document.querySelector("#cursos").scrollIntoView();
});
ordem.addEventListener("change", () => atualizar());

limpar.addEventListener("click", () => {
    formFiltros.reset();
    campoBusca.value = "";
    atualizar();
    ordem.focus({ preventScroll: true }); // o botão some, então o foco precisa de outro lugar
});

function alternarFiltros(aberto) {
    formFiltros.classList.toggle("aberto", aberto);
    abrirFiltros.setAttribute("aria-expanded", aberto);
}
abrirFiltros.addEventListener("click", () => alternarFiltros(!formFiltros.classList.contains("aberto")));

// O navegador pode restaurar campos preenchidos ao voltar para a página.
const paginaSalva = history.state?.pagina || 1;
window.addEventListener("pageshow", (e) => {
    if (!e.persisted) atualizar(paginaSalva);
});
atualizar(paginaSalva);
