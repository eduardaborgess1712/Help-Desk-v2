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
            infoAnexo.className = "ajuda";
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

        const erroValidacao = validarDados(dados);
        if (erroValidacao) {
            exibirMensagem(erroValidacao.mensagem, "erro");
            document.getElementById(erroValidacao.campo)?.focus();
            return;
        }

        if (dados.arquivo) {
            const erroAnexo = validarAnexo(dados.arquivo);
            if (erroAnexo) {
                exibirMensagem(erroAnexo, "erro");
                inputAnexo?.focus();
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

    function validarDados(dados) {
        if (dados.nome.length < 3) {
            return { campo: "nome", mensagem: "Informe o nome do solicitante com pelo menos 3 caracteres." };
        }
        if (dados.nome.length > 100) {
            return { campo: "nome", mensagem: "O nome deve ter no máximo 100 caracteres." };
        }
        if (dados.setor.length < 2) {
            return { campo: "setor", mensagem: "Informe o setor ou local com pelo menos 2 caracteres." };
        }
        if (dados.setor.length > 100) {
            return { campo: "setor", mensagem: "O setor ou local deve ter no máximo 100 caracteres." };
        }
        if (!["Hardware", "Software", "Rede / Internet", "Outros"].includes(dados.categoria)) {
            return { campo: "categoria", mensagem: "Selecione uma categoria válida." };
        }
        if (!["Baixa", "Média", "Alta"].includes(dados.prioridade)) {
            return { campo: "prioridade", mensagem: "Selecione uma prioridade válida." };
        }
        if (dados.descricao.length < 10) {
            return { campo: "descricao", mensagem: "Descreva o problema com pelo menos 10 caracteres." };
        }
        if (dados.descricao.length > 1000) {
            return { campo: "descricao", mensagem: "A descrição deve ter no máximo 1.000 caracteres." };
        }

        return null;
    }

    function validarAnexo(arquivo) {
        if (!tiposPermitidos.includes(arquivo.type)) {
            return "Formato não permitido. Utilize PNG, JPG, WEBP ou PDF.";
        }
        if (arquivo.size > limiteAnexo) {
            return "O arquivo ultrapassa o limite de 1 MB. Escolha um arquivo menor.";
        }
        return null;
    }

    function exibirMensagem(texto, tipo) {
        if (!mensagem) return;
        mensagem.textContent = texto;
        mensagem.className = `mensagem-status ${tipo}`;
    }
});
