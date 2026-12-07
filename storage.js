
/**
 * storage.js
 * Persistência local, perfis e regras de acesso do Help Desk Escolar.
 */

const CHAVE_STORAGE = "chamados_proj2";
const CHAVE_PERFIL = "helpdesk_perfil_ativo";

const STATUS_DISPONIVEIS = [
    "Aberto",
    "Em andamento",
    "Resolvido"
];

const PERFIS_DISPONIVEIS = [
    "Aluno",
    "Professor",
    "Gestão"
];

// ==============================
// PERSISTÊNCIA DOS CHAMADOS
// ==============================

function listarChamados() {
    const dados = localStorage.getItem(CHAVE_STORAGE);

    if (!dados) return [];

    const chamados = JSON.parse(dados);

    if (!Array.isArray(chamados)) {
        throw new TypeError("Os dados armazenados de chamados devem ser uma lista.");
    }

    return chamados;
}

function salvarListaCompleta(chamados) {
    if (!Array.isArray(chamados)) {
        throw new TypeError("A lista de chamados deve ser um array.");
    }

    try {
        localStorage.setItem(
            CHAVE_STORAGE,
            JSON.stringify(chamados)
        );

        window.dispatchEvent(
            new CustomEvent("chamados:atualizados")
        );
    } catch (erro) {
        if (
            erro.name === "QuotaExceededError" ||
            erro.name === "NS_ERROR_DOM_QUOTA_REACHED"
        ) {
            throw new Error(
                "O armazenamento está cheio. Remova anexos antigos ou grandes."
            );
        }

        throw erro;
    }
}

function gerarNovoId() {
    return listarChamados().reduce((maior, chamado) => {
        const id = Number(chamado?.id);

        return Number.isSafeInteger(id) && id > maior
            ? id
            : maior;
    }, 0) + 1;
}

function salvarChamado(dados) {
    if (!dados || typeof dados !== "object") {
        throw new TypeError("Dados do chamado inválidos.");
    }

    const chamados = listarChamados();

    const novoChamado = {
        id: gerarNovoId(),
        nome: String(dados.nome || "").trim(),
        setor: String(dados.setor || "").trim(),
        categoria: String(dados.categoria || ""),
        prioridade: String(dados.prioridade || ""),
        descricao: String(dados.descricao || "").trim(),
        status: "Aberto",
        dataCriacao: new Date().toISOString(),
        anexo: dados.anexo || null
    };

    chamados.push(novoChamado);
    salvarListaCompleta(chamados);

    return novoChamado;
}

// ==============================
// CONTROLE DE STATUS
// ==============================

function atualizarStatus(id, novoStatus) {
    if (!STATUS_DISPONIVEIS.includes(novoStatus)) {
        return false;
    }

    if (!podeGerenciarChamados()) {
        return false;
    }

    const chamados = listarChamados();

    const chamado = chamados.find(
        item => item && Number(item.id) === Number(id)
    );

    if (!chamado) return false;

    chamado.status = novoStatus;

    salvarListaCompleta(chamados);

    return true;
}

// ==============================
// BUSCA E FILTROS
// ==============================

function normalizarTexto(valor) {
    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR");
}

function filtrarChamados(status = "todos", termoBusca = "") {
    const filtro = normalizarTexto(status || "todos");
    const busca = normalizarTexto(termoBusca);

    return listarChamados().filter(chamado => {
        if (!chamado || typeof chamado !== "object") {
            return false;
        }

        const statusAtual = normalizarTexto(
            chamado.status || "Aberto"
        );

        const statusOk =
            filtro === "todos" || statusAtual === filtro;

        const campos = [
            chamado.nome,
            chamado.setor,
            chamado.categoria,
            chamado.descricao
        ];

        const buscaOk =
            !busca ||
            campos.some(campo =>
                normalizarTexto(campo).includes(busca)
            );

        return statusOk && buscaOk;
    });
}

function filtrarPorStatus(status) {
    return filtrarChamados(status);
}

// ==============================
// CONTROLE DE PERFIS
// ==============================

function obterPerfilAtivo() {
    const perfil = localStorage.getItem(CHAVE_PERFIL) || "Aluno";

    return PERFIS_DISPONIVEIS.includes(perfil)
        ? perfil
        : "Aluno";
}

function definirPerfilAtivo(perfil) {
    if (!PERFIS_DISPONIVEIS.includes(perfil)) {
        return;
    }

    localStorage.setItem(CHAVE_PERFIL, perfil);

    window.dispatchEvent(
        new CustomEvent("perfil:alterado", {
            detail: { perfil }
        })
    );
}

function podeGerenciarChamados() {
    return obterPerfilAtivo() === "Gestão";
}

function inicializarSeletorPerfil() {
    const seletor = document.getElementById("perfil-ativo");

    if (!seletor) return;

    seletor.value = obterPerfilAtivo();

    seletor.addEventListener("change", () => {
        definirPerfilAtivo(seletor.value);
    });

    window.addEventListener("storage", evento => {
        if (evento.key === CHAVE_PERFIL) {
            seletor.value = obterPerfilAtivo();
        }
    });
}
