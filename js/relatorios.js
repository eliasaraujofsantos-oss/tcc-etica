
// ==========================================
// RELATÓRIOS - GRUPO IMPÉRIO
// ==========================================

// ELEMENTOS DO HTML
const dataInicial = document.getElementById("start-date");
const dataFinal = document.getElementById("end-date");

const botaoGerar = document.getElementById("btn-gerar-relatorio");
const botaoExportar = document.getElementById("btn-exportar-relatorio");

const faturamentoTotal = document.getElementById("faturamento-total");
const vendasRealizadas = document.getElementById("vendas-realizadas");
const ticketMedio = document.getElementById("ticket-medio");
const crescimento = document.getElementById("crescimento");

const graficoMensal = document.getElementById("grafico-mensal");
const anoGrafico = document.getElementById("ano-grafico");
const rankingProdutos = document.getElementById("ranking-produtos");

const receitaBruta = document.getElementById("receita-bruta");
const vendasCanceladas = document.getElementById("vendas-canceladas");
const vendasPendentes = document.getElementById("vendas-pendentes");
const receitaLiquida = document.getElementById("receita-liquida");

// CONFIGURAÇÕES
const LIMITE_MESES_GRAFICO = 12;

let vendasRelatorio = [];

// ==========================================
// FORMATAÇÃO
// ==========================================

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(data) {
    const partes = data.split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function obterDataAtual() {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

function obterPrimeiroDiaMes() {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");

    return `${ano}-${mes}-01`;
}

// ==========================================
// DATAS E FILTROS
// ==========================================

function obterDataVenda(venda) {
    if (venda.data) {
        return String(venda.data).substring(0, 10);
    }

    if (venda.dataHora) {
        const data = new Date(venda.dataHora);

        if (!Number.isNaN(data.getTime())) {
            const ano = data.getFullYear();
            const mes = String(data.getMonth() + 1).padStart(2, "0");
            const dia = String(data.getDate()).padStart(2, "0");

            return `${ano}-${mes}-${dia}`;
        }
    }

    return "";
}

function filtrarVendasPorPeriodo() {
    const inicio = dataInicial.value;
    const fim = dataFinal.value;

    return obterDados("vendas").filter(function(venda) {
        const data = obterDataVenda(venda);

        if (!data) return false;

        return data >= inicio && data <= fim;
    });
}

function validarPeriodo() {
    if (!dataInicial.value || !dataFinal.value) {
        alert("Selecione a data inicial e a data final.");
        return false;
    }

    if (dataInicial.value > dataFinal.value) {
        alert("A data inicial não pode ser posterior à data final.");
        return false;
    }

    return true;
}

// ==========================================
// INICIALIZAÇÃO DO RELATÓRIO
// ==========================================

function carregarRelatorios() {
    dataInicial.value = obterPrimeiroDiaMes();
    dataFinal.value = obterDataAtual();

    gerarRelatorio();
}

// ==========================================
// GERAR RELATÓRIO
// ==========================================

function gerarRelatorio() {
    if (!validarPeriodo()) return;

    vendasRelatorio = filtrarVendasPorPeriodo();

    atualizarIndicadores();
    atualizarResumoFinanceiro();
    atualizarGraficoMensal();
    atualizarRankingProdutos();
}

// ==========================================
// INDICADORES
// ==========================================

function atualizarIndicadores() {
    const concluidas = vendasRelatorio.filter(function(venda) {
        return venda.status === "concluida";
    });

    const faturamento = concluidas.reduce(function(total, venda) {
        return total + Number(venda.total || 0);
    }, 0);

    const quantidade = concluidas.length;

    const media = quantidade > 0
        ? faturamento / quantidade
        : 0;

    if (faturamentoTotal) {
        faturamentoTotal.textContent = formatarMoeda(faturamento);
    }

    if (vendasRealizadas) {
        vendasRealizadas.textContent = quantidade;
    }

    if (ticketMedio) {
        ticketMedio.textContent = formatarMoeda(media);
    }

    calcularCrescimento(faturamento);
}

// ==========================================
// CRESCIMENTO COMPARADO AO PERÍODO ANTERIOR
// ==========================================

function calcularCrescimento(faturamentoAtual) {
    const inicio = new Date(dataInicial.value + "T00:00:00");
    const fim = new Date(dataFinal.value + "T00:00:00");

    const quantidadeDias = Math.round(
        (fim - inicio) / (1000 * 60 * 60 * 24)
    ) + 1;

    const inicioAnterior = new Date(inicio);
    inicioAnterior.setDate(inicioAnterior.getDate() - quantidadeDias);

    const fimAnterior = new Date(inicio);
    fimAnterior.setDate(fimAnterior.getDate() - 1);

    function converterParaISO(data) {
        const ano = data.getFullYear();
        const mes = String(data.getMonth() + 1).padStart(2, "0");
        const dia = String(data.getDate()).padStart(2, "0");

        return `${ano}-${mes}-${dia}`;
    }

    const inicioISO = converterParaISO(inicioAnterior);
    const fimISO = converterParaISO(fimAnterior);

    const vendasAnteriores = obterDados("vendas").filter(function(venda) {
        const data = obterDataVenda(venda);

        return data >= inicioISO &&
            data <= fimISO &&
            venda.status === "concluida";
    });

    const faturamentoAnterior = vendasAnteriores.reduce(function(total, venda) {
        return total + Number(venda.total || 0);
    }, 0);

    let percentual = 0;

    if (faturamentoAnterior > 0) {
        percentual = (
            (faturamentoAtual - faturamentoAnterior) /
            faturamentoAnterior
        ) * 100;
    } else if (faturamentoAtual > 0) {
        percentual = 100;
    }

    if (crescimento) {
        const sinal = percentual > 0 ? "+" : "";

        crescimento.textContent =
            sinal + percentual.toFixed(1).replace(".", ",") + "%";
    }
}

// ==========================================
// RESUMO FINANCEIRO
// ==========================================

function atualizarResumoFinanceiro() {
    const concluidas = vendasRelatorio.filter(function(venda) {
        return venda.status === "concluida";
    });

    const canceladas = vendasRelatorio.filter(function(venda) {
        return venda.status === "cancelada";
    });

    const pendentes = vendasRelatorio.filter(function(venda) {
        return venda.status === "pendente";
    });

    const totalConcluidas = concluidas.reduce(function(total, venda) {
        return total + Number(venda.total || 0);
    }, 0);

    const totalCanceladas = canceladas.reduce(function(total, venda) {
        return total + Number(venda.total || 0);
    }, 0);

    const totalPendentes = pendentes.reduce(function(total, venda) {
        return total + Number(venda.total || 0);
    }, 0);

    if (receitaBruta) {
        receitaBruta.textContent = formatarMoeda(totalConcluidas);
    }

    if (vendasCanceladas) {
        vendasCanceladas.textContent = formatarMoeda(totalCanceladas);
    }

    if (vendasPendentes) {
        vendasPendentes.textContent = formatarMoeda(totalPendentes);
    }

    if (receitaLiquida) {
        receitaLiquida.textContent = formatarMoeda(totalConcluidas);
    }
}

// ==========================================
// GRÁFICO DE FATURAMENTO MENSAL
// ==========================================

function atualizarGraficoMensal() {
    if (!graficoMensal) return;

    graficoMensal.innerHTML = "";

    const inicio = new Date(dataInicial.value + "T00:00:00");
    const fim = new Date(dataFinal.value + "T00:00:00");

    let primeiroMes = new Date(
        inicio.getFullYear(),
        inicio.getMonth(),
        1
    );

    const ultimoMes = new Date(
        fim.getFullYear(),
        fim.getMonth(),
        1
    );

    const meses = [];

    while (primeiroMes <= ultimoMes) {
        meses.push(new Date(primeiroMes));

        primeiroMes.setMonth(primeiroMes.getMonth() + 1);
    }

    const mesesExibidos = meses.slice(-LIMITE_MESES_GRAFICO);

    const dados = mesesExibidos.map(function(mes) {
        const ano = mes.getFullYear();
        const numeroMes = mes.getMonth();

        const vendasDoMes = vendasRelatorio.filter(function(venda) {
            if (venda.status !== "concluida") return false;

            const data = obterDataVenda(venda);

            return data &&
                Number(data.substring(0, 4)) === ano &&
                Number(data.substring(5, 7)) - 1 === numeroMes;
        });

        const total = vendasDoMes.reduce(function(soma, venda) {
            return soma + Number(venda.total || 0);
        }, 0);

        return {
            nome: mes.toLocaleDateString("pt-BR", {
                month: "short"
            }).replace(".", ""),
            valor: total
        };
    });

    const maiorValor = Math.max(
        ...dados.map(function(mes) {
            return mes.valor;
        }),
        1
    );

    dados.forEach(function(mes) {
        const linha = document.createElement("div");
        linha.className = "chart-row";

        const nome = document.createElement("span");
        nome.textContent = mes.nome;

        const trilha = document.createElement("div");
        trilha.className = "bar-track";

        const barra = document.createElement("div");
        barra.className = "bar";

        barra.style.width = (mes.valor / maiorValor * 100) + "%";
        barra.title = formatarMoeda(mes.valor);

        trilha.appendChild(barra);
        linha.appendChild(nome);
        linha.appendChild(trilha);

        graficoMensal.appendChild(linha);
    });

    if (anoGrafico) {
        anoGrafico.textContent =
            dataInicial.value.substring(0, 4) ===
            dataFinal.value.substring(0, 4)
                ? dataFinal.value.substring(0, 4)
                : "Período selecionado";
    }
}

// ==========================================
// RANKING DOS PRODUTOS MAIS VENDIDOS
// ==========================================

function atualizarRankingProdutos() {
    if (!rankingProdutos) return;

    rankingProdutos.innerHTML = "";

    const quantidadePorProduto = {};

    vendasRelatorio.forEach(function(venda) {
        if (venda.status !== "concluida") return;

        (venda.itens || []).forEach(function(item) {
            const identificador = item.produtoId ||
                item.codigo ||
                item.nome;

            if (!identificador) return;

            if (!quantidadePorProduto[identificador]) {
                quantidadePorProduto[identificador] = {
                    nome: item.nome || "Produto sem nome",
                    quantidade: 0,
                    codigo: item.codigo || ""
                };
            }

            quantidadePorProduto[identificador].quantidade +=
                Number(item.quantidade || 0);
        });
    });

    const ranking = Object.values(quantidadePorProduto);

    ranking.sort(function(a, b) {
        return b.quantidade - a.quantidade;
    });

    if (ranking.length === 0) {
        rankingProdutos.innerHTML =
            "<p>Nenhum produto vendido no período selecionado.</p>";
        return;
    }

    ranking.slice(0, 5).forEach(function(produto, indice) {
        const item = document.createElement("div");
        item.className = "ranking-item";

        const informacoes = document.createElement("div");

        const nome = document.createElement("b");
        nome.textContent = `${indice + 1}º ${produto.nome}`;

        const codigo = document.createElement("p");
        codigo.textContent = produto.codigo || "Sem código";

        const quantidade = document.createElement("strong");
        quantidade.textContent = `${produto.quantidade} un.`;

        informacoes.appendChild(nome);
        informacoes.appendChild(codigo);

        item.appendChild(informacoes);
        item.appendChild(quantidade);

        rankingProdutos.appendChild(item);
    });
}

// ==========================================
// EXPORTAR RELATÓRIO EM CSV
// ==========================================

function exportarRelatorio() {
    if (!validarPeriodo()) return;

    const vendas = filtrarVendasPorPeriodo();

    if (vendas.length === 0) {
        alert("Não existem vendas no período selecionado para exportar.");
        return;
    }

    const linhas = [
        [
            "Código",
            "Cliente",
            "Data",
            "Status",
            "Pagamento",
            "Total"
        ]
    ];

    vendas.forEach(function(venda) {
        linhas.push([
            venda.codigo || "",
            venda.clienteNome || "",
            obterDataVenda(venda),
            venda.status || "",
            venda.pagamento || "",
            Number(venda.total || 0).toFixed(2).replace(".", ",")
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
    link.download = "relatorio-vendas.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// ==========================================
// EVENTOS
// ==========================================

if (botaoGerar) {
    botaoGerar.addEventListener("click", gerarRelatorio);
}

if (botaoExportar) {
    botaoExportar.addEventListener("click", exportarRelatorio);
}

// ==========================================
// INICIAR SISTEMA
// ==========================================

carregarRelatorios();
