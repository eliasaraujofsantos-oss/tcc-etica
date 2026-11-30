
// ELEMENTOS DO HTML
const botaoNovo = document.getElementById("btn-novo-produto");
const botaoCancelar = document.getElementById("btn-cancelar-produto");
const formulario = document.getElementById("form-produto");
const tabela = document.getElementById("lista-produtos");
const campoPesquisa = document.getElementById("pesquisa");
const filtroCategoria = document.getElementById("categoria");
const filtroSituacao = document.getElementById("status-filtro");

// VARIÁVEL PARA ARMAZENAR O PRODUTO EM EDIÇÃO
let produtoEmEdicao = null;


// FORMATAR VALORES EM REAIS
function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}


// ATUALIZAR INDICADORES
function atualizarIndicadores() {

    // Buscar todos os produtos cadastrados
    const produtos = obterDados("produtos");

    // Total de produtos
    const totalProdutos = produtos.length;

    // Produtos ativos: estoque acima de 5 unidades
    const produtosAtivos = produtos.filter(function(produto) {
        return Number(produto.estoque) > 5;
    }).length;

    // Produtos com estoque baixo: entre 1 e 5 unidades
    const estoqueBaixo = produtos.filter(function(produto) {
        const quantidade = Number(produto.estoque);

        return quantidade > 0 && quantidade <= 5;
    }).length;

    // Calcular valor total do estoque
    const valorEstoque = produtos.reduce(function(total, produto) {

        const preco = Number(produto.preco) || 0;
        const quantidade = Number(produto.estoque) || 0;

        return total + (preco * quantidade);

    }, 0);

    // Atualizar os indicadores na tela
    document.getElementById("total-produtos").textContent = totalProdutos;

    document.getElementById("produtos-ativos").textContent = produtosAtivos;

    document.getElementById("valor-estoque").textContent =
        formatarMoeda(valorEstoque);

    document.getElementById("estoque-baixo").textContent = estoqueBaixo;
}


// APLICAR PESQUISA E FILTROS
function aplicarFiltros() {

    const termo = campoPesquisa.value.toLowerCase().trim();

    const categoria = filtroCategoria.value;

    const status = filtroSituacao.value;

    const produtos = obterDados("produtos");

    const produtosFiltrados = produtos.filter(function(produto) {

        const nomeCorresponde =
            produto.nome.toLowerCase().includes(termo) ||
            produto.codigo.toLowerCase().includes(termo);

        const categoriaNormalizada = produto.categoria
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

        const categoriaCorresponde =
            categoria === "" || categoriaNormalizada === categoria;

        const quantidade = Number(produto.estoque);

        let situacao = "ativo";

        if (quantidade === 0) {
            situacao = "inativo";
        } else if (quantidade <= 5) {
            situacao = "baixo";
        }

        const statusCorresponde =
            status === "" || situacao === status;

        return nomeCorresponde && categoriaCorresponde && statusCorresponde;

    });

    renderizarProdutos(produtosFiltrados);
}


// EVENTOS DOS FILTROS
campoPesquisa.addEventListener("input", aplicarFiltros);
filtroCategoria.addEventListener("change", aplicarFiltros);
filtroSituacao.addEventListener("change", aplicarFiltros);


// IDENTIFICAR CLIQUES NOS BOTÕES DA TABELA
tabela.addEventListener("click", function(event) {

    // EDITAR PRODUTO
    if (event.target.classList.contains("btn-editar")) {

        const id = event.target.dataset.id;

        const produtos = obterDados("produtos");

        const produtoSelecionado = produtos.find(function(produto) {
            return produto.id === id;
        });

        if (!produtoSelecionado) {
            alert("Produto não encontrado.");
            return;
        }

        produtoEmEdicao = id;

        document.getElementById("nome-produto").value =
            produtoSelecionado.nome;

        document.getElementById("categoria-produto").value =
            produtoSelecionado.categoria;

        document.getElementById("preco-produto").value =
            produtoSelecionado.preco;

        document.getElementById("estoque-produto").value =
            produtoSelecionado.estoque;

        formulario.hidden = false;

        formulario.querySelector("h2").textContent = "Editar produto";

        document.getElementById("nome-produto").focus();
    }


    // EXCLUIR PRODUTO
    if (event.target.classList.contains("btn-excluir")) {

        const id = event.target.dataset.id;

        const confirmar = confirm(
            "Tem certeza que deseja excluir este produto?"
        );

        if (!confirmar) {
            return;
        }

        excluirRegistro("produtos", id);

        aplicarFiltros();

        alert("Produto excluído com sucesso!");
    }

});


// ABRIR FORMULÁRIO DE NOVO PRODUTO
botaoNovo.addEventListener("click", function() {

    produtoEmEdicao = null;

    formulario.reset();

    formulario.querySelector("h2").textContent = "Cadastrar produto";

    formulario.hidden = false;

    document.getElementById("nome-produto").focus();

});


// FECHAR FORMULÁRIO
botaoCancelar.addEventListener("click", function() {

    formulario.reset();

    formulario.hidden = true;

    produtoEmEdicao = null;

    formulario.querySelector("h2").textContent = "Cadastrar produto";

});


// CADASTRAR OU ATUALIZAR PRODUTO
formulario.addEventListener("submit", function(event) {

    event.preventDefault();

    // Capturar valores do formulário
    const nome = document.getElementById("nome-produto").value.trim();

    const categoria = document.getElementById("categoria-produto").value;

    const preco = Number(document.getElementById("preco-produto").value);

    const estoque = Number(document.getElementById("estoque-produto").value);


    // Buscar produto existente, caso esteja em edição
    const produtoExistente = obterDados("produtos").find(function(produto) {
        return produto.id === produtoEmEdicao;
    });


    // Criar objeto do produto
    const produto = {

        id: produtoEmEdicao || crypto.randomUUID(),

        codigo: produtoExistente
            ? produtoExistente.codigo
            : "PRD" + Date.now(),

        nome: nome,

        categoria: categoria,

        preco: preco,

        estoque: estoque,

        ativo: true

    };


    // Salvar no LocalStorage
    if (produtoEmEdicao) {

        atualizarRegistro("produtos", produtoEmEdicao, produto);

    } else {

        adicionarRegistro("produtos", produto);

    }


    // Atualizar tabela e indicadores
    aplicarFiltros();

    alert(
        produtoEmEdicao
            ? "Produto atualizado com sucesso!"
            : "Produto cadastrado com sucesso!"
    );


    // Limpar e fechar formulário
    formulario.reset();

    formulario.hidden = true;

    produtoEmEdicao = null;

    formulario.querySelector("h2").textContent = "Cadastrar produto";

});


// EXIBIR PRODUTOS NA TABELA
function renderizarProdutos(produtos = obterDados("produtos")) {

    // Limpar tabela
    tabela.innerHTML = "";

    // Atualizar indicadores usando TODOS os produtos cadastrados
    atualizarIndicadores();


    // Verificar se existem produtos
    if (produtos.length === 0) {

        tabela.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 25px;">
                    Nenhum produto encontrado.
                </td>
            </tr>
        `;

        return;
    }


    // Percorrer produtos
    produtos.forEach(function(produto) {

        const quantidade = Number(produto.estoque);
        const preco = Number(produto.preco);

        // Definir situação do produto
        let situacao = "Ativo";
        let classe = "active-status";

        if (quantidade === 0) {

            situacao = "Inativo";
            classe = "inactive-status";

        } else if (quantidade <= 5) {

            situacao = "Estoque baixo";
            classe = "low-status";

        }


        // Criar linha da tabela
        tabela.innerHTML += `
            <tr>
                <td>${produto.codigo}</td>

                <td>
                    <strong>${produto.nome}</strong>
                </td>

                <td>${produto.categoria}</td>

                <td>${formatarMoeda(preco)}</td>

                <td>${quantidade} unidades</td>

                <td>
                    <span class="status ${classe}">
                        ${situacao}
                    </span>
                </td>

                <td>
                    <button
                        type="button"
                        class="btn-action btn-editar"
                        data-id="${produto.id}">
                        Editar
                    </button>

                    <button
                        type="button"
                        class="btn-action btn-excluir"
                        data-id="${produto.id}">
                        Excluir
                    </button>
                </td>
            </tr>
        `;

    });

}


// CARREGAR PRODUTOS AO ABRIR A PÁGINA
renderizarProdutos();
