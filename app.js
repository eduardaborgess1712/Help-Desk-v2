
/**
 * app.js
 * Formulário de abertura de chamados.
 */

document.addEventListener("DOMContentLoaded", () => {
    inicializarSeletorPerfil();

    const form = document.getElementById("form-chamado");
    const mensagem = document.getElementById("mensagem-status");
    const inputAnexo = document.getElementById("anexo");
    const infoAnexo = document.getElementById("anexo-info");

    const LIMITE_ANEXO = 1 * 1024 * 1024;

    const TIPOS_PERMITIDOS = [
        "image/png",
        "image/jpeg",
        "image/webp",
        "application/pdf"
    ];

    // ==============================
    // VALIDAÇÃO DO ANEXO
    // ==============================

    inputAnexo?.addEventListener("change", () => {
        const arquivo = inputAnexo.files?.[0];

        if (!arquivo) {
            limparInformacaoAnexo();
            return;
        }

        const erro = validarAnexo(arquivo);

        if (erro) {
            inputAnexo.value = "";
            exibirInformacaoAnexo(erro, "erro");
            return;
        }

        const tamanhoKB = (arquivo.size / 1024).toFixed(0);

        exibirInformacaoAnexo(
            `${arquivo.name} • ${tamanhoKB} KB`,
            "sucesso"
        );
    });

    // ==============================
    // ENVIO DO FORMULÁRIO
    // ==============================

    form?.addEventListener("submit", async evento => {
        evento.preventDefault();

        const dados = {
            nome: obterValor("nome"),
            setor: obterValor("setor"),
            categoria: obterValor("categoria"),
            prioridade: obterValor("prioridade"),
            descricao: obterValor("descricao")
        };

        if (!validarCampos(dados)) {
            exibirMensagem(
                "Preencha todos os campos obrigatórios.",
                "erro"
            );
            return;
        }

        const botaoEnviar = form.querySelector(
            'button[type="submit"]'
        );

        try {
            if (botaoEnviar) {
                botaoEnviar.disabled = true;
                botaoEnviar.textContent = "Registrando...";
            }

            const arquivo = inputAnexo?.files?.[0];

            if (arquivo) {
                const erroAnexo = validarAnexo(arquivo);

                if (erroAnexo) {
                    throw new Error(erroAnexo);
                }

                dados.anexo = await converterArquivoBase64(arquivo);
            }

            const chamado = salvarChamado(dados);

            exibirMensagem(
                `Chamado #${chamado.id} registrado com sucesso!`,
                "sucesso"
            );

            form.reset();
            limparInformacaoAnexo();

        } catch (erro) {
            console.error("Erro ao registrar chamado:", erro);

            exibirMensagem(
                erro.message || "Não foi possível registrar o chamado.",
                "erro"
            );

        } finally {
            if (botaoEnviar) {
                botaoEnviar.disabled = false;
                botaoEnviar.textContent = "Registrar chamado";
            }
        }
    });

    // ==============================
    // FUNÇÕES AUXILIARES
    // ==============================

    function obterValor(id) {
        return document.getElementById(id)?.value.trim() || "";
    }

    function validarCampos(dados) {
        return Boolean(
            dados.nome &&
            dados.setor &&
            dados.categoria &&
            dados.prioridade &&
            dados.descricao
        );
    }

    function validarAnexo(arquivo) {
        if (!TIPOS_PERMITIDOS.includes(arquivo.type)) {
            return "Formato não permitido. Utilize PNG, JPG, WEBP ou PDF.";
        }

        if (arquivo.size > LIMITE_ANEXO) {
            return "O arquivo ultrapassa o limite de 1 MB. Escolha um arquivo menor.";
        }

        return null;
    }

    function converterArquivoBase64(arquivo) {
        return new Promise((resolve, reject) => {
            const leitor = new FileReader();

            leitor.onload = () => {
                resolve({
                    nome: arquivo.name,
                    tipo: arquivo.type,
                    tamanho: arquivo.size,
                    dados: leitor.result
                });
            };

            leitor.onerror = () => {
                reject(
                    new Error("Não foi possível ler o arquivo anexado.")
                );
            };

            leitor.readAsDataURL(arquivo);
        });
    }

    function exibirMensagem(texto, tipo) {
        if (!mensagem) return;

        mensagem.textContent = texto;
        mensagem.className = `mensagem-status ${tipo}`;
    }

    function exibirInformacaoAnexo(texto, tipo) {
        if (!infoAnexo) return;

        infoAnexo.textContent = texto;
        infoAnexo.className = `ajuda texto-${tipo}`;
    }

    function limparInformacaoAnexo() {
        if (!infoAnexo) return;

        infoAnexo.textContent = "";
        infoAnexo.className = "ajuda";
    }
});
