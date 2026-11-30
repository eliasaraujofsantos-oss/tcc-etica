
// ==========================================
// ELEMENTOS DO HTML
// ==========================================

const botaoEntrada = document.getElementById("btn-entrada");
const botaoSaida = document.getElementById("btn-saida");
const botaoCancelar = document.getElementById("btn-cancelar-movimentacao");

const painelMovimentacao = document.getElementById("painel-movimentacao");
const formulario = document.getElementById("form-movimentacao");

const campoTipo = document.getElementById("tipo-movimentacao");
const campoProduto = document.getElementById("produto-movimentacao");
const campoQuantidade = document.getElementById("quantidade-movimentacao");
const campoObservacao = document.getElementById("observacao-movimentacao");

const campoPesquisa = document.getElementById("search");
const filtroCategoria = document.getElementById("category");
const filtroSituacao = document.getElementById("stock-status");

const tabelaEstoque = document.getElementById("lista-estoque");
const tabelaMovimentacoes = document.getElementById("lista-movimentacoes");

const contadorProdutos = document.getElementById("contador-produtos");

// ==========================================
// CONFIGURAÇÕES
// ==========================================

const LIMITE_ESTOQUE_BAIXO = 5;

let tipoSelecionado = "";

// ==========================================
// FUNÇÕES AUXILIARES
// ==========================================

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function normalizarTexto(texto) {
    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

function obterProdutosAtivos() {
    return obterDados("produtos").filter(function(produto) {
        return produto.ativo !== false;
    });
}

function obterSituacao(quantidade) {
    if (quantidade <= 0) {
        return {
            nome: "Esgotado",
            classe: "cancelled",
            valor: "empty"
        };
    }

    if (quantidade <= LIMITE_ESTOQUE_BAIXO) {
        return {
            nome: "Estoque baixo",
            classe: "pending",
            valor: "low"
        };
    }

    return {
        nome: "Disponível",
        classe: "completed",
        valor: "available"
    };
}

function obterDataLocal() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function formatarData(data) {
    if (!data) return "-";

    const partes = data.split("-");

    if (partes.length !== 3) return data;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// ==========================================
// INDICADORES
// ==========================================

function atualizarIndicadores() {
    const produtos = obterProdutosAtivos();

    const totalProdutos = produtos.length;

    const totalUnidades = produtos.reduce(function(total, produto) {
        return total + Math.max(0, Number(produto.estoque) || 0);
    }, 0);

    const produtosBaixos = produtos.filter(function(produto) {
        const quantidade = Number(produto.estoque) || 0;

        return quantidade > 0 && quantidade <= LIMITE_ESTOQUE_BAIXO;
    }).length;

    const produtosEsgotados = produtos.filter(function(produto) {
        return (Number(produto.estoque) || 0) <= 0;
    }).length;

    document.getElementById("total-produtos").textContent = totalProdutos;
    document.getElementById("total-unidades").textContent = totalUnidades;
    document.getElementById("estoque-baixo").textContent = produtosBaixos;
    document.getElementById("produtos-esgotados").textContent = produtosEsgotados;
}

// ==========================================
// CARREGAR PRODUTOS NO FORMULÁRIO
// ==========================================

function carregarProdutosFormulario() {
    const produtos = obterProdutosAtivos();

    campoProduto.innerHTML = '<option value="">Selecione um produto</option>';

    produtos.forEach(function(produto) {
        const option = document.createElement("option");

        option.value = produto.id;
        option.textContent =
            `${produto.nome} - Estoque: ${Number(produto.estoque) || 0}`;

        campoProduto.appendChild(option);
    });
}

// ==========================================
// CARREGAR CATEGORIAS NO FILTRO
// ==========================================

function carregarCategorias() {
    const produtos = obterProdutosAtivos();

    const categorias = [...new Set(
        produtos
            .map(produto => produto.categoria)
            .filter(Boolean)
    )];

    filtroCategoria.innerHTML = '<option value="">Todas</option>';

    categorias.forEach(function(categoria) {
        const option = document.createElement("option");

        option.value = categoria;
        option.textContent = categoria;

        filtroCategoria.appendChild(option);
    });
}

// ==========================================
// RENDERIZAR TABELA DE ESTOQUE
// ==========================================

function renderizarEstoque() {
    const produtos = obterProdutosAtivos();

    const termo = normalizarTexto(campoPesquisa.value);
    const categoria = filtroCategoria.value;
    const situacaoFiltro = filtroSituacao.value;

    const produtosFiltrados = produtos.filter(function(produto) {
        const nome = normalizarTexto(produto.nome);
        const codigo = normalizarTexto(produto.codigo);

        const correspondePesquisa =
            nome.includes(termo) || codigo.includes(termo);

        const correspondeCategoria =
            categoria === "" || produto.categoria === categoria;

        const situacao = obterSituacao(Number(produto.estoque) || 0);

        const correspondeSituacao =
            situacaoFiltro === "" || situacao.valor === situacaoFiltro;

        return (
            correspondePesquisa &&
            correspondeCategoria &&
            correspondeSituacao
        );
    });

    tabelaEstoque.innerHTML = "";

    contadorProdutos.textContent =
        `${produtosFiltrados.length} produtos`;

    if (produtosFiltrados.length === 0) {
        tabelaEstoque.innerHTML = `
            <tr>
                <td colspan="6">Nenhum produto encontrado.</td>
            </tr>
        `;

        return;
    }

    produtosFiltrados.forEach(function(produto) {
        const quantidade = Number(produto.estoque) || 0;
        const situacao = obterSituacao(quantidade);

        const linha = document.createElement("tr");

        const codigo = document.createElement("td");
        codigo.textContent = produto.codigo || "-";

        const nome = document.createElement("td");
        nome.textContent = produto.nome || "-";

        const categoria = document.createElement("td");
        categoria.textContent = produto.categoria || "-";

        const estoque = document.createElement("td");
        estoque.textContent = `${quantidade} unidades`;

        const preco = document.createElement("td");
        preco.textContent = formatarMoeda(produto.preco);

        const status = document.createElement("td");

        const etiqueta = document.createElement("span");
        etiqueta.className = `status ${situacao.classe}`;
        etiqueta.textContent = situacao.nome;

        status.appendChild(etiqueta);

        linha.append(
            codigo,
            nome,
            categoria,
            estoque,
            preco,
            status
        );

        tabelaEstoque.appendChild(linha);
    });
}

// ==========================================
// RENDERIZAR HISTÓRICO
// ==========================================

function renderizarMovimentacoes() {
    const movimentacoes = obterDados("movimentacoes");

    tabelaMovimentacoes.innerHTML = "";

    const ordenadas = movimentacoes.slice().reverse();

    if (ordenadas.length === 0) {
        tabelaMovimentacoes.innerHTML = `
            <tr>
                <td colspan="5">Nenhuma movimentação registrada.</td>
            </tr>
        `;

        return;
    }

    ordenadas.forEach(function(movimentacao) {
        const linha = document.createElement("tr");

        const data = document.createElement("td");
        data.textContent = formatarData(movimentacao.data);

        const produto = document.createElement("td");
        produto.textContent = movimentacao.produtoNome;

        const tipo = document.createElement("td");
        tipo.textContent =
            movimentacao.tipo === "entrada" ? "Entrada" : "Saída";

        const quantidade = document.createElement("td");
        quantidade.textContent = `${movimentacao.quantidade} unidades`;

        const observacao = document.createElement("td");
        observacao.textContent = movimentacao.observacao || "-";

        linha.append(data, produto, tipo, quantidade, observacao);

        tabelaMovimentacoes.appendChild(linha);
    });
}

// ==========================================
// ATUALIZAR TELA
// ==========================================

function atualizarTela() {
    atualizarIndicadores();
    carregarProdutosFormulario();
    carregarCategorias();
    renderizarEstoque();
    renderizarMovimentacoes();
}

// ==========================================
// ABRIR FORMULÁRIO
// ==========================================

function abrirFormulario(tipo) {
    tipoSelecionado = tipo;

    painelMovimentacao.hidden = false;

    campoTipo.value = tipo;

    document.getElementById("titulo-movimentacao").textContent =
        tipo === "entrada"
            ? "Registrar entrada de produtos"
            : "Registrar saída de produtos";

    carregarProdutosFormulario();

    campoQuantidade.value = 1;
    campoObservacao.value = "";

    painelMovimentacao.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// FECHAR FORMULÁRIO
// ==========================================

function fecharFormulario() {
    formulario.reset();
    painelMovimentacao.hidden = true;
    tipoSelecionado = "";
}

// ==========================================
// REGISTRAR MOVIMENTAÇÃO
// ==========================================

function registrarMovimentacao(evento) {
    evento.preventDefault();

    const tipo = campoTipo.value;
    const produtoId = campoProduto.value;
    const quantidade = Number(campoQuantidade.value);
    const observacao = campoObservacao.value.trim();

    if (!tipo || !produtoId || !Number.isInteger(quantidade) || quantidade <= 0) {
        alert("Preencha todos os campos corretamente.");
        return;
    }

    const produtos = obterDados("produtos");

    const produto = produtos.find(function(item) {
        return item.id === produtoId;
    });

    if (!produto) {
        alert("Produto não encontrado.");
        return;
    }

    const estoqueAtual = Number(produto.estoque) || 0;

    let novoEstoque;

    if (tipo === "entrada") {
        novoEstoque = estoqueAtual + quantidade;
    } else {
        if (quantidade > estoqueAtual) {
            alert(
                `Estoque insuficiente. Quantidade disponível: ${estoqueAtual}.`
            );
            return;
        }

        novoEstoque = estoqueAtual - quantidade;
    }

    const atualizado = atualizarRegistro("produtos", produto.id, {
        estoque: novoEstoque
    });

    if (atualizado === false) {
        alert("Não foi possível atualizar o estoque do produto.");
        return;
    }

    const movimentacao = {
        id: crypto.randomUUID(),
        produtoId: produto.id,
        produtoCodigo: produto.codigo,
        produtoNome: produto.nome,
        tipo: tipo,
        quantidade: quantidade,
        estoqueAnterior: estoqueAtual,
        estoqueAtual: novoEstoque,
        observacao: observacao,
        data: obterDataLocal(),
        dataHora: new Date().toISOString()
    };

    adicionarRegistro("movimentacoes", movimentacao);

    alert(
        tipo === "entrada"
            ? "Entrada registrada com sucesso!"
            : "Saída registrada com sucesso!"
    );

    fecharFormulario();
    atualizarTela();
}

// ==========================================
// EVENTOS
// ==========================================

botaoEntrada.addEventListener("click", function() {
    abrirFormulario("entrada");
});

botaoSaida.addEventListener("click", function() {
    abrirFormulario("saida");
});

botaoCancelar.addEventListener("click", fecharFormulario);

formulario.addEventListener("submit", registrarMovimentacao);

campoTipo.addEventListener("change", function() {
    tipoSelecionado = campoTipo.value;
});

campoPesquisa.addEventListener("input", renderizarEstoque);

filtroCategoria.addEventListener("change", renderizarEstoque);

filtroSituacao.addEventListener("change", renderizarEstoque);

document.getElementById("btn-filtrar-estoque")
    .addEventListener("click", renderizarEstoque);

// ==========================================
// INICIALIZAÇÃO
// ==========================================

atualizarTela();
