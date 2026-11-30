
// ==========================================
// 1. ELEMENTOS DO HTML
// ==========================================

const botaoNovaVenda = document.getElementById("btn-nova-venda");
const botaoCancelarVenda = document.getElementById("btn-cancelar-venda");
const botaoAdicionarItem = document.getElementById("btn-adicionar-item");
const botaoFiltrarVendas = document.getElementById("btn-filtrar-vendas");
const botaoExportarVendas = document.getElementById("btn-exportar-vendas");

const formularioVenda = document.getElementById("formulario-venda");
const formulario = document.getElementById("form-venda");

const campoCliente = document.getElementById("cliente-venda");
const campoProduto = document.getElementById("produto-venda");
const campoQuantidade = document.getElementById("quantidade-venda");
const campoPagamento = document.getElementById("pagamento-venda");
const campoSituacao = document.getElementById("situacao-venda");

const tabelaItens = document.getElementById("itens-venda");
const tabelaVendas = document.getElementById("lista-vendas");

const campoPesquisa = document.getElementById("pesquisa-venda");
const campoData = document.getElementById("data-venda");
const filtroStatus = document.getElementById("status-filtro-venda");

const totalVenda = document.getElementById("total-venda");

const indicadorHoje = document.getElementById("vendas-hoje");
const indicadorMes = document.getElementById("vendas-mes");
const indicadorTotal = document.getElementById("total-vendas");
const indicadorPendentes = document.getElementById("vendas-pendentes");

let itensSelecionados = [];


// ==========================================
// 2. FUNÇÕES AUXILIARES
// ==========================================

function formatarMoeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function obterDataLocal() {
    const agora = new Date();

    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function gerarCodigoVenda() {
    const vendas = obterDados("vendas");

    let maiorNumero = 0;

    vendas.forEach(function(venda) {
        const numero = Number(
            String(venda.codigo || "").replace("VEN", "")
        );

        if (numero > maiorNumero) {
            maiorNumero = numero;
        }
    });

    return "VEN" + String(maiorNumero + 1).padStart(3, "0");
}

function calcularTotal() {
    return itensSelecionados.reduce(function(total, item) {
        return total + item.subtotal;
    }, 0);
}


// ==========================================
// 3. CARREGAR CLIENTES
// ==========================================

function carregarClientes() {
    const clientes = obterDados("clientes");

    campoCliente.innerHTML = `
        <option value="">Selecione um cliente</option>
    `;

    const clientesAtivos = clientes.filter(function(cliente) {
        return cliente.status === "ativo";
    });

    clientesAtivos.forEach(function(cliente) {
        const opcao = document.createElement("option");

        opcao.value = cliente.codigo;
        opcao.textContent = `${cliente.nome} - ${cliente.codigo}`;

        campoCliente.appendChild(opcao);
    });
}


// ==========================================
// 4. CARREGAR PRODUTOS
// ==========================================

function carregarProdutos() {
    const produtos = obterDados("produtos");

    campoProduto.innerHTML = `
        <option value="">Selecione um produto</option>
    `;

    const produtosDisponiveis = produtos.filter(function(produto) {
        return Number(produto.estoque) > 0;
    });

    produtosDisponiveis.forEach(function(produto) {
        const opcao = document.createElement("option");

        opcao.value = produto.id;
        opcao.textContent =
            `${produto.nome} - ${formatarMoeda(produto.preco)} (${produto.estoque} disponíveis)`;

        campoProduto.appendChild(opcao);
    });
}


// ==========================================
// 5. ABRIR E FECHAR FORMULÁRIO
// ==========================================

function abrirFormularioVenda() {
    formulario.reset();
    itensSelecionados = [];

    carregarClientes();
    carregarProdutos();
    renderizarItensVenda();

    formularioVenda.hidden = false;
    campoCliente.focus();
}

function fecharFormularioVenda() {
    formulario.reset();
    itensSelecionados = [];

    renderizarItensVenda();
    formularioVenda.hidden = true;
}


// ==========================================
// 6. ADICIONAR PRODUTO À VENDA
// ==========================================

function adicionarItemVenda() {
    const produtoId = campoProduto.value;
    const quantidade = Number(campoQuantidade.value);

    if (!produtoId) {
        alert("Selecione um produto.");
        return;
    }

    if (!Number.isInteger(quantidade) || quantidade < 1) {
        alert("Informe uma quantidade válida.");
        return;
    }

    const produtos = obterDados("produtos");

    const produto = produtos.find(function(item) {
        return item.id === produtoId;
    });

    if (!produto) {
        alert("Produto não encontrado.");
        carregarProdutos();
        return;
    }

    const estoque = Number(produto.estoque);

    const itemExistente = itensSelecionados.find(function(item) {
        return item.produtoId === produtoId;
    });

    const quantidadeAtual = itemExistente
        ? itemExistente.quantidade
        : 0;

    if (quantidade + quantidadeAtual > estoque) {
        alert(`Estoque insuficiente. Disponível: ${estoque} unidades.`);
        return;
    }

    if (itemExistente) {
        itemExistente.quantidade += quantidade;

        itemExistente.subtotal =
            itemExistente.quantidade * itemExistente.precoUnitario;

    } else {
        itensSelecionados.push({
            produtoId: produto.id,
            codigo: produto.codigo,
            nome: produto.nome,
            quantidade: quantidade,
            precoUnitario: Number(produto.preco),
            subtotal: quantidade * Number(produto.preco)
        });
    }

    renderizarItensVenda();

    campoQuantidade.value = 1;
    campoProduto.value = "";

    carregarProdutos();
}


// ==========================================
// 7. EXIBIR PRODUTOS DA VENDA
// ==========================================

function renderizarItensVenda() {
    tabelaItens.innerHTML = "";

    if (itensSelecionados.length === 0) {
        const linha = document.createElement("tr");
        const celula = document.createElement("td");

        celula.colSpan = 5;
        celula.textContent = "Nenhum produto adicionado.";

        linha.appendChild(celula);
        tabelaItens.appendChild(linha);
    }

    itensSelecionados.forEach(function(item, indice) {
        const linha = document.createElement("tr");

        const nome = document.createElement("td");
        nome.textContent = item.nome;

        const quantidade = document.createElement("td");
        quantidade.textContent = item.quantidade;

        const preco = document.createElement("td");
        preco.textContent = formatarMoeda(item.precoUnitario);

        const subtotal = document.createElement("td");
        subtotal.textContent = formatarMoeda(item.subtotal);

        const acao = document.createElement("td");
        const botaoRemover = document.createElement("button");

        botaoRemover.type = "button";
        botaoRemover.classList.add("btn-action");
        botaoRemover.textContent = "Remover";
        botaoRemover.dataset.indice = indice;

        acao.appendChild(botaoRemover);

        linha.appendChild(nome);
        linha.appendChild(quantidade);
        linha.appendChild(preco);
        linha.appendChild(subtotal);
        linha.appendChild(acao);

        tabelaItens.appendChild(linha);
    });

    totalVenda.textContent =
        "Total: " + formatarMoeda(calcularTotal());
}


// ==========================================
// 8. REMOVER PRODUTO DA VENDA
// ==========================================

tabelaItens.addEventListener("click", function(evento) {
    const botao = evento.target.closest("button[data-indice]");

    if (!botao) return;

    const indice = Number(botao.dataset.indice);

    itensSelecionados.splice(indice, 1);

    renderizarItensVenda();
    carregarProdutos();
});


// ==========================================
// 9. ATUALIZAR ESTOQUE
// ==========================================

function atualizarEstoqueVenda(itens) {
    const produtos = obterDados("produtos");

    // Conferir todos os produtos antes de alterar o estoque.
    for (const item of itens) {
        const produto = produtos.find(function(produto) {
            return produto.id === item.produtoId;
        });

        if (!produto || Number(produto.estoque) < item.quantidade) {
            return false;
        }
    }

    // Descontar as quantidades dos produtos.
    itens.forEach(function(item) {
        const produto = produtos.find(function(produto) {
            return produto.id === item.produtoId;
        });

        produto.estoque =
            Number(produto.estoque) - item.quantidade;
    });

    salvarDados("produtos", produtos);

    return true;
}


// ==========================================
// 10. REGISTRAR VENDA
// ==========================================

function registrarVenda() {
    if (itensSelecionados.length === 0) {
        alert("Adicione pelo menos um produto à venda.");
        return;
    }

    const clientes = obterDados("clientes");

    const cliente = clientes.find(function(cliente) {
        return cliente.codigo === campoCliente.value &&
            cliente.status === "ativo";
    });

    if (!cliente) {
        alert("Selecione um cliente ativo.");
        return;
    }

    const pagamento = campoPagamento.value;
    const status = campoSituacao.value;

    if (!pagamento || !status) {
        alert("Preencha a forma de pagamento e o status.");
        return;
    }

    const itens = itensSelecionados.map(function(item) {
        return { ...item };
    });

    const novaVenda = {
        id: crypto.randomUUID(),
        codigo: gerarCodigoVenda(),
        clienteCodigo: cliente.codigo,
        clienteNome: cliente.nome,
        itens: itens,
        total: calcularTotal(),
        pagamento: pagamento,
        status: status,
        data: obterDataLocal(),
        dataHora: new Date().toISOString()
    };

    // Baixar estoque somente se a venda já for concluída.
    if (status === "concluida") {
        const estoqueAtualizado = atualizarEstoqueVenda(itens);

        if (!estoqueAtualizado) {
            alert("Estoque insuficiente ou produto não encontrado. Confira os produtos.");
            carregarProdutos();
            return;
        }
    }

    adicionarRegistro("vendas", novaVenda);

    atualizarIndicadoresVendas();
    aplicarFiltrosVendas();
    fecharFormularioVenda();

    alert("Venda registrada com sucesso!");
}


// ==========================================
// 11. CONCLUIR VENDA PENDENTE
// ==========================================

function concluirVenda(id) {
    const vendas = obterDados("vendas");

    const venda = vendas.find(function(item) {
        return item.id === id;
    });

    if (!venda) {
        alert("Venda não encontrada.");
        return;
    }

    if (venda.status !== "pendente") {
        alert("Esta venda não está pendente.");
        return;
    }

    const confirmar = confirm(
        `Deseja realmente concluir a venda ${venda.codigo}?`
    );

    if (!confirmar) return;

    // Conferir e baixar o estoque antes de concluir.
    const estoqueAtualizado = atualizarEstoqueVenda(venda.itens);

    if (!estoqueAtualizado) {
        alert(
            "Não foi possível concluir a venda. " +
            "O estoque atual é insuficiente ou algum produto não foi encontrado."
        );
        return;
    }

    // Alterar o status da venda.
    venda.status = "concluida";
    venda.concluidaEm = new Date().toISOString();

    salvarDados("vendas", vendas);

    atualizarIndicadoresVendas();
    aplicarFiltrosVendas();

    alert("Venda concluída com sucesso! O estoque foi atualizado.");
}


// ==========================================
// 12. ATUALIZAR INDICADORES
// ==========================================

function atualizarIndicadoresVendas() {
    const vendas = obterDados("vendas");

    const hoje = obterDataLocal();
    const agora = new Date();

    const ano = agora.getFullYear();
    const mes = agora.getMonth();

    const vendasDeHoje = vendas.filter(function(venda) {
        return venda.data === hoje &&
            venda.status === "concluida";
    });

    const vendasDoMes = vendas.filter(function(venda) {
        if (venda.status !== "concluida") return false;

        const data = new Date(venda.data + "T12:00:00");

        return data.getFullYear() === ano &&
            data.getMonth() === mes;
    });

    const totalHoje = vendasDeHoje.reduce(function(total, venda) {
        return total + Number(venda.total);
    }, 0);

    const totalMes = vendasDoMes.reduce(function(total, venda) {
        return total + Number(venda.total);
    }, 0);

    const pendentes = vendas.filter(function(venda) {
        return venda.status === "pendente";
    }).length;

    indicadorHoje.textContent = formatarMoeda(totalHoje);
    indicadorMes.textContent = formatarMoeda(totalMes);
    indicadorTotal.textContent = vendas.length;
    indicadorPendentes.textContent = pendentes;
}


// ==========================================
// 13. EXIBIR HISTÓRICO DE VENDAS
// ==========================================

function renderizarVendas(lista) {
    tabelaVendas.innerHTML = "";

    if (lista.length === 0) {
        const linha = document.createElement("tr");
        const celula = document.createElement("td");

        celula.colSpan = 7;
        celula.textContent = "Nenhuma venda encontrada.";

        linha.appendChild(celula);
        tabelaVendas.appendChild(linha);

        return;
    }

    lista.forEach(function(venda) {
        const linha = document.createElement("tr");

        const codigo = document.createElement("td");
        codigo.textContent = venda.codigo;

        const cliente = document.createElement("td");
        cliente.textContent = venda.clienteNome;

        const data = document.createElement("td");
        const partesData = venda.data.split("-");

        data.textContent =
            `${partesData[2]}/${partesData[1]}/${partesData[0]}`;

        const pagamento = document.createElement("td");
        pagamento.textContent = venda.pagamento;

        const valor = document.createElement("td");
        valor.textContent = formatarMoeda(venda.total);

        const status = document.createElement("td");
        const etiqueta = document.createElement("span");

        etiqueta.classList.add("status");

        if (venda.status === "concluida") {
            etiqueta.classList.add("completed");
            etiqueta.textContent = "Concluída";

        } else if (venda.status === "pendente") {
            etiqueta.classList.add("pending");
            etiqueta.textContent = "Pendente";

        } else {
            etiqueta.classList.add("cancelled");
            etiqueta.textContent = "Cancelada";
        }

        status.appendChild(etiqueta);

        const acoes = document.createElement("td");

        const botaoDetalhes = document.createElement("button");

        botaoDetalhes.type = "button";
        botaoDetalhes.classList.add("btn-action");
        botaoDetalhes.textContent = "Detalhes";
        botaoDetalhes.dataset.acao = "detalhes";
        botaoDetalhes.dataset.id = venda.id;

        acoes.appendChild(botaoDetalhes);

        // Mostrar botão somente para vendas pendentes.
        if (venda.status === "pendente") {
            const botaoConcluir = document.createElement("button");

            botaoConcluir.type = "button";
            botaoConcluir.classList.add("btn-action");
            botaoConcluir.textContent = "Concluir venda";
            botaoConcluir.dataset.acao = "concluir";
            botaoConcluir.dataset.id = venda.id;

            acoes.appendChild(botaoConcluir);
        }

        linha.appendChild(codigo);
        linha.appendChild(cliente);
        linha.appendChild(data);
        linha.appendChild(pagamento);
        linha.appendChild(valor);
        linha.appendChild(status);
        linha.appendChild(acoes);

        tabelaVendas.appendChild(linha);
    });
}


// ==========================================
// 14. PESQUISAR E FILTRAR VENDAS
// ==========================================

function aplicarFiltrosVendas() {
    const vendas = obterDados("vendas");

    const termo = campoPesquisa.value.toLowerCase().trim();
    const dataSelecionada = campoData.value;
    const statusSelecionado = filtroStatus.value;

    const vendasFiltradas = vendas.filter(function(venda) {
        const codigoCorresponde =
            venda.codigo.toLowerCase().includes(termo);

        const clienteCorresponde =
            venda.clienteNome.toLowerCase().includes(termo);

        const pesquisaCorresponde =
            codigoCorresponde || clienteCorresponde;

        const dataCorresponde =
            dataSelecionada === "" || venda.data === dataSelecionada;

        const statusCorresponde =
            statusSelecionado === "" ||
            venda.status === statusSelecionado;

        return pesquisaCorresponde &&
            dataCorresponde &&
            statusCorresponde;
    });

    renderizarVendas(vendasFiltradas);
}


// ==========================================
// 15. EXIBIR DETALHES DA VENDA
// ==========================================

function exibirDetalhesVenda(id) {
    const vendas = obterDados("vendas");

    const venda = vendas.find(function(item) {
        return item.id === id;
    });

    if (!venda) return;

    const listaItens = venda.itens.map(function(item) {
        return `${item.nome} - ${item.quantidade} unidade(s) - ${formatarMoeda(item.subtotal)}`;
    }).join("\n");

    alert(
        `VENDA ${venda.codigo}\n\n` +
        `Cliente: ${venda.clienteNome}\n` +
        `Pagamento: ${venda.pagamento}\n` +
        `Status: ${venda.status}\n\n` +
        `Produtos:\n${listaItens}\n\n` +
        `Total: ${formatarMoeda(venda.total)}`
    );
}


// ==========================================
// 16. EXPORTAR VENDAS
// ==========================================

function exportarVendas() {
    const vendas = obterDados("vendas");

    if (vendas.length === 0) {
        alert("Não existem vendas para exportar.");
        return;
    }

    const linhas = [
        ["Venda", "Cliente", "Data", "Pagamento", "Valor", "Status"]
    ];

    vendas.forEach(function(venda) {
        linhas.push([
            venda.codigo,
            venda.clienteNome,
            venda.data,
            venda.pagamento,
            Number(venda.total).toFixed(2),
            venda.status
        ]);
    });

    const conteudo = linhas.map(function(linha) {
        return linha.map(function(valor) {
            return `"${String(valor).replace(/"/g, '""')}"`;
        }).join(";");
    }).join("\n");

    const arquivo = new Blob(
        ["\uFEFF" + conteudo],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(arquivo);

    const link = document.createElement("a");

    link.href = url;
    link.download = "historico-vendas.csv";

    link.click();

    URL.revokeObjectURL(url);
}


// ==========================================
// 17. EVENTOS DOS BOTÕES
// ==========================================

botaoNovaVenda.addEventListener("click", function() {
    abrirFormularioVenda();
});

botaoCancelarVenda.addEventListener("click", function() {
    fecharFormularioVenda();
});

botaoAdicionarItem.addEventListener("click", function() {
    adicionarItemVenda();
});

formulario.addEventListener("submit", function(evento) {
    evento.preventDefault();

    if (!formulario.reportValidity()) return;

    registrarVenda();
});

botaoFiltrarVendas.addEventListener("click", function() {
    aplicarFiltrosVendas();
});

campoPesquisa.addEventListener("input", function() {
    aplicarFiltrosVendas();
});

campoData.addEventListener("change", function() {
    aplicarFiltrosVendas();
});

filtroStatus.addEventListener("change", function() {
    aplicarFiltrosVendas();
});

botaoExportarVendas.addEventListener("click", function() {
    exportarVendas();
});


// ==========================================
// 18. EVENTOS DA TABELA
// ==========================================

tabelaVendas.addEventListener("click", function(evento) {
    const botao = evento.target.closest("button[data-acao]");

    if (!botao) return;

    const acao = botao.dataset.acao;
    const id = botao.dataset.id;

    if (acao === "detalhes") {
        exibirDetalhesVenda(id);
    }

    if (acao === "concluir") {
        concluirVenda(id);
    }
});


// ==========================================
// 19. INICIALIZAÇÃO DO SISTEMA
// ==========================================

atualizarIndicadoresVendas();
aplicarFiltrosVendas();
