/** Formulário de abertura de chamados conectado ao Supabase. */
document.addEventListener("DOMContentLoaded", async () => {
    const form = document.getElementById("form-chamado");
    const mensagem = document.getElementById("mensagem-status");
    const inputAnexo = document.getElementById("anexo");
    const infoAnexo = document.getElementById("anexo-info");
    const limiteAnexo = 1 * 1024 * 1024;
    const tiposPermitidos = ["image/png", "image/jpeg", "image/webp", "application/pdf"];

    try {
        const autenticado = await inicializarSeletorPerfil();
        if (!autenticado) return;
    } catch (erro) {
        console.error("Erro ao iniciar o formulário:", erro);
        exibirMensagem("Não foi possível conectar ao sistema. Atualize a página.", "erro");
        return;
    }

    inputAnexo?.addEventListener("change", () => {
        const arquivo = inputAnexo.files?.[0];
        if (!arquivo) {
            infoAnexo.textContent = "";
            return;
        }
        const erro = validarAnexo(arquivo);
        if (erro) {
            inputAnexo.value = "";
            infoAnexo.textContent = erro;
            infoAnexo.className = "ajuda texto-erro";
            return;
        }
        infoAnexo.textContent = `${arquivo.name} • ${(arquivo.size / 1024).toFixed(0)} KB`;
        infoAnexo.className = "ajuda texto-sucesso";
    });

    form?.addEventListener("submit", async evento => {
        evento.preventDefault();
        const dados = {
            nome: valor("nome"),
            setor: valor("setor"),
            categoria: valor("categoria"),
            prioridade: valor("prioridade"),
            descricao: valor("descricao"),
            arquivo: inputAnexo?.files?.[0] || null
        };

        if (!dados.nome || !dados.setor || !dados.categoria || !dados.prioridade || !dados.descricao) {
            exibirMensagem("Preencha todos os campos obrigatórios.", "erro");
            return;
        }
        if (dados.arquivo) {
            const erroAnexo = validarAnexo(dados.arquivo);
            if (erroAnexo) {
                exibirMensagem(erroAnexo, "erro");
                return;
            }
        }

        const botao = form.querySelector('button[type="submit"]');
        try {
            if (botao) {
                botao.disabled = true;
                botao.textContent = "Registrando...";
            }
            const chamado = await salvarChamado(dados);
            exibirMensagem(`Chamado #${chamado.id} registrado com sucesso!`, "sucesso");
            form.reset();
            if (infoAnexo) {
                infoAnexo.textContent = "";
                infoAnexo.className = "ajuda";
            }
        } catch (erro) {
            console.error("Erro ao registrar chamado no Supabase:", erro);
            exibirMensagem(erro.message || "Não foi possível registrar o chamado.", "erro");
        } finally {
            if (botao) {
                botao.disabled = false;
                botao.textContent = "Registrar chamado";
            }
        }
    });

    function valor(id) {
        return document.getElementById(id)?.value.trim() || "";
    }
    function validarAnexo(arquivo) {
        if (!tiposPermitidos.includes(arquivo.type)) return "Formato não permitido. Utilize PNG, JPG, WEBP ou PDF.";
        if (arquivo.size > limiteAnexo) return "O arquivo ultrapassa o limite de 1 MB. Escolha um arquivo menor.";
        return null;
    }
    function exibirMensagem(texto, tipo) {
        if (!mensagem) return;
        mensagem.textContent = texto;
        mensagem.className = `mensagem-status ${tipo}`;
    }
});
