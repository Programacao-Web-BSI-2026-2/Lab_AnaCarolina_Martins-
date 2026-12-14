import { ItemCompra, ControleOrcamento } from "./models.js";
import { ComprasApi } from "./api.js";

const LIMITE = 100;

let itens = [];

const api = new ComprasApi();

const orcamento = new ControleOrcamento(LIMITE);


const inputNome = document.querySelector("#nome");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");
const inputCategoria = document.querySelector("#categoria");


const btnAdicionar = document.querySelector("#btn-adicionar");
const btnDesfazer = document.querySelector("#btn-desfazer");
const btnLimpar = document.querySelector("#btn-limpar");


const mensagemEl = document.querySelector("#mensagem");
const qtdItensEl = document.querySelector("#qtd-itens");
const totalEl = document.querySelector("#total");
const saldoEl = document.querySelector("#saldo");
const descontoEl = document.querySelector("#desconto");
const statusEl = document.querySelector("#status-orcamento");
const listaEl = document.querySelector("#lista");



function atualizarTela() {

  listaEl.textContent = "";

  for (const item of itens) {

    const li = document.createElement("li");

    li.textContent = item.formatarTexto();

    listaEl.appendChild(li);

  }

  const resumo = orcamento.calcularResumo(itens);

  qtdItensEl.textContent = resumo.quantidadeItens;

  totalEl.textContent = `R$ ${resumo.total.toFixed(2)}`;

  saldoEl.textContent = `R$ ${resumo.saldo.toFixed(2)}`;

  if (resumo.valorComDesconto !== null) {

    descontoEl.textContent =
      `Com 10% de desconto: R$ ${resumo.valorComDesconto.toFixed(2)}`;

  } else {

    descontoEl.textContent = "";

  }

  if (resumo.estourado) {

    statusEl.textContent = "Orçamento estourado!";

    statusEl.classList.add("alerta");

  } else {

    statusEl.textContent = "Dentro do orçamento";

    statusEl.classList.remove("alerta");

  }

}



async function carregarLista() {

  mensagemEl.textContent = "Carregando lista...";

  try {

    const dados = await api.listar();

   
    itens = dados.map((dado) => new ItemCompra(dado));

    if (itens.length === 0) {

      mensagemEl.textContent = "Nenhum item na lista.";

    } else {

      mensagemEl.textContent = "";

    }

  } catch (erro) {

    mensagemEl.textContent = erro.message;

    console.error("Erro ao carregar a lista:", erro);

  } finally {

    atualizarTela();

  }

}



btnAdicionar.addEventListener("click", async function() {

  const nome = inputNome.value.trim();

  const preco = Number(inputPreco.value);

  const quantidade = Number(inputQuantidade.value);

  const categoriaValor = inputCategoria.value.trim();

 
  if (nome === "") {

    mensagemEl.textContent = "Informe o nome do item.";

    return;

  }

  if (!Number.isFinite(preco) || preco <= 0) {

    mensagemEl.textContent = "Informe um preço maior que zero.";

    return;

  }

  if (!Number.isFinite(quantidade) || quantidade < 1) {

    mensagemEl.textContent = "Informe uma quantidade maior que zero.";

    return;

  }


  const payload = {

    nome,
    preco,
    quantidade,

    detalhes: categoriaValor ? { categoria: categoriaValor } : null

  };

  mensagemEl.textContent = "Salvando item...";

  try {

    const itemCriado = await api.criar(payload);

    
    itens = [...itens, new ItemCompra(itemCriado)];

    atualizarTela();

    inputNome.value = "";
    inputPreco.value = "";
    inputQuantidade.value = "1";
    inputCategoria.value = "";

    inputNome.focus();

    mensagemEl.textContent = "Item adicionado com sucesso!";

  } catch (erro) {

    mensagemEl.textContent = erro.message;

    console.error("Erro ao adicionar item:", erro);

  }

});


btnDesfazer.addEventListener("click", function() {

  itens = itens.slice(0, -1);

  atualizarTela();

  mensagemEl.textContent = "";

});



btnLimpar.addEventListener("click", function() {

  itens = [];

  atualizarTela();

  mensagemEl.textContent = "";

});



carregarLista();
