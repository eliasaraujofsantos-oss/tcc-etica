
// ==========================================
// DASHBOARD - GRUPO IMPÉRIO
// ==========================================

// ELEMENTOS DO HTML
const faturamentoDia = document.getElementById("faturamento-dia");
const faturamentoMes = document.getElementById("faturamento-mes");
const totalProdutos = document.getElementById("total-produtos");
const totalEstoqueBaixo = document.getElementById("total-estoque-baixo");

const graficoVendas = document.getElementById("grafico-vendas");
const listaEstoqueBaixo = document.getElementById("lista-estoque-baixo");
const listaVendasRecentes = document.getElementById("lista-vendas-recentes");

// CONFIGURAÇÕES
const LIMITE_ESTOQUE_BAIXO = 5;

// FORMATAÇÃO DE VALORES
function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// CONVERTE DATA YYYY-MM-DD EM DATA LOCAL
function converterData(data) {
    if (!data) return null;

    const partes = String(data).split("-");

    if (partes.length === 3) {
        const ano = Number(partes[0]);
        const mes = Number(partes[1]) - 1;
        const dia = Number(partes[2].substring(0, 2));

        const dataConvertida = new Date(ano, mes, dia);

        if (!Number.isNaN(dataConvertida.getTime())) {
            return dataConvertida;
        }
    }

    const dataConvertida = new Date(data);

    return Number.isNaN(dataConvertida.getTime())
        ? null
        : dataConvertida;
}

// OBTÉM A DATA DA VENDA
function obterDataVenda(venda) {
    return converterData(venda.data) ||
        converterData(venda.dataHora);
}

// VERIFICA SE A VENDA FOI CONCLUÍDA
function vendaConcluida(venda) {
    return venda.status === "concluida";
}

// ==========================================
// CARREGAR DADOS
// ==========================================

function carregarDashboard() {
    const produtos = obterDados("produtos") || [];
    const vendas = obterDados("vendas") || [];

    atualizarIndicadores(produtos, vendas);
    atualizarGrafico(vendas);
    atualizarEstoqueBaixo(produtos);
    atualizarVendasRecentes(vendas);
}

// ==========================================
// INDICADORES
// ==========================================

function atualizarIndicadores(produtos, vendas) {
    const hoje = new Date();

    const anoAtual = hoje.getFullYear();
    const mesAtual = hoje.getMonth();
    const diaAtual = hoje.getDate();

    const vendasConcluidas = vendas.filter(vendaConcluida);

    const vendasDoDia = vendasConcluidas.filter(function(venda) {
        const data = obterDataVenda(venda);

        return data &&
            data.getFullYear() === anoAtual &&
            data.getMonth() === mesAtual &&
            data.getDate() === diaAtual;
    });

    const vendasDoMes = vendasConcluidas.filter(function(venda) {
        const data = obterDataVenda(venda);

        return data &&
            data.getFullYear() === anoAtual &&
            data.getMonth() === mesAtual;
    });

    const valorDia = vendasDoDia.reduce(function(total, venda) {
        return total + Number(venda.total || 0);
    }, 0);

    const valorMes = vendasDoMes.reduce(function(total, venda) {
        return total + Number(venda.total || 0);
    }, 0);

    const produtosAtivos = produtos.filter(function(produto) {
        return produto.ativo !== false;
    });

    const produtosComEstoqueBaixo = produtosAtivos.filter(function(produto) {
        const estoque = Number(produto.estoque || 0);

        return estoque > 0 && estoque <= LIMITE_ESTOQUE_BAIXO;
    });

    if (faturamentoDia) {
        faturamentoDia.textContent = formatarMoeda(valorDia);
    }

    if (faturamentoMes) {
        faturamentoMes.textContent = formatarMoeda(valorMes);
    }

    if (totalProdutos) {
        totalProdutos.textContent = produtosAtivos.length;
    }

    if (totalEstoqueBaixo) {
        totalEstoqueBaixo.textContent =
            produtosComEstoqueBaixo.length;
    }
}

// ==========================================
// GRÁFICO DE VENDAS DOS ÚLTIMOS 7 DIAS
// ==========================================

function atualizarGrafico(vendas) {
    if (!graficoVendas) return;

    const hoje = new Date();
    const vendasConcluidas = vendas.filter(vendaConcluida);

    const dias = [];

    for (let i = 6; i >= 0; i--) {
        const data = new Date(
            hoje.getFullYear(),
            hoje.getMonth(),
            hoje.getDate() - i
        );

        dias.push({
            data: data,
            valor: 0,
            nome: data.toLocaleDateString("pt-BR", {
                weekday: "short"
            }).replace(".", "")
        });
    }

    vendasConcluidas.forEach(function(venda) {
        const dataVenda = obterDataVenda(venda);

        if (!dataVenda) return;

        dias.forEach(function(dia) {
            const mesmaData =
                dataVenda.getFullYear() === dia.data.getFullYear() &&
                dataVenda.getMonth() === dia.data.getMonth() &&
                dataVenda.getDate() === dia.data.getDate();

            if (mesmaData) {
                dia.valor += Number(venda.total || 0);
            }
        });
    });

    const maiorValor = Math.max(
        ...dias.map(function(dia) {
            return dia.valor;
        }),
        1
    );

    graficoVendas.innerHTML = "";

    dias.forEach(function(dia) {
        const porcentagem = (dia.valor / maiorValor) * 100;

        const linha = document.createElement("div");
        linha.className = "chart-row";

        const nomeDia = document.createElement("span");
        nomeDia.textContent = dia.nome;

        const trilha = document.createElement("div");
        trilha.className = "bar-track";

        const barra = document.createElement("div");
        barra.className = "bar";
        barra.style.width = porcentagem + "%";
        barra.title = formatarMoeda(dia.valor);

        trilha.appendChild(barra);
        linha.appendChild(nomeDia);
        linha.appendChild(trilha);

        graficoVendas.appendChild(linha);
    });
}

// ==========================================
// PRODUTOS COM ESTOQUE BAIXO
// ==========================================

function atualizarEstoqueBaixo(produtos) {
    if (!listaEstoqueBaixo) return;

    const produtosBaixos = produtos.filter(function(produto) {
        const estoque = Number(produto.estoque || 0);

        return produto.ativo !== false &&
            estoque <= LIMITE_ESTOQUE_BAIXO;
    });

    listaEstoqueBaixo.innerHTML = "";

    if (produtosBaixos.length === 0) {
        listaEstoqueBaixo.innerHTML =
            "<p>Nenhum produto precisa de reposição.</p>";
        return;
    }

    produtosBaixos.sort(function(a, b) {
        return Number(a.estoque || 0) - Number(b.estoque || 0);
    });

    produtosBaixos.slice(0, 5).forEach(function(produto) {
        const item = document.createElement("div");
        item.className = "stock-item";

        const informacoes = document.createElement("div");

        const nome = document.createElement("strong");
        nome.textContent = produto.nome;

        const codigo = document.createElement("p");
        codigo.textContent = produto.codigo || "Sem código";

        informacoes.appendChild(nome);
        informacoes.appendChild(codigo);

        const quantidade = document.createElement("span");
        quantidade.className = "stock-badge";

        const estoque = Number(produto.estoque || 0);

        quantidade.textContent = estoque === 0
            ? "Esgotado"
            : estoque + " unidades";

        item.appendChild(informacoes);
        item.appendChild(quantidade);

        listaEstoqueBaixo.appendChild(item);
    });
}

// ==========================================
// VENDAS RECENTES
// ==========================================

function atualizarVendasRecentes(vendas) {
    if (!listaVendasRecentes) return;

    listaVendasRecentes.innerHTML = "";

    const vendasOrdenadas = [...vendas].sort(function(a, b) {
        const dataA = obterDataVenda(a);
        const dataB = obterDataVenda(b);

        return (dataB ? dataB.getTime() : 0) -
            (dataA ? dataA.getTime() : 0);
    });

    const vendasRecentes = vendasOrdenadas.slice(0, 5);

    if (vendasRecentes.length === 0) {
        listaVendasRecentes.innerHTML = `
            <tr>
                <td colspan="5">Nenhuma venda cadastrada.</td>
            </tr>
        `;
        return;
    }

    vendasRecentes.forEach(function(venda) {
        const linha = document.createElement("tr");

        const codigo = document.createElement("td");
        codigo.textContent = venda.codigo || "-";

        const cliente = document.createElement("td");
        cliente.textContent = venda.clienteNome || "Cliente não informado";

        const data = document.createElement("td");
        const dataVenda = obterDataVenda(venda);

        data.textContent = dataVenda
            ? dataVenda.toLocaleDateString("pt-BR")
            : "-";

        const total = document.createElement("td");
        total.textContent = formatarMoeda(venda.total);

        const situacao = document.createElement("td");
        const status = document.createElement("span");

        status.className = "status";

        if (venda.status === "concluida") {
            status.classList.add("completed");
            status.textContent = "Concluída";
        } else if (venda.status === "pendente") {
            status.classList.add("pending");
            status.textContent = "Pendente";
        } else {
            status.textContent = "Cancelada";
        }

        situacao.appendChild(status);

        linha.appendChild(codigo);
        linha.appendChild(cliente);
        linha.appendChild(data);
        linha.appendChild(total);
        linha.appendChild(situacao);

        listaVendasRecentes.appendChild(linha);
    });
}

// ==========================================
// INICIALIZAÇÃO
// ==========================================

carregarDashboard();
