
/**
 * chamados.js
 * Listagem, pesquisa, contadores e atualização de chamados.
 */

document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("lista-chamados");
    const mensagemVazia = document.getElementById("mensagem-vazia");
    const filtroStatus = document.getElementById("filtro-status");
    const busca = document.getElementById("busca-chamados");

    inicializarSeletorPerfil();

    filtroStatus?.addEventListener("change", renderizarLista);
    busca?.addEventListener("input", renderizarLista);

    window.addEventListener("chamados:atualizados", renderizarLista);
    window.addEventListener("perfil:alterado", renderizarLista);

    window.addEventListener("storage", evento => {
        if (
            evento.key === CHAVE_STORAGE ||
            evento.key === CHAVE_PERFIL
        ) {
            renderizarLista();
        }
    });

    renderizarLista();

    // ==============================
    // RENDERIZAÇÃO
    // ==============================

    function renderizarLista() {
        if (!container) return;

        atualizarContadores();

        const chamados = filtrarChamados(
            filtroStatus?.value || "todos",
            busca?.value || ""
        );

        container.replaceChildren();

        if (!chamados.length) {
            mensagemVazia.hidden = false;
            return;
        }

        mensagemVazia.hidden = true;

        chamados
            .slice()
            .reverse()
            .forEach(chamado => {
                container.appendChild(criarCartaoChamado(chamado));
            });
    }

    // ==============================
    // CONTADORES
    // ==============================

    function atualizarContadores() {
        const chamados = listarChamados().filter(
            chamado => chamado && typeof chamado === "object"
        );
        const contadores = {
            "contador-total": chamados.length,
            "contador-aberto": contarPorStatus(chamados, "Aberto"),
            "contador-andamento": contarPorStatus(chamados, "Em andamento"),
            "contador-resolvido": contarPorStatus(chamados, "Resolvido")
        };

        Object.entries(contadores).forEach(([id, quantidade]) => {
            const contador = document.getElementById(id);
            if (contador) contador.textContent = quantidade;
        });
    }

    function contarPorStatus(chamados, status) {
        const statusNormalizado = normalizarTexto(status);

        return chamados.filter(
            chamado =>
                normalizarTexto(chamado.status || "Aberto") === statusNormalizado
        ).length;
    }

    // ==============================
    // CARTÕES
    // ==============================

    function criarCartaoChamado(chamado) {
        const cartao = document.createElement("article");
        cartao.className = "cartao-chamado";

        const topo = document.createElement("div");
        topo.className = "cartao-chamado-topo";

        const numero = document.createElement("span");
        numero.className = "numero-chamado";
        numero.textContent = `CHAMADO #${chamado.id}`;

        const prioridade = document.createElement("span");
        prioridade.className =
            `badge-prioridade ${classeCss(chamado.prioridade || "Baixa")}`;
        prioridade.textContent = chamado.prioridade || "Baixa";

        topo.append(numero, prioridade);

        const titulo = document.createElement("h2");
        titulo.className = "titulo-chamado";
        titulo.textContent = chamado.categoria || "Geral";

        const descricao = document.createElement("p");
        descricao.className = "descricao-chamado";
        descricao.textContent = chamado.descricao || "";

        const detalhes = document.createElement("div");
        detalhes.className = "detalhes-chamado";

        detalhes.append(
            criarDetalhe("Solicitante", chamado.nome),
            criarDetalhe("Setor / Local", chamado.setor),
            criarDetalhe("Aberto em", formatarData(chamado.dataCriacao))
        );

        cartao.append(topo, titulo, descricao, detalhes);

        if (chamado.anexo?.dados) {
            cartao.appendChild(criarAnexo(chamado.anexo));
        }

        const rodape = document.createElement("div");
        rodape.className = "rodape-chamado";

        const statusAtual = chamado.status || "Aberto";

        const badgeStatus = document.createElement("span");
        badgeStatus.className =
            `badge-status ${classeCss(statusAtual)}`;
        badgeStatus.textContent = statusAtual;

        rodape.appendChild(badgeStatus);

        if (podeGerenciarChamados()) {
            const grupo = document.createElement("div");
            grupo.className = "controle-status";

            const rotulo = document.createElement("label");
            rotulo.htmlFor = `status-${chamado.id}`;
            rotulo.textContent = "Atualizar status";

            const seletor = document.createElement("select");
            seletor.id = `status-${chamado.id}`;
            seletor.className = "select-status";

            STATUS_DISPONIVEIS.forEach(status => {
                const opcao = document.createElement("option");
                opcao.value = status;
                opcao.textContent = status;
                opcao.selected = status === statusAtual;
                seletor.appendChild(opcao);
            });

            seletor.addEventListener("change", () => {
                const atualizado = atualizarStatus(
                    chamado.id,
                    seletor.value
                );

                if (!atualizado) {
                    alert(
                        "Não foi possível atualizar o status. Verifique o perfil ativo."
                    );
                }
            });

            grupo.append(rotulo, seletor);
            rodape.appendChild(grupo);

        } else {
            const aviso = document.createElement("span");
            aviso.className = "aviso-permissao";
            aviso.textContent = "Somente Gestão altera o status";
            rodape.appendChild(aviso);
        }

        cartao.appendChild(rodape);

        return cartao;
    }

    // ==============================
    // ANEXOS
    // ==============================

    function criarAnexo(anexo) {
        const area = document.createElement("div");
        area.className = "anexo-chamado";

        if (String(anexo.tipo).startsWith("image/")) {
            const imagem = document.createElement("img");

            imagem.src = anexo.dados;
            imagem.alt = `Anexo do chamado: ${anexo.nome}`;
            imagem.loading = "lazy";

            area.appendChild(imagem);
        }

        const link = document.createElement("a");

        link.href = anexo.dados;
        link.target = "_blank";
        link.rel = "noopener";
        link.download = anexo.nome || "anexo";
        link.textContent = `Abrir anexo: ${anexo.nome || "arquivo"}`;

        area.appendChild(link);

        return area;
    }

    // ==============================
    // FUNÇÕES AUXILIARES
    // ==============================

    function criarDetalhe(rotulo, valor) {
        const item = document.createElement("span");
        const strong = document.createElement("strong");

        strong.textContent = `${rotulo}: `;

        item.append(
            strong,
            document.createTextNode(valor || "Não informado")
        );

        return item;
    }

    function classeCss(valor) {
        return normalizarTexto(valor)
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    }

    function formatarData(dataIso) {
        if (!dataIso) return "";

        const data = new Date(dataIso);

        if (Number.isNaN(data.getTime())) {
            return String(dataIso);
        }

        return new Intl.DateTimeFormat("pt-BR", {
            dateStyle: "short",
            timeStyle: "short"
        }).format(data);
    }
});
