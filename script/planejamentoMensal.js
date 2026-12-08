// planejamentoMensal.js - abre um mês por vez, escondendo os outros

/* ==========================================================
   COMO OS DADOS SÃO GUARDADOS (localStorage)
   Chave: "gastos_<email de quem está logado>"
   Valor: { "2026-12": [ {data, nome, descricao, valor, categoria, tipo}, ... ],
            "2026-11": [ ... ] }
   O inicio.js lê exatamente esta mesma chave e formato. Se mudar aqui, mude lá!
   ========================================================== */

// quem está logado (o login grava o e-mail em "sessao"); "visitante" serve para testar
function emailLogado() {
    try {
        const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
        return (usuario && usuario.email) || 'visitante';
    } catch (erro) {
        return 'visitante';
    }
}

function lerGastos() {
    try {
        return JSON.parse(localStorage.getItem('gastos_' + emailLogado())) || {};
    } catch (erro) {
        return {};
    }
}

function chaveMes(ano, mes) {              // mes de 1 a 12 -> "2026-03"
    return ano + '-' + String(mes).padStart(2, '0');
}

function gastosDoMes(ano, mes) {
    return lerGastos()[chaveMes(ano, mes)] || [];
}

// Substitui todos os lançamentos do mês pelos que estão na tabela
function salvarGastosDoMes(ano, mes, lista) {
    const todos = lerGastos();
    todos[chaveMes(ano, mes)] = lista;
    localStorage.setItem('gastos_' + emailLogado(), JSON.stringify(todos));
}

// botão Sair: encerra a sessão (o link do botão leva para o login)
document.getElementById('btnSair')?.addEventListener('click', () => {
    localStorage.removeItem('usuarioLogado');
});

const ANO = new Date().getFullYear();

const nomesDosMeses = {
    janeiro: 'Janeiro',
    fevereiro: 'Fevereiro',
    marco: 'Março',
    abril: 'Abril',
    maio: 'Maio',
    junho: 'Junho',
    julho: 'Julho',
    agosto: 'Agosto',
    setembro: 'Setembro',
    outubro: 'Outubro',
    novembro: 'Novembro',
    dezembro: 'Dezembro'
};

//comeca com 1 em janeiro e adiciona mais 1 a casa mes
const idsDosMeses = Object.keys(nomesDosMeses);

const tituloPagina = document.getElementById('tituloPagina');
const gradeMeses = document.getElementById('gradeMeses');
const secoesMeses = document.querySelectorAll('.conteudoMes section');
const mesReferencia = document.getElementById('mesReferencia');

//cria uma nova linha para inserir os gastos, ou mostra os que ja foram colocados
function novaLinha(item = {}, mes) {
    const tr = document.createElement('tr');
    tr.innerHTML =
        '<td><input type="date" class="campoData"></td>' +
        '<td><input type="text" class="campoNome" maxlength="40"></td>' +
        '<td><input type="text" class="campoDescricao" maxlength="80"></td>' +
        '<td><input type="number" class="campoValor" step="0.01" min="0" placeholder="R$0,00"></td>' +
        //categorias mais basicas
        '<td><select class="campoCategoria">' +
        '<option value="casa">Casa</option>' +
        '<option value="alimentacao">Alimentação</option>' +
        '<option value="saude">Saúde</option>' +
        '<option value="planos">Planos</option>' +
        '<option value="comprinhas">Comprinhas</option>' +
        '</select></td>' +
        // fixo, variável ou investimento
        '<td><select class="campoTipo">' +
        '<option value="fixo">Fixo</option>' +
        '<option value="variavel">Variável</option>' +
        '<option value="investimento">Investimento</option>' +
        '</select></td>' +
        '<td><button type="button" class="btn btn-roxo-sem-fundo-excluir btnExcluir">Excluir</button></td>';

    //verifica se a data esta no passado ou no futuro
    const mm = String(mes).padStart(2, '0');
    const ultimoDia = String(new Date(ANO, mes, 0).getDate()).padStart(2, '0');
    const campoData = tr.querySelector('.campoData');
    campoData.min = ANO + '-' + mm + '-01';
    campoData.max = ANO + '-' + mm + '-' + ultimoDia;

    // preenche com o que veio do localStorage
    campoData.value = item.data || '';
    tr.querySelector('.campoNome').value = item.nome || '';
    tr.querySelector('.campoDescricao').value = item.descricao || '';
    tr.querySelector('.campoValor').value = item.valor || '';
    tr.querySelector('.campoCategoria').value = item.categoria || '';
    tr.querySelector('.campoTipo').value = item.tipo || 'Fixo';

    ligarCor(tr.querySelector('.campoCategoria'));
    return tr;
}

// A cor do select acompanha a categoria do css
function ligarCor(select) {
    select.addEventListener('change', Cor);
    Cor();

    function Cor() {
        select.className = 'campoCategoria ' + select.value;
    }
}

//le as linhas da tabela, valida e devolve a lista de gastos
function lerTabela(corpoTabela) {
    const lista = [];
    let valido = true;

    corpoTabela.querySelectorAll('tr').forEach((tr) => {
        const data = tr.querySelector('.campoData');
        const nome = tr.querySelector('.campoNome');
        const valor = tr.querySelector('.campoValor');

        //caso seja uma linha branca, onde nao tiver nenhum dado ignora
        if (!data.value && !nome.value.trim() && !valor.value) return;

        const erros = [
            [data, !data.value || data.value < data.min || data.value > data.max],
            [nome, nome.value.trim().length < 2],
            [valor, !(Number(valor.value) > 0)]
        ];
        erros.forEach(([campo, temErro]) => {
            campo.classList.toggle('is-invalid', temErro);
            if (temErro) valido = false;
        });

        lista.push({
            data: data.value,
            nome: nome.value.trim(),
            descricao: tr.querySelector('.campoDescricao').value.trim(),
            valor: Number(valor.value),
            categoria: tr.querySelector('.campoCategoria').value,
            tipo: tr.querySelector('.campoTipo').value
        });
    });

    return { lista, valido };
}

//grava o que foi inserido no localStorage
function salvar(secao, corpoTabela, mes) {
    const { lista, valido } = lerTabela(corpoTabela);
    if (!valido) {
        mostrarMensagem(secao, 'Corrija os campos em vermelho: data dentro do mês, nome e valor maior que zero.', 'danger');
        return;
    }
    salvarGastosDoMes(ANO, mes, lista);
    mostrarMensagem(secao, 'Planejamento de ' + nomesDosMeses[secao.id] + ' salvo com sucesso!', 'success');
}

//mostra uma mensagem
function mostrarMensagem(secao, texto, tipo) {
    const area = secao.querySelector('.mensagem');
    if (!area) { alert(texto); return; }

    area.innerHTML = '';
    const aviso = document.createElement('div');
    aviso.className = 'alert alert-' + tipo;
    aviso.setAttribute('role', 'alert');
    aviso.textContent = texto;
    area.appendChild(aviso);
    setTimeout(() => { area.innerHTML = ''; }, 4000);
}

function montarSecao(secao) {
    const nome = nomesDosMeses[secao.id];
    const mes = idsDosMeses.indexOf(secao.id) + 1;
    secao.innerHTML = '';
    secao.appendChild(mesReferencia.content.cloneNode(true));
    secao.querySelector('.tituloMes').textContent = 'Planejamento ' + nome;

    const corpoTabela = secao.querySelector('tbody');

    //o que foi salvo a partir da ordem da data
    gastosDoMes(ANO, mes)
        .slice()
        .sort((a, b) => a.data.localeCompare(b.data))
        .forEach((item) => corpoTabela.appendChild(novaLinha(item, mes)));

    function adicionar() {
        corpoTabela.appendChild(novaLinha({}, mes));
    }

    //verifica se o botao existe
    secao.querySelector('.botaoAdicionar')?.addEventListener('click', adicionar);
    secao.querySelector('.botaoVoltar')?.addEventListener('click', mostrarGrade);
    secao.querySelector('.botaoSalvar')?.addEventListener('click', () => salvar(secao, corpoTabela, mes));

    //botao excluir
    corpoTabela.addEventListener('click', (evento) => {
        const botao = evento.target.closest('.btnExcluir');
        if (!botao) return;
        botao.closest('tr').remove();
        mostrarMensagem(secao, 'Linha removida. Clique em Salvar para confirmar.', 'warning');
    });

    if (!secao.querySelector('.botaoSalvar') && secao.id === 'janeiro') {
        console.error('planejamento.js: falta o botão com class="botaoSalvar" no <template id="mesReferencia">.');
    }
}

function mostrarMes(id) {
    gradeMeses.classList.add('d-none');
    tituloPagina.classList.add('d-none');
    secoesMeses.forEach((secao) => {
        sRemove(secao, id);
    });
}

function sRemove(secao, id){
    secao.classList.toggle('d-none', secao.id !== id);
}

function mostrarGrade() {
    gradeMeses.classList.remove('d-none');
    tituloPagina.classList.remove('d-none');
    secoesMeses.forEach(sAdiciona);
}

function sAdiciona(secao){
    secao.classList.add('d-none');
}


secoesMeses.forEach(montarSecao);
mostrarGrade();

document.querySelectorAll('.cardMes').forEach((link) => {
    link.addEventListener('click', (evento) => {
        evento.preventDefault();
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
            mostrarMes(href.substring(1));
        }
    });
});