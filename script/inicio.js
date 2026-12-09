const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const TIPOS = { fixo: "Gastos Fixos", variavel: "Gastos Variáveis", investimento: "Investimento" };

function emailLogado() {
    //try catch para tratar erros em tempo de execução
    try {
        const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
        return (usuario && usuario.email) || 'visitante';
    } catch (erro) {
        return 'visitante';
    }
}

//primeiro nome de quem está logado
function nomeLogado() {
    try {
        const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
        const usuario = usuarios.find(u => u.email === emailLogado());
        return usuario ? usuario.nome.split(" ")[0] : "visitante";
    } catch (erro) {
        return "visitante";
    }
}

function lerGastos() {
    try {
        return JSON.parse(localStorage.getItem("gastos_" + emailLogado())) || {};
    } catch (erro) {
        return {};
    }
}

function gastosDoMes(ano, mes) {
    return lerGastos()[ano + "-" + String(mes).padStart(2, "0")] || [];
}

//junta todos os 12 meses do ano numa lista
function gastosDoAno(ano) {
    const todos = lerGastos();
    return Object.keys(todos)
        .filter(chave => chave.startsWith(ano + "-"))
        .flatMap(chave => todos[chave]);
}

//soma o valor por tipo
function somarPorTipo(lista) {
    const total = { fixo: 0, variavel: 0, investimento: 0 };
    lista.forEach(g => {
        if (total[g.tipo] !== undefined) total[g.tipo] += Number(g.valor);
    });
    return total;
}

//formata o valor em R$
function formatarReal(valor) {
    return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

//caso clique no sair vai para area de login (index.html)
document.getElementById("btnSair")?.addEventListener("click", function () {
    localStorage.removeItem('usuarioLogado');
});

const ANO = new Date().getFullYear();

// fixo, variável, investimento
const CORES = ["#E2C6F5", "#55305F", "#3B1E54"];

//variavel do grafico
let grafico = null;

document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("boasVindas").textContent =
        "Bem-vindo(a) de volta, " + nomeLogado();

    montarSeletorDeMes();
    atualizarCards();
    atualizarGrafico();

    document.getElementById("selectMes").addEventListener("change", atualizarGrafico);
});

function montarSeletorDeMes() {
    const select = document.getElementById("selectMes");
    MESES.forEach(function (nome, i) {
        const opcao = document.createElement("option");
        opcao.value = i + 1;
        opcao.textContent = nome;
        select.appendChild(opcao);
    });

    //vai comecar no mes atual
    select.value = new Date().getMonth() + 1;
}

//cards de GastoMensal, GastoAnual, InvestimentoMensal e InvestimentoAnual
function atualizarCards() {
    const mes = Number(document.getElementById("selectMes").value);
    const mensal = somarPorTipo(gastosDoMes(ANO, mes));
    const anual  = somarPorTipo(gastosDoAno(ANO));

    //gasto = fixo + variável e investimento
    document.getElementById("valorGastoMensal").textContent =
        formatarReal(mensal.fixo + mensal.variavel);
    document.getElementById("valorGastoAnual").textContent =
        formatarReal(anual.fixo + anual.variavel);
    document.getElementById("valorInvestimentoMensal").textContent =
        formatarReal(mensal.investimento);
    document.getElementById("valorInvestimentoAnual").textContent =
        formatarReal(anual.investimento);
}

//grafico
function atualizarGrafico() {
    const mes = Number(document.getElementById("selectMes").value);

    const lista = gastosDoMes(ANO, mes);
    const total = somarPorTipo(lista);
    const valores = [total.fixo, total.variavel, total.investimento];
    const soma = valores.reduce((a, b) => a + b, 0);

    //coloca o mes escolhido
    document.getElementById("tituloGrafico").textContent =
        "Gráfico de " + MESES[mes - 1];

    atualizarCards();

    //se nao foram adicionados dados mostra a mensagem
    const vazio = (soma === 0);
    document.getElementById("semDados").classList.toggle("d-none", !vazio);
    document.getElementById("areaGrafico").classList.toggle("d-none", vazio);
    if (vazio) return;

    //verificacao se o grafo ja existe, se existe so atualiza
    if (grafico) {
        grafico.data.datasets[0].data = valores;
        grafico.update();
        //se nao existe faz
    } else {
        grafico = new Chart(document.getElementById("graficoGastos"), {
            type: "doughnut",
            data: {
                labels: [TIPOS.fixo, TIPOS.variavel, TIPOS.investimento],
                datasets: [{ data: valores, backgroundColor: CORES }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: "right" },
                    tooltip: {
                        callbacks: {
                            //utilizado para mostrar o valor e a porcentagem
                            label: function (item) {
                                const pct = (item.parsed / soma * 100).toFixed(0);
                                return " " + formatarReal(item.parsed) + " (" + pct + "%)";
                            }
                        }
                    }
                }
            }
        });
    }
}

//so atualiza
window.addEventListener('pageshow', function (evento) {
    if (evento.persisted) {
        atualizarCards();
        atualizarGrafico();
    }
});

//Utilizando um serviço de Api - pega do banco central o valor da selic

//funcao converte a data para o formato que a API espera, exemplo "02/12/2026"
    function dataParaAPI(data) {
        return String(data.getDate()).padStart(2, "0") + "/" +
            String(data.getMonth() + 1).padStart(2, "0") + "/" + data.getFullYear();
    }

    async function carregarSelic() {
        const campo = document.getElementById("selicAtual");
        //se a pagina nao tem o card ignora
        if (!campo) return;

        //ultima Selic cadastrada
        const fim = new Date();
        const inicio = new Date();
        inicio.setDate(inicio.getDate() - 30);
        const url = "https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados?formato=json" +
            "&dataInicial=" + dataParaAPI(inicio) + "&dataFinal=" + dataParaAPI(fim);

        //para tratar erros em tempo de execução
        try {
            const resposta = await fetch(url);

            if (!resposta.ok) throw new Error("HTTP " + resposta.status);

            const dados = await resposta.json();
            //data:08/12/2026 e valor:14.50
            const ultimo = dados[dados.length - 1];
            const taxa = Number(String(ultimo.valor).replace(",", "."));

            campo.textContent = taxa.toLocaleString("pt-BR", { minimumFractionDigits: 2 }) + "% a.a.";
            const dataEl = document.getElementById("selicData");

            if (dataEl) dataEl.textContent = "Atualizada em " + ultimo.data;
        } catch (erro) {
            campo.textContent = "Indisponível no momento";
            console.error("Erro ao buscar a Selic:", erro);
        }
    }

    carregarSelic();