// Grava em index.html os dados de cursos_udemy.json e perfil_udemy.json.
// Uso: node gerar.js
// Só altera os trechos entre <!-- gerado:nome --> e <!-- /gerado:nome -->.
const fs = require("fs");
const path = require("path");

const arquivo = (nome) => path.join(__dirname, nome);
const dados = JSON.parse(fs.readFileSync(arquivo("cursos_udemy.json"), "utf8"));
const perfil = JSON.parse(fs.readFileSync(arquivo("perfil_udemy.json"), "utf8"));
const cursos = [...dados.cursos].sort((a, b) => b.alunos - a.alunos);

// Tema de cada curso, pelo id da Udemy. Todo curso precisa estar em uma das listas.
const TEMAS = {
    "Agentes e IA generativa": [
        6783577, 6450637, 6586827, 6380351, 6465285, 6700905, 6557675, 6635533,
        6541035, 6434525, 6117511, 6528253, 7359895, 6897871, 7350813, 6575485,
    ],
    "Programar com IA": [
        6930061, 6814103, 6531167, 7316685, 7165529, 7305781, 7349275, 7340503,
        7501039, 7434673,
    ],
    "Automação": [6516883, 6677569, 6486511, 6718925, 6897875, 7029815, 6767235],
    "Python, web e dados": [6066227, 6369537, 4641184, 5389410, 5245160, 6483045],
    "IA local": [7227655, 7255323, 7309981, 7340511, 7340509],
    "Segurança e monitoramento": [4805220, 7035657, 7294657, 7340507, 7434667],
    "Negócios e governança": [6972113, 6972121, 7080359, 6949949, 7036993, 7286857, 6964205],
};

const CODIGO_IDIOMA = {
    "Português": "pt-BR", "Espanhol": "es", "Alemão": "de", "Inglês": "en", "Francês": "fr",
};

const temaPorId = new Map(
    Object.entries(TEMAS).flatMap(([tema, ids]) => ids.map((id) => [id, tema])),
);
// Confere tudo antes de gravar e lista todos os problemas de uma vez.
const OBRIGATORIOS = [
    "ordem", "id", "titulo", "descricao", "url", "imagem_url", "imagem_local",
    "avaliacoes", "alunos", "duracao_minutos", "nivel", "idioma", "atualizado_em",
];
const problemas = [];
const ids = new Set();
const ordens = new Set();
for (const c of cursos) {
    const curso = `${c.id} "${c.titulo}"`;
    const faltam = OBRIGATORIOS.filter((campo) => c[campo] == null || c[campo] === "");
    if (c.avaliacoes > 0 && c.nota == null) faltam.push("nota");
    if (faltam.length) {
        problemas.push(`Campo obrigatório ausente em ${curso}: ${faltam.join(", ")}`);
        continue;
    }
    if (ids.has(c.id)) problemas.push(`Id repetido: ${curso}`);
    if (ordens.has(c.ordem)) problemas.push(`ordem repetida (${c.ordem}): ${curso}`);
    ids.add(c.id);
    ordens.add(c.ordem);

    const slug = /^https:\/\/www\.udemy\.com\/course\/([a-z0-9_-]+)\/$/.exec(c.url)?.[1];
    const capa = `capas/${String(c.ordem).padStart(2, "0")}-${slug}.jpg`;
    if (!slug) problemas.push(`url fora do padrão em ${curso}: ${c.url}`);
    else if (c.imagem_local !== capa) problemas.push(`imagem_local de ${curso} deveria ser ${capa}`);
    else if (!fs.existsSync(arquivo(capa))) problemas.push(`Capa não encontrada: ${capa}. Rode "bash baixar_capas.sh".`);

    if (!temaPorId.has(c.id)) problemas.push(`Curso sem tema em TEMAS (gerar.js): ${curso}`);
    if (!CODIGO_IDIOMA[c.idioma]) problemas.push(`Idioma sem código em CODIGO_IDIOMA (gerar.js): ${c.idioma}`);
}
const todosIds = new Set(cursos.map((c) => c.id));
for (const [id, tema] of temaPorId) {
    if (!todosIds.has(id)) problemas.push(`Id em TEMAS (gerar.js) sem curso no JSON: ${id}, em "${tema}"`);
}
if (dados.total_cursos !== cursos.length) {
    problemas.push(`total_cursos é ${dados.total_cursos}, mas há ${cursos.length} cursos no JSON`);
}
if (problemas.length) {
    console.error(`index.html não foi alterado. Problemas encontrados:\n- ${problemas.join("\n- ")}`);
    process.exit(1);
}

const esc = (s) => String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const numero = (n) => n.toLocaleString("pt-BR");
const soma = (campo) => cursos.reduce((total, c) => total + c[campo], 0);

// Aproxima da média geral a nota de quem tem poucas avaliações, para que
// um curso com uma única nota 5 não apareça como o mais bem avaliado.
const mediaGeral = cursos.reduce((t, c) => t + c.nota * c.avaliacoes, 0) / soma("avaliacoes");
const PESO = 20;
const notaPonderada = (c) => (c.nota * c.avaliacoes + mediaGeral * PESO) / (c.avaliacoes + PESO);

function cartao(c) {
    const tema = temaPorId.get(c.id);
    const nota = c.avaliacoes && c.nota.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const horas = Math.max(1, Math.round(c.duracao_minutos / 60));
    const idioma = CODIGO_IDIOMA[c.idioma];
    const lang = idioma === "pt-BR" ? "" : ` lang="${idioma}"`;
    const busca = [c.titulo, c.descricao, tema, ...(c.temas_da_grade || [])].join(" ");
    const avaliacao = c.avaliacoes
        ? `<span class="nota"><span aria-hidden="true">★</span><span class="so-leitor">Nota</span> ${nota}</span> (${numero(c.avaliacoes)}<span class="so-leitor"> ${c.avaliacoes === 1 ? "avaliação" : "avaliações"}</span>)`
        : "Ainda sem avaliações";
    return `<li class="curso" data-tema="${esc(tema)}" data-idioma="${esc(c.idioma)}" data-nivel="${esc(c.nivel)}" data-alunos="${c.alunos}" data-nota="${notaPonderada(c).toFixed(4)}" data-atualizado="${c.atualizado_em}" data-busca="${esc(busca)}">
    <img class="capa" src="${esc(c.imagem_local)}" alt="" width="480" height="270" loading="lazy">
    <h3><a href="${esc(c.url)}"${lang}>${esc(c.titulo)}</a></h3>
    <p>${avaliacao}, ${horas} h</p>
    <p>${esc(tema)}${lang ? `, em ${c.idioma.toLowerCase()}` : ""}</p>
</li>`;
}

function filtro(titulo, campo, valorDe, ordem) {
    const total = new Map();
    for (const c of cursos) total.set(valorDe(c), (total.get(valorDe(c)) || 0) + 1);
    const valores = ordem || [...total.keys()].sort((a, b) => total.get(b) - total.get(a));
    return `<fieldset>
    <legend>${titulo}</legend>
${valores.map((v) => `    <label><input type="checkbox" name="${campo}" value="${esc(v)}"><span>${esc(v)}</span><span class="total">${total.get(v)}</span></label>`).join("\n")}
</fieldset>`;
}

const [ano, mes, dia] = dados.coletado_em.split("-");
const redes = perfil.redes_sociais;
const links = [
    ["Udemy", perfil.url_perfil],
    ["YouTube", redes.youtube],
    ["Instagram", redes.instagram],
    ["Site pessoal", redes.site_pessoal],
].filter(([, url]) => url);

const trechos = {
    perfil: `<p class="titulo-perfil">${esc(perfil.titulo)}</p>
<p>${esc(perfil.descricao_resumida)}</p>`,
    contato: `<a class="botao" href="${esc(redes.linkedin)}">Abrir LinkedIn</a>
<ul class="links">
${links.map(([nome, url]) => `    <li><a href="${esc(url)}">${nome}</a></li>`).join("\n")}
</ul>`,
    resumo: `${cursos.length} cursos na Udemy, ${numero(Math.floor(soma("duracao_minutos") / 60))} horas de aula e mais de ${numero(Math.floor(soma("alunos") / 1000))} mil matrículas.`,
    filtros: [
        filtro("Tema", "tema", (c) => temaPorId.get(c.id), Object.keys(TEMAS)),
        filtro("Idioma", "idioma", (c) => c.idioma),
        filtro("Nível", "nivel", (c) => c.nivel),
    ].join("\n"),
    contagem: `${cursos.length} cursos`,
    cursos: cursos.map(cartao).join("\n"),
    coleta: `Notas, matrículas e durações consultadas na Udemy em ${dia}/${mes}/${ano}.`,
};

let html = fs.readFileSync(arquivo("index.html"), "utf8");
for (const [nome, conteudo] of Object.entries(trechos)) {
    const abre = `<!-- gerado:${nome} -->`;
    const fecha = `<!-- /gerado:${nome} -->`;
    const inicio = html.indexOf(abre);
    const fim = html.indexOf(fecha);
    if (inicio < 0 || fim < inicio) throw new Error(`Marcador ausente em index.html: ${nome}`);
    const quebra = conteudo.includes("\n") ? "\n" : "";
    html = html.slice(0, inicio + abre.length) + quebra + conteudo + quebra + html.slice(fim);
}
fs.writeFileSync(arquivo("index.html"), html);
console.log(`index.html atualizado com ${cursos.length} cursos.`);
