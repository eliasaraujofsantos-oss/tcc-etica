
// ==========================================
// CONFIGURAÇÕES - GRUPO IMPÉRIO
// ==========================================

// ELEMENTOS DA EMPRESA
const nomeEmpresa = document.getElementById("company-name");
const emailEmpresa = document.getElementById("company-email");
const telefoneEmpresa = document.getElementById("company-phone");
const cnpjEmpresa = document.getElementById("company-document");

// LOGO DA EMPRESA
const inputLogoEmpresa = document.getElementById("company-logo-input");
const imagemLogoEmpresa = document.getElementById("company-logo-image");
const placeholderLogo = document.getElementById("company-logo-placeholder");
const botaoRemoverLogo = document.getElementById("btn-remover-logo");

// PREFERÊNCIAS
const notificacaoEstoque = document.getElementById("notificacao-estoque");
const notificacaoVendas = document.getElementById("notificacao-vendas");
const relatoriosAutomaticos = document.getElementById("relatorios-automaticos");

// SEGURANÇA
const senhaAtual = document.getElementById("current-password");
const novaSenha = document.getElementById("new-password");
const confirmarSenha = document.getElementById("confirm-password");

// BOTÕES
const botaoSalvar = document.getElementById("btn-salvar-configuracoes");
const botaoCancelar = document.getElementById("btn-cancelar-configuracoes");

// VARIÁVEL DA LOGO SELECIONADA
let logoSelecionada = "";

// TAMANHO MÁXIMO DA IMAGEM: 1 MB
const TAMANHO_MAXIMO_LOGO = 1024 * 1024;


// ==========================================
// VALORES PADRÃO
// ==========================================

const configuracoesPadrao = {
    empresa: {
        nome: "Grupo Império",
        email: "",
        telefone: "",
        cnpj: "",
        logo: ""
    },

    preferencias: {
        notificacaoEstoque: true,
        notificacaoVendas: true,
        relatoriosAutomaticos: false
    }
};


// ==========================================
// OBTER CONFIGURAÇÕES SALVAS
// ==========================================

function obterConfiguracoes() {

    const dados = obterDados("configuracoes");

    if (!dados || Array.isArray(dados)) {
        return configuracoesPadrao;
    }

    return {
        empresa: {
            ...configuracoesPadrao.empresa,
            ...(dados.empresa || {})
        },

        preferencias: {
            ...configuracoesPadrao.preferencias,
            ...(dados.preferencias || {})
        }
    };
}


// ==========================================
// ATUALIZAR PRÉVIA DA LOGO
// ==========================================

function atualizarPreviaLogo(logo) {

    if (!imagemLogoEmpresa || !placeholderLogo || !botaoRemoverLogo) {
        return;
    }

    if (logo) {

        imagemLogoEmpresa.src = logo;
        imagemLogoEmpresa.hidden = false;

        placeholderLogo.hidden = true;

        botaoRemoverLogo.hidden = false;

    } else {

        imagemLogoEmpresa.removeAttribute("src");
        imagemLogoEmpresa.hidden = true;

        placeholderLogo.hidden = false;

        botaoRemoverLogo.hidden = true;
    }
}


// ==========================================
// SELECIONAR LOGO DA EMPRESA
// ==========================================

if (inputLogoEmpresa) {

    inputLogoEmpresa.addEventListener("change", function () {

        const arquivo = this.files[0];

        if (!arquivo) return;

        // FORMATOS PERMITIDOS
        const formatosPermitidos = [
            "image/png",
            "image/jpeg",
            "image/webp"
        ];

        if (!formatosPermitidos.includes(arquivo.type)) {

            alert("Formato inválido! Selecione uma imagem PNG, JPG ou WEBP.");

            this.value = "";
            return;
        }

        // VALIDAR TAMANHO
        if (arquivo.size > TAMANHO_MAXIMO_LOGO) {

            alert("A imagem deve ter no máximo 1 MB.");

            this.value = "";
            return;
        }

        // LER IMAGEM
        const leitor = new FileReader();

        leitor.onload = function () {

            if (typeof leitor.result !== "string") {
                alert("Não foi possível carregar a imagem.");
                return;
            }

            logoSelecionada = leitor.result;

            atualizarPreviaLogo(logoSelecionada);
        };

        leitor.onerror = function () {

            alert("Ocorreu um erro ao carregar a imagem.");

            inputLogoEmpresa.value = "";
        };

        leitor.readAsDataURL(arquivo);

    });

}


// ==========================================
// REMOVER LOGO DA EMPRESA
// ==========================================

if (botaoRemoverLogo) {

    botaoRemoverLogo.addEventListener("click", function () {

        logoSelecionada = "";

        atualizarPreviaLogo("");

        inputLogoEmpresa.value = "";

    });

}


// ==========================================
// CARREGAR DADOS NOS CAMPOS
// ==========================================

function carregarConfiguracoes() {

    const configuracoes = obterConfiguracoes();

    // DADOS DA EMPRESA
    nomeEmpresa.value = configuracoes.empresa.nome;
    emailEmpresa.value = configuracoes.empresa.email;
    telefoneEmpresa.value = configuracoes.empresa.telefone;
    cnpjEmpresa.value = configuracoes.empresa.cnpj;

    // LOGO DA EMPRESA
    logoSelecionada = configuracoes.empresa.logo || "";

    atualizarPreviaLogo(logoSelecionada);

    if (inputLogoEmpresa) {
        inputLogoEmpresa.value = "";
    }

    // PREFERÊNCIAS
    notificacaoEstoque.checked =
        configuracoes.preferencias.notificacaoEstoque;

    notificacaoVendas.checked =
        configuracoes.preferencias.notificacaoVendas;

    relatoriosAutomaticos.checked =
        configuracoes.preferencias.relatoriosAutomaticos;

    limparCamposSenha();
}


// ==========================================
// LIMPAR CAMPOS DE SENHA
// ==========================================

function limparCamposSenha() {

    senhaAtual.value = "";
    novaSenha.value = "";
    confirmarSenha.value = "";

}


// ==========================================
// VALIDAR DADOS
// ==========================================

function validarConfiguracoes() {

    if (!nomeEmpresa.value.trim()) {

        alert("Informe o nome da empresa.");

        nomeEmpresa.focus();

        return false;
    }

    if (
        emailEmpresa.value.trim() &&
        !emailEmpresa.validity.valid
    ) {

        alert("Informe um endereço de e-mail válido.");

        emailEmpresa.focus();

        return false;
    }

    return true;
}


// ==========================================
// SALVAR CONFIGURAÇÕES
// ==========================================

function salvarConfiguracoes() {

    if (!validarConfiguracoes()) return;

    const configuracoes = {

        empresa: {

            nome: nomeEmpresa.value.trim(),

            email: emailEmpresa.value.trim(),

            telefone: telefoneEmpresa.value.trim(),

            cnpj: cnpjEmpresa.value.trim(),

            logo: logoSelecionada

        },

        preferencias: {

            notificacaoEstoque: notificacaoEstoque.checked,

            notificacaoVendas: notificacaoVendas.checked,

            relatoriosAutomaticos: relatoriosAutomaticos.checked

        }

    };

    try {

        salvarDados("configuracoes", configuracoes);

    } catch (erro) {

        console.error("Erro ao salvar configurações:", erro);

        alert("Não foi possível salvar. Verifique o espaço disponível no armazenamento.");

        return;
    }

    const tentouAlterarSenha =
        senhaAtual.value.trim() !== "" ||
        novaSenha.value.trim() !== "" ||
        confirmarSenha.value.trim() !== "";

    limparCamposSenha();

    if (tentouAlterarSenha) {

        alert(
            "As configurações foram salvas. " +
            "A alteração de senha ainda não está disponível, " +
            "pois o sistema precisa de autenticação segura."
        );

    } else {

        alert("Configurações salvas com sucesso!");

    }

}


// ==========================================
// CANCELAR ALTERAÇÕES
// ==========================================

function cancelarConfiguracoes() {

    carregarConfiguracoes();

    alert("Alterações descartadas.");

}


// ==========================================
// EVENTOS DOS BOTÕES
// ==========================================

if (botaoSalvar) {

    botaoSalvar.addEventListener("click", salvarConfiguracoes);

}

if (botaoCancelar) {

    botaoCancelar.addEventListener("click", cancelarConfiguracoes);

}


// ==========================================
// INICIALIZAÇÃO
// ==========================================

carregarConfiguracoes();
