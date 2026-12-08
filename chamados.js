/** Listagem, pesquisa, contadores e atualização de chamados no Supabase. */
document.addEventListener("DOMContentLoaded", async () => {
    const container = document.getElementById("lista-chamados");
    const mensagemVazia = document.getElementById("mensagem-vazia");
    const filtroStatus = document.getElementById("filtro-status");
    const busca = document.getElementById("busca-chamados");

    try {
        const autenticado = await inicializarSeletorPerfil();
        if (!autenticado) return;
        await carregarChamados();
        await renderizarLista();
    } catch (erro) {
        console.error("Erro ao carregar chamados:", erro);
        if (mensagemVazia) {
            mensagemVazia.hidden = false;
            mensagemVazia.textContent = erro.message || "Não foi possível carregar os chamados.";
        }
        return;
    }

    filtroStatus?.addEventListener("change", renderizarLista);
    busca?.addEventListener("input", renderizarLista);
    window.addEventListener("chamados:atualizados", renderizarLista);

    async function renderizarLista() {
        if (!container) return;
        const todos = listarChamados();
        atualizarContadores(todos);
        const chamados = filtrarChamados(filtroStatus?.value || "todos", busca?.value || "");
        container.replaceChildren();

        if (!chamados.length) {
            mensagemVazia.hidden = false;
            mensagemVazia.textContent = "Nenhum chamado encontrado.";
            return;
        }
        mensagemVazia.hidden = true;
        for (const chamado of chamados) {
            container.appendChild(await criarCartaoChamado(chamado));
        }
    }

    function atualizarContadores(chamados) {
        const contagens = {
            "contador-total": chamados.length,
            "contador-aberto": chamados.filter(c => c.status === "Aberto").length,
            "contador-andamento": chamados.filter(c => c.status === "Em andamento").length,
            "contador-resolvido": chamados.filter(c => c.status === "Resolvido").length
        };
        Object.entries(contagens).forEach(([id, quantidade]) => {
            const elemento = document.getElementById(id);
            if (elemento) elemento.textContent = quantidade;
        });
    }

    async function criarCartaoChamado(chamado) {
        const cartao = document.createElement("article");
        cartao.className = "cartao-chamado";
        const topo = document.createElement("div");
        topo.className = "cartao-chamado-topo";
        const numero = document.createElement("span");
        numero.className = "numero-chamado";
        numero.textContent = `CHAMADO #${chamado.id}`;
        const prioridade = document.createElement("span");
        prioridade.className = `badge-prioridade ${classeCss(chamado.prioridade)}`;
        prioridade.textContent = chamado.prioridade;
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

        if (chamado.anexo_path) {
            const url = await obterUrlAnexo(chamado.anexo_path);
            if (url) {
                const area = document.createElement("div");
                area.className = "anexo-chamado";
                const link = document.createElement("a");
                link.href = url;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "Abrir anexo";
                area.appendChild(link);
                cartao.appendChild(area);
            }
        }

        const rodape = document.createElement("div");
        rodape.className = "rodape-chamado";
        const badgeStatus = document.createElement("span");
        badgeStatus.className = `badge-status ${classeCss(chamado.status)}`;
        badgeStatus.textContent = chamado.status;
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
                const opcao = new Option(status, status, false, status === chamado.status);
                seletor.appendChild(opcao);
            });
            seletor.addEventListener("change", async () => {
                seletor.disabled = true;
                try {
                    await atualizarStatus(chamado.id, seletor.value);
                } catch (erro) {
                    console.error("Erro ao atualizar status:", erro);
                    alert(erro.message || "Não foi possível atualizar o status.");
                    seletor.value = chamado.status;
                } finally {
                    seletor.disabled = false;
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

    function criarDetalhe(rotulo, valor) {
        const item = document.createElement("span");
        const strong = document.createElement("strong");
        strong.textContent = `${rotulo}: `;
        item.append(strong, document.createTextNode(valor || "Não informado"));
        return item;
    }
    function classeCss(valor) {
        return normalizarTexto(valor).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }
    function formatarData(dataIso) {
        if (!dataIso) return "";
        const data = new Date(dataIso);
        if (Number.isNaN(data.getTime())) return String(dataIso);
        return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(data);
    }
});
