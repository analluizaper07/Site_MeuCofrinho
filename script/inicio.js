
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

//tipos de acordo com o scards
const TIPOS = { fixo: "Gastos Fixos", variavel: "Gastos Variáveis", investimento: "Investimento" };

// quem está logado (o login grava o e-mail em "sessao"); "visitante" serve para testar
function emailLogado() {
    //try catch para excecoes
    try {
        const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
        return (usuario && usuario.email) || 'visitante';
    } catch (erro) {
        return 'visitante';
    }
}

// primeiro nome de quem está logado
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

// junta todos os 12 meses do ano numa lista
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

    // Gasto = fixo + variável | Investimento = só investimento
    document.getElementById("valorGastoMensal").textContent =
        formatarReal(mensal.fixo + mensal.variavel);
    document.getElementById("valorGastoAnual").textContent =
        formatarReal(anual.fixo + anual.variavel);
    document.getElementById("valorInvestimentoMensal").textContent =
        formatarReal(mensal.investimento);
    document.getElementById("valorInvestimentoAnual").textContent =
        formatarReal(anual.investimento);
}

//gráfico
function atualizarGrafico() {
    const mes = Number(document.getElementById("selectMes").value);

    const lista = gastosDoMes(ANO, mes);
    const total = somarPorTipo(lista);
    const valores = [total.fixo, total.variavel, total.investimento];
    const soma = valores.reduce((a, b) => a + b, 0);

    document.getElementById("tituloGrafico").textContent =
        "Gráfico de " + MESES[mes - 1];

    atualizarCards(); // o card mensal acompanha o mês escolhido

    //se nao foram adicionados mostra uma mensagem e nao o gráfico vazio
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

// se a página voltou do cache do navegador, atualiza os valores
window.addEventListener('pageshow', function (evento) {
    if (evento.persisted) {
        atualizarCards();
        atualizarGrafico();
    }
});