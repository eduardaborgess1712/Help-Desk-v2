/**
 * storage.js
 * Persistência dos chamados no Supabase e leitura do perfil autenticado.
 */

const STATUS_DISPONIVEIS = ["Aberto", "Em andamento", "Resolvido"];
let perfilAtual = null;
let chamadosCache = [];

function normalizarTexto(valor) {
    return String(valor || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLocaleLowerCase("pt-BR");
}

function exibirStatus(status) {
    const valor = normalizarTexto(status);
    if (valor === "em andamento") return "Em andamento";
    if (valor === "resolvido") return "Resolvido";
    return "Aberto";
}

function exibirPrioridade(prioridade) {
    const valor = normalizarTexto(prioridade);
    if (valor === "alta") return "Alta";
    if (valor === "baixa") return "Baixa";
    return "Média";
}

function mapearChamado(registro) {
    return {
        id: registro.id,
        usuario_id: registro.usuario_id,
        nome: registro.nome || "",
        setor: registro.setor || "",
        categoria: registro.categoria || "Geral",
        prioridade: exibirPrioridade(registro.prioridade),
        descricao: registro.descricao || "",
        status: exibirStatus(registro.status),
        dataCriacao: registro.criado_em,
        anexo_path: registro.anexo_path || null
    };
}

async function inicializarSeletorPerfil() {
    const { data: { user }, error: erroUsuario } = await supabaseClient.auth.getUser();
    if (erroUsuario || !user) {
        window.location.replace("login.html");
        return false;
    }

    const { data, error } = await supabaseClient
        .from("perfis")
        .select("nome, tipo")
        .eq("id", user.id)
        .single();

    if (error || !data) {
        console.error("Erro ao carregar perfil:", error);
        alert("Não foi possível carregar seu perfil. Entre novamente no sistema.");
        await supabaseClient.auth.signOut();
        window.location.replace("login.html");
        return false;
    }

    perfilAtual = {
        id: user.id,
        nome: data.nome || user.user_metadata?.nome || "",
        tipo: normalizarTexto(data.tipo)
    };

    const seletor = document.getElementById("perfil-ativo");
    if (seletor) {
        const nomes = { aluno: "Aluno", professor: "Professor", gestao: "Gestão" };
        seletor.replaceChildren(new Option(nomes[perfilAtual.tipo] || "Aluno", perfilAtual.tipo));
        seletor.disabled = true;
        seletor.setAttribute("aria-label", "Perfil da conta");
    }

    return true;
}

function obterPerfilAtual() {
    return perfilAtual;
}

function podeGerenciarChamados() {
    return perfilAtual?.tipo === "gestao";
}

async function carregarChamados() {
    const { data, error } = await supabaseClient
        .from("chamados")
        .select("id, usuario_id, titulo, descricao, categoria, prioridade, status, criado_em, nome, setor, anexo_path")
        .order("criado_em", { ascending: false });

    if (error) throw error;
    chamadosCache = (data || []).map(mapearChamado);
    return chamadosCache;
}

function listarChamados() {
    return chamadosCache.slice();
}

function filtrarChamados(status = "todos", termoBusca = "") {
    const filtro = normalizarTexto(status || "todos");
    const busca = normalizarTexto(termoBusca);

    return chamadosCache.filter(chamado => {
        const statusOk = filtro === "todos" || normalizarTexto(chamado.status) === filtro;
        const campos = [chamado.nome, chamado.setor, chamado.categoria, chamado.descricao];
        const buscaOk = !busca || campos.some(campo => normalizarTexto(campo).includes(busca));
        return statusOk && buscaOk;
    });
}

async function salvarChamado(dados) {
    const { data: { user }, error: erroUsuario } = await supabaseClient.auth.getUser();
    if (erroUsuario || !user) throw new Error("Sua sessão expirou. Entre novamente.");

    let anexoPath = null;
    if (dados.arquivo) {
        const arquivo = dados.arquivo;
        const extensao = (arquivo.name.split(".").pop() || "arquivo").toLowerCase().replace(/[^a-z0-9]/g, "");
        anexoPath = `${user.id}/${crypto.randomUUID()}.${extensao}`;
        const { error: erroUpload } = await supabaseClient.storage
            .from("chamados-anexos")
            .upload(anexoPath, arquivo, { contentType: arquivo.type, upsert: false });
        if (erroUpload) throw erroUpload;
    }

    const registro = {
        usuario_id: user.id,
        titulo: dados.categoria,
        nome: dados.nome,
        setor: dados.setor,
        categoria: dados.categoria,
        prioridade: normalizarTexto(dados.prioridade),
        descricao: dados.descricao,
        status: "aberto",
        anexo_path: anexoPath
    };

    const { data, error } = await supabaseClient
        .from("chamados")
        .insert(registro)
        .select("id, usuario_id, titulo, descricao, categoria, prioridade, status, criado_em, nome, setor, anexo_path")
        .single();

    if (error) {
        if (anexoPath) {
            await supabaseClient.storage.from("chamados-anexos").remove([anexoPath]);
        }
        throw error;
    }

    const novoChamado = mapearChamado(data);
    chamadosCache.unshift(novoChamado);
    window.dispatchEvent(new CustomEvent("chamados:atualizados"));
    return novoChamado;
}

async function atualizarStatus(id, novoStatus) {
    if (!podeGerenciarChamados() || !STATUS_DISPONIVEIS.includes(novoStatus)) return false;

    const statusBanco = normalizarTexto(novoStatus);
    const { data, error } = await supabaseClient
        .from("chamados")
        .update({ status: statusBanco })
        .eq("id", id)
        .select("id, usuario_id, titulo, descricao, categoria, prioridade, status, criado_em, nome, setor, anexo_path")
        .single();

    if (error) throw error;
    const atualizado = mapearChamado(data);
    chamadosCache = chamadosCache.map(item => item.id === atualizado.id ? atualizado : item);
    window.dispatchEvent(new CustomEvent("chamados:atualizados"));
    return true;
}

async function obterUrlAnexo(caminho) {
    if (!caminho) return null;
    const { data, error } = await supabaseClient.storage
        .from("chamados-anexos")
        .createSignedUrl(caminho, 3600);
    if (error) {
        console.error("Erro ao abrir anexo:", error);
        return null;
    }
    return data.signedUrl;
}
