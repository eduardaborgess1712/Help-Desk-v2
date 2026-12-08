document.addEventListener("DOMContentLoaded", async () => {
    const formLogin = document.getElementById("form-login");
    const formCadastro = document.getElementById("form-cadastro");
    const botaoAlternar = document.getElementById("alternar-formulario");
    const mensagem = document.getElementById("mensagem-auth");
    const textoLogin = document.getElementById("texto-login");
    const textoAlternativa = document.getElementById("texto-alternativa");
    const tipoCadastro = document.getElementById("tipo-cadastro");
    const campoCodigoGestao = document.getElementById("campo-codigo-gestao");
    const codigoGestao = document.getElementById("codigo-gestao");

    if (!formLogin || !formCadastro || typeof supabaseClient === "undefined") return;

    function mostrarMensagem(texto, tipo = "erro") {
        mensagem.textContent = texto;
        mensagem.className = `mensagem-status ${tipo}`;
    }

    function alternarFormulario() {
        const cadastroAtivo = formCadastro.hidden;

        formLogin.hidden = cadastroAtivo;
        formCadastro.hidden = !cadastroAtivo;

        textoLogin.textContent = cadastroAtivo
            ? "Crie sua conta para acessar o sistema."
            : "Entre com sua conta para acessar o sistema.";

        textoAlternativa.textContent = cadastroAtivo
            ? "Já possui uma conta?"
            : "Ainda não tem uma conta?";

        botaoAlternar.textContent = cadastroAtivo
            ? "Fazer login"
            : "Criar conta";

        mensagem.textContent = "";
    }

    function atualizarCampoCodigo() {
        const gestaoSelecionada = tipoCadastro.value === "gestao";
        campoCodigoGestao.hidden = !gestaoSelecionada;
        codigoGestao.required = gestaoSelecionada;

        if (!gestaoSelecionada) {
            codigoGestao.value = "";
        }
    }

    botaoAlternar.addEventListener("click", alternarFormulario);
    tipoCadastro.addEventListener("change", atualizarCampoCodigo);
    atualizarCampoCodigo();

    const { data: { session }, error: erroSessao } =
        await supabaseClient.auth.getSession();

    if (erroSessao) {
        mostrarMensagem("Não foi possível verificar sua sessão.");
        return;
    }

    if (session) {
        window.location.replace("index.html");
        return;
    }

    formLogin.addEventListener("submit", async evento => {
        evento.preventDefault();

        const email = document.getElementById("email-login").value.trim();
        const senha = document.getElementById("senha-login").value;
        const botao = formLogin.querySelector("button");

        botao.disabled = true;
        botao.textContent = "Entrando...";

        const { error } = await supabaseClient.auth.signInWithPassword({
            email,
            password: senha
        });

        if (error) {
            mostrarMensagem("E-mail ou senha inválidos. Verifique os dados.");
            botao.disabled = false;
            botao.textContent = "Entrar";
            return;
        }

        mostrarMensagem("Login realizado! Redirecionando...", "sucesso");
        window.location.replace("index.html");
    });

    formCadastro.addEventListener("submit", async evento => {
        evento.preventDefault();

        const nome = document.getElementById("nome-cadastro").value.trim();
        const email = document.getElementById("email-cadastro").value.trim();
        const senha = document.getElementById("senha-cadastro").value;
        const tipo = tipoCadastro.value;
        const codigo = codigoGestao.value.trim();

        if (!nome) {
            mostrarMensagem("Informe seu nome.");
            return;
        }

        if (tipo === "gestao" && !codigo) {
            mostrarMensagem("Informe o código de Gestão.");
            return;
        }

        const botao = formCadastro.querySelector("button");
        botao.disabled = true;
        botao.textContent = "Criando conta...";

        const dadosCadastro = { nome, tipo };
        if (tipo === "gestao") {
            dadosCadastro.codigo_gestao = codigo;
        }

        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password: senha,
            options: {
                data: dadosCadastro
            }
        });

        botao.disabled = false;
        botao.textContent = "Criar conta";

        if (error) {
            const erro = (error.message || "").toLowerCase();

            if (tipo === "gestao" && !erro.includes("already")) {
                if (erro.includes("não configurado no supabase vault")) {
                    mostrarMensagem("Cadastro de Gestão indisponível: o código não foi configurado no servidor.");
                } else {
                    mostrarMensagem("Código de Gestão inválido.");
                }
            } else if (erro.includes("already")) {
                mostrarMensagem("Este e-mail já possui uma conta.");
            } else {
                mostrarMensagem(error.message);
            }
            return;
        }

        if (data.session) {
            mostrarMensagem("Conta criada! Redirecionando...", "sucesso");
            window.location.replace("index.html");
        } else {
            mostrarMensagem(
                "Conta criada! Confira seu e-mail para confirmar o cadastro.",
                "sucesso"
            );
        }
    });
});