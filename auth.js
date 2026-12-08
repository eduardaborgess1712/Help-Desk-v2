document.addEventListener("DOMContentLoaded", async () => {
    const formLogin = document.getElementById("form-login");
    const formCadastro = document.getElementById("form-cadastro");
    const botaoAlternar = document.getElementById("alternar-formulario");
    const mensagem = document.getElementById("mensagem-auth");
    const textoLogin = document.getElementById("texto-login");
    const textoAlternativa = document.getElementById("texto-alternativa");

    if (!formLogin || !formCadastro) return;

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

    botaoAlternar.addEventListener("click", alternarFormulario);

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

        window.location.replace("index.html");
    });

    formCadastro.addEventListener("submit", async evento => {
        evento.preventDefault();

        const nome = document.getElementById("nome-cadastro").value.trim();
        const email = document.getElementById("email-cadastro").value.trim();
        const senha = document.getElementById("senha-cadastro").value;
        const tipo = document.getElementById("tipo-cadastro").value;

        if (!nome || !tipo) {
            mostrarMensagem("Preencha seu nome e selecione seu perfil.");
            return;
        }

        const botao = formCadastro.querySelector("button");
        botao.disabled = true;
        botao.textContent = "Criando conta...";

        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password: senha,
            options: {
                data: { nome, tipo },
                emailRedirectTo: `${window.location.origin}${window.location.pathname.replace(/[^/]*$/, "login.html")}`
            }
        });

        botao.disabled = false;
        botao.textContent = "Criar conta";

        if (error) {
            mostrarMensagem(error.message);
            return;
        }

        if (data.session) {
            window.location.replace("index.html");
        } else {
            mostrarMensagem(
                "Conta criada! Confirme seu e-mail e depois entre no sistema.",
                "sucesso"
            );
        }
    });
});
