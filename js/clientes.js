
// ==========================================
// 1. ELEMENTOS DO HTML
// ==========================================

const botaoNovo = document.getElementById("btn-novo-cliente");
const botaoCancelar = document.getElementById("btn-cancelar-cliente");

const formulario = document.getElementById("form-cliente");

const campoNome = document.getElementById("nome-cliente");
const campoEmail = document.getElementById("email-cliente");
const campoTelefone = document.getElementById("telefone-cliente");
const campoStatus = document.getElementById("situacao-cliente");

const campoPesquisa = document.getElementById("pesquisa-cliente");
const filtroStatus = document.getElementById("status-cliente");

const tabela = document.getElementById("lista-clientes");

const totalClientes = document.getElementById("total-clientes");
const clientesAtivos = document.getElementById("clientes-ativos");
const clientesInativos = document.getElementById("clientes-inativos");

const resumoClientes = document.getElementById("resumo-clientes");

const tituloFormulario = formulario.querySelector("h2");
const botaoSalvar = formulario.querySelector('button[type="submit"]');


// ==========================================
// 2. DADOS INICIAIS
// ==========================================

const clientesIniciais = [
    {
        codigo: "CLI001",
        nome: "João Silva",
        email: "joao@email.com",
        telefone: "(75) 99999-1111",
        status: "ativo"
    },
    {
        codigo: "CLI002",
        nome: "Maria Santos",
        email: "maria@email.com",
        telefone: "(75) 99999-2222",
        status: "inativo"
    },
    {
        codigo: "CLI003",
        nome: "Pedro Oliveira",
        email: "pedro@email.com",
        telefone: "(75) 99999-3333",
        status: "ativo"
    }
];


// ==========================================
// 3. CONTROLE DE EDIÇÃO
// ==========================================

// Guarda o código do cliente que está sendo editado.
// Se estiver vazio, significa que estamos cadastrando.

let codigoEditando = null;


// ==========================================
// 4. INICIALIZAR LOCALSTORAGE
// ==========================================

function obterDados(chave) {

    const dados = localStorage.getItem(chave);

    if (dados === null) {

        localStorage.setItem(chave, JSON.stringify(clientesIniciais));

        return clientesIniciais;

    }

    try {

        const dadosConvertidos = JSON.parse(dados);

        if (Array.isArray(dadosConvertidos)) {
            return dadosConvertidos;
        }

    } catch (erro) {

        console.error("Erro ao recuperar clientes:", erro);

    }

    localStorage.setItem(chave, JSON.stringify(clientesIniciais));

    return clientesIniciais;

}


// ==========================================
// 5. SALVAR DADOS
// ==========================================

function salvarDados(chave, dados) {

    localStorage.setItem(chave, JSON.stringify(dados));

}


// ==========================================
// 6. GERAR CÓDIGO AUTOMÁTICO
// ==========================================

function gerarCodigo() {

    const clientes = obterDados("clientes");

    let maiorNumero = 0;

    clientes.forEach(function(cliente) {

        const numero = Number(cliente.codigo.replace("CLI", ""));

        if (numero > maiorNumero) {
            maiorNumero = numero;
        }

    });

    return "CLI" + String(maiorNumero + 1).padStart(3, "0");

}


// ==========================================
// 7. ATUALIZAR INDICADORES
// ==========================================

function atualizarIndicadores() {

    const clientes = obterDados("clientes");

    const total = clientes.length;

    const ativos = clientes.filter(function(cliente) {
        return cliente.status === "ativo";
    }).length;

    const inativos = clientes.filter(function(cliente) {
        return cliente.status === "inativo";
    }).length;

    totalClientes.textContent = total;

    clientesAtivos.textContent = ativos;

    clientesInativos.textContent = inativos;

}


// ==========================================
// 8. EXIBIR CLIENTES NA TABELA
// ==========================================

function exibirClientes(lista) {

    tabela.innerHTML = "";

    if (lista.length === 0) {

        const linha = document.createElement("tr");

        const celula = document.createElement("td");

        celula.colSpan = 6;
        celula.textContent = "Nenhum cliente encontrado.";

        linha.appendChild(celula);

        tabela.appendChild(linha);

    }

    lista.forEach(function(cliente) {

        const linha = document.createElement("tr");

        const codigo = document.createElement("td");
        codigo.textContent = cliente.codigo;

        const nome = document.createElement("td");
        nome.textContent = cliente.nome;

        const email = document.createElement("td");
        email.textContent = cliente.email;

        const telefone = document.createElement("td");
        telefone.textContent = cliente.telefone;

        const status = document.createElement("td");

        const etiqueta = document.createElement("span");

        etiqueta.classList.add("status");

        if (cliente.status === "ativo") {

            etiqueta.classList.add("active-status");
            etiqueta.textContent = "Ativo";

        } else {

            etiqueta.classList.add("inactive-status");
            etiqueta.textContent = "Inativo";

        }

        status.appendChild(etiqueta);

        const acoes = document.createElement("td");

        const botaoEditar = document.createElement("button");

        botaoEditar.type = "button";
        botaoEditar.classList.add("btn-action");
        botaoEditar.textContent = "Editar";
        botaoEditar.dataset.acao = "editar";
        botaoEditar.dataset.codigo = cliente.codigo;

        const botaoExcluir = document.createElement("button");

        botaoExcluir.type = "button";
        botaoExcluir.classList.add("btn-action");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.dataset.acao = "excluir";
        botaoExcluir.dataset.codigo = cliente.codigo;

        acoes.appendChild(botaoEditar);
        acoes.appendChild(botaoExcluir);

        linha.appendChild(codigo);
        linha.appendChild(nome);
        linha.appendChild(email);
        linha.appendChild(telefone);
        linha.appendChild(status);
        linha.appendChild(acoes);

        tabela.appendChild(linha);

    });

    const totalCadastrado = obterDados("clientes").length;

    resumoClientes.textContent =
        `Exibindo ${lista.length} de ${totalCadastrado} clientes`;

}


// ==========================================
// 9. APLICAR PESQUISA E FILTROS
// ==========================================

function aplicarFiltros() {

    const termo = campoPesquisa.value.toLowerCase().trim();

    const statusSelecionado = filtroStatus.value;

    const clientes = obterDados("clientes");

    const clientesFiltrados = clientes.filter(function(cliente) {

        const nomeCorresponde =
            cliente.nome.toLowerCase().includes(termo);

        const emailCorresponde =
            cliente.email.toLowerCase().includes(termo);

        const pesquisaCorresponde =
            nomeCorresponde || emailCorresponde;

        const statusCorresponde =
            statusSelecionado === "" ||
            cliente.status === statusSelecionado;

        return pesquisaCorresponde && statusCorresponde;

    });

    exibirClientes(clientesFiltrados);

}


// ==========================================
// 10. ABRIR FORMULÁRIO
// ==========================================

function abrirFormulario() {

    formulario.hidden = false;

    tituloFormulario.textContent = "Cadastrar cliente";

    botaoSalvar.textContent = "Salvar cliente";

    codigoEditando = null;

    formulario.reset();

    campoNome.focus();

}


// ==========================================
// 11. FECHAR FORMULÁRIO
// ==========================================

function fecharFormulario() {

    formulario.hidden = true;

    formulario.reset();

    codigoEditando = null;

    tituloFormulario.textContent = "Cadastrar cliente";

    botaoSalvar.textContent = "Salvar cliente";

}


// ==========================================
// 12. CADASTRAR CLIENTE
// ==========================================

function cadastrarCliente() {

    const clientes = obterDados("clientes");

    const nome = campoNome.value.trim();

    const email = campoEmail.value.trim().toLowerCase();

    const telefone = campoTelefone.value.trim();

    const status = campoStatus.value;

    // Verificar se o e-mail já existe.

    const emailExistente = clientes.some(function(cliente) {

        return cliente.email.toLowerCase() === email;

    });

    if (emailExistente) {

        alert("Já existe um cliente cadastrado com esse e-mail.");

        campoEmail.focus();

        return;

    }

    // Criar objeto do novo cliente.

    const novoCliente = {

        codigo: gerarCodigo(),

        nome: nome,

        email: email,

        telefone: telefone,

        status: status

    };

    // Adicionar cliente à lista.

    clientes.push(novoCliente);

    salvarDados("clientes", clientes);

    atualizarIndicadores();

    aplicarFiltros();

    fecharFormulario();

    alert("Cliente cadastrado com sucesso!");

}


// ==========================================
// 13. EDITAR CLIENTE
// ==========================================

function editarCliente(codigo) {

    const clientes = obterDados("clientes");

    const cliente = clientes.find(function(cliente) {

        return cliente.codigo === codigo;

    });

    if (!cliente) return;

    codigoEditando = codigo;

    campoNome.value = cliente.nome;

    campoEmail.value = cliente.email;

    campoTelefone.value = cliente.telefone;

    campoStatus.value = cliente.status;

    tituloFormulario.textContent = "Editar cliente";

    botaoSalvar.textContent = "Salvar alterações";

    formulario.hidden = false;

    campoNome.focus();

}


// ==========================================
// 14. ATUALIZAR CLIENTE
// ==========================================

function atualizarCliente() {

    const clientes = obterDados("clientes");

    const indice = clientes.findIndex(function(cliente) {

        return cliente.codigo === codigoEditando;

    });

    if (indice === -1) return;

    const nome = campoNome.value.trim();

    const email = campoEmail.value.trim().toLowerCase();

    const telefone = campoTelefone.value.trim();

    const status = campoStatus.value;

    // Verificar se o e-mail pertence a outro cliente.

    const emailExistente = clientes.some(function(cliente) {

        return cliente.email.toLowerCase() === email &&
            cliente.codigo !== codigoEditando;

    });

    if (emailExistente) {

        alert("Esse e-mail já pertence a outro cliente.");

        campoEmail.focus();

        return;

    }

    // Atualizar informações do cliente.

    clientes[indice] = {

        ...clientes[indice],

        nome: nome,

        email: email,

        telefone: telefone,

        status: status

    };

    salvarDados("clientes", clientes);

    atualizarIndicadores();

    aplicarFiltros();

    fecharFormulario();

    alert("Cliente atualizado com sucesso!");

}


// ==========================================
// 15. EXCLUIR CLIENTE
// ==========================================

function excluirCliente(codigo) {

    const clientes = obterDados("clientes");

    const cliente = clientes.find(function(cliente) {

        return cliente.codigo === codigo;

    });

    if (!cliente) return;

    const confirmar = confirm(
        `Deseja realmente excluir o cliente ${cliente.nome}?`
    );

    if (!confirmar) return;

    const clientesAtualizados = clientes.filter(function(cliente) {

        return cliente.codigo !== codigo;

    });

    salvarDados("clientes", clientesAtualizados);

    atualizarIndicadores();

    aplicarFiltros();

    alert("Cliente excluído com sucesso!");

}


// ==========================================
// 16. EVENTO DO BOTÃO NOVO CLIENTE
// ==========================================

botaoNovo.addEventListener("click", function() {

    abrirFormulario();

});


// ==========================================
// 17. EVENTO DO BOTÃO CANCELAR
// ==========================================

botaoCancelar.addEventListener("click", function() {

    fecharFormulario();

});


// ==========================================
// 18. EVENTO DE ENVIO DO FORMULÁRIO
// ==========================================

formulario.addEventListener("submit", function(evento) {

    evento.preventDefault();

    // Verificar se os campos são válidos.

    if (!formulario.reportValidity()) {
        return;
    }

    if (codigoEditando === null) {

        cadastrarCliente();

    } else {

        atualizarCliente();

    }

});


// ==========================================
// 19. EVENTOS DA PESQUISA E DOS FILTROS
// ==========================================

campoPesquisa.addEventListener("input", function() {

    aplicarFiltros();

});

filtroStatus.addEventListener("change", function() {

    aplicarFiltros();

});


// ==========================================
// 20. EVENTOS DOS BOTÕES DA TABELA
// ==========================================

tabela.addEventListener("click", function(evento) {

    const botao = evento.target.closest("button[data-acao]");

    if (!botao) return;

    const codigo = botao.dataset.codigo;

    const acao = botao.dataset.acao;

    if (acao === "editar") {

        editarCliente(codigo);

    }

    if (acao === "excluir") {

        excluirCliente(codigo);

    }

});


// ==========================================
// 21. INICIALIZAÇÃO DO SISTEMA
// ==========================================

atualizarIndicadores();

aplicarFiltros();
