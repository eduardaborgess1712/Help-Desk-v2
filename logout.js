/** Encerra a sessão autenticada do usuário no Supabase. */
document.addEventListener("DOMContentLoaded", () => {
    const botaoSair = document.getElementById("botao-sair");
    if (!botaoSair) return;

    botaoSair.addEventListener("click", async () => {
        const textoOriginal = botaoSair.textContent.trim();
        botaoSair.disabled = true;
        botaoSair.textContent = "Saindo...";

        try {
            const { error } = await supabaseClient.auth.signOut();
            if (error) throw error;
            window.location.replace("login.html");
        } catch (erro) {
            console.error("Erro ao encerrar sessão:", erro);
            alert("Não foi possível sair da conta. Tente novamente.");
            botaoSair.disabled = false;
            botaoSair.textContent = textoOriginal;
        }
    });
});
