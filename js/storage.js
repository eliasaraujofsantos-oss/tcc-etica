
// CHAVES DE ARMAZENAMENTO DO SISTEMA
const CHAVES = {
    produtos: "grupoImperio_produtos",
    clientes: "clientes",
    vendas: "grupoImperio_vendas",
    movimentacoes: "grupoImperio_movimentacoes",
    configuracoes: "grupoImperio_configuracoes"
};


// BUSCAR DADOS SALVOS
function obterDados(tipo) {

    const chave = CHAVES[tipo];

    if (!chave) {
        return [];
    }

    const dados = localStorage.getItem(chave);

    return dados ? JSON.parse(dados) : [];
}


// SALVAR DADOS
function salvarDados(tipo, dados) {

    const chave = CHAVES[tipo];

    if (!chave) {
        return;
    }

    localStorage.setItem(chave, JSON.stringify(dados));
}


// ADICIONAR UM NOVO REGISTRO
function adicionarRegistro(tipo, registro) {

    const registros = obterDados(tipo);

    registros.push(registro);

    salvarDados(tipo, registros);
}


// ATUALIZAR UM REGISTRO
function atualizarRegistro(tipo, id, novosDados) {

    const registros = obterDados(tipo);

    const atualizados = registros.map(registro => {

        if (registro.id === id) {
            return { ...registro, ...novosDados };
        }

        return registro;
    });

    salvarDados(tipo, atualizados);
}


// EXCLUIR UM REGISTRO
function excluirRegistro(tipo, id) {

    const registros = obterDados(tipo);

    const atualizados = registros.filter(registro => {
        return registro.id !== id;
    });

    salvarDados(tipo, atualizados);
}
