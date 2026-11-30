
// ==========================================
// SIDEBAR - GRUPO IMPÉRIO
// ==========================================

// ELEMENTOS
const dashboard = document.querySelector(".dashboard");
const sidebar = document.querySelector(".sidebar");
const botaoMenu = document.getElementById("btn-menu");


// ==========================================
// IDENTIDADE DA EMPRESA
// ==========================================

function atualizarNomeEmpresaSidebar() {

    const logoNome = document.querySelector(".logo h2");

    if (!logoNome) return;

    let nome = "Grupo Império";
    let logo = "";

    try {

        const dados = localStorage.getItem("grupoImperio_configuracoes");

        if (dados) {

            const configuracoes = JSON.parse(dados);

            nome = configuracoes.empresa?.nome || nome;
            logo = configuracoes.empresa?.logo || "";

        }

    } catch (erro) {

        console.error("Erro ao carregar dados da empresa:", erro);

    }

    // LIMPAR CONTEÚDO ORIGINAL
    logoNome.replaceChildren();

    // CRIAR IMAGEM
    const imagem = document.createElement("img");

    imagem.className = "logo-imagem-empresa";
    imagem.alt = "Logo da empresa";
    imagem.hidden = true;

    // CRIAR NOME
    const texto = document.createElement("span");

    texto.className = "logo-nome-empresa";
    texto.textContent = nome;

    // VALIDAR IMAGEM
    const imagemValida =
        typeof logo === "string" &&
        /^data:image\/(png|jpeg|webp);base64,/i.test(logo);

    if (imagemValida) {

        imagem.onerror = function () {
            imagem.hidden = true;
            imagem.removeAttribute("src");
        };

        imagem.src = logo;
        imagem.hidden = false;

    }

    logoNome.append(imagem, texto);

}


// ==========================================
// FUNDO DO MENU MOBILE
// ==========================================

let overlay = null;

if (dashboard && sidebar) {

    overlay = dashboard.querySelector(".sidebar-overlay");

    if (!overlay) {

        overlay = document.createElement("div");

        overlay.className = "sidebar-overlay";

        overlay.setAttribute("aria-hidden", "true");

        dashboard.appendChild(overlay);

    }

}


// ==========================================
// CONTROLE DO MENU
// ==========================================

function menuEhMobile() {

    return window.matchMedia("(max-width: 768px)").matches;

}


function atualizarEstadoMenu() {

    if (!sidebar || !botaoMenu) return;

    const menuAberto =
        !sidebar.classList.contains("sidebar-fechada");

    const mobile = menuEhMobile();

    botaoMenu.setAttribute("aria-expanded", menuAberto);

    botaoMenu.setAttribute(
        "aria-label",
        menuAberto ? "Fechar menu" : "Abrir menu"
    );

    if (dashboard) {

        dashboard.classList.toggle(
            "sidebar-recolhida",
            !menuAberto
        );

    }

    if (overlay) {

        const mostrarOverlay = mobile && menuAberto;

        overlay.classList.toggle("ativo", mostrarOverlay);

        overlay.setAttribute(
            "aria-hidden",
            String(!mostrarOverlay)
        );

    }

    document.body.classList.toggle(
        "menu-lateral-aberto",
        mobile && menuAberto
    );

}


function definirMenuAberto(aberto) {

    if (!sidebar) return;

    sidebar.classList.toggle("sidebar-fechada", !aberto);

    atualizarEstadoMenu();

}


// ==========================================
// CLIQUE NO BOTÃO
// ==========================================

if (botaoMenu && sidebar) {

    botaoMenu.addEventListener("click", function () {

        const menuAberto =
            !sidebar.classList.contains("sidebar-fechada");

        definirMenuAberto(!menuAberto);

    });

}


// ==========================================
// FECHAR AO CLICAR NO FUNDO
// ==========================================

if (overlay) {

    overlay.addEventListener("click", function () {

        definirMenuAberto(false);

    });

}


// ==========================================
// FECHAR COM ESC
// ==========================================

document.addEventListener("keydown", function (evento) {

    if (evento.key === "Escape" && menuEhMobile()) {

        definirMenuAberto(false);

    }

});


// ==========================================
// AJUSTAR MENU CONFORME A TELA
// ==========================================

function ajustarMenuResponsivo() {

    if (!sidebar) return;

    if (menuEhMobile()) {

        // CELULAR: COMEÇA FECHADO
        definirMenuAberto(false);

    } else {

        // COMPUTADOR: COMEÇA ABERTO
        definirMenuAberto(true);

    }

}

window.addEventListener("resize", ajustarMenuResponsivo);


// ==========================================
// INICIALIZAÇÃO
// ==========================================

atualizarNomeEmpresaSidebar();

ajustarMenuResponsivo();
