const produtos = [
  { id: 1, nome: "Teclado Mecânico RGB", preco: 249.90, imagem: "./imgs/teclado.jpg" },
  { id: 2, nome: "Mouse Gamer 12000 DPI", preco: 129.90, imagem: "./imgs/mouse.jpg" },
  { id: 3, nome: "Headset 7.1 Surround", preco: 319.00, imagem: "./imgs/headset.jpg" },
  { id: 4, nome: "Monitor 24'' 144Hz", preco: 1099.00, imagem: "./imgs/monitor.jpg" },
  { id: 5, nome: "Webcam Full HD", preco: 189.50, imagem: "./imgs/webcam.jpg" },
  { id: 6, nome: "Mousepad Extra Grande", preco: 59.90, imagem: "./imgs/mousepad.jpg" }
];

let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

const vitrine = document.getElementById("vitrine");
const listaCarrinho = document.getElementById("lista-carrinho");
const totalCarrinho = document.getElementById("total-carrinho");
const btnFinalizar = document.getElementById("btn-finalizar");
const msgCarrinho = document.getElementById("msg-carrinho");

const checkout = document.getElementById("checkout");
const totalCheckout = document.getElementById("total-checkout");
const formEntrega = document.getElementById("form-entrega");
const inputCep = document.getElementById("input-cep");
const btnCep = document.getElementById("btn-cep");
const msgCep = document.getElementById("msg-cep");
const inputRua = document.getElementById("input-rua");
const inputBairro = document.getElementById("input-bairro");
const inputCidade = document.getElementById("input-cidade");
const inputNumero = document.getElementById("input-numero");

const confirmacao = document.getElementById("confirmacao");
const msgConfirmacao = document.getElementById("msg-confirmacao");

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function calcularTotal() {
  return carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
}

function salvarCarrinho() {
  localStorage.setItem("carrinho", JSON.stringify(carrinho));
}

function mostrarMensagem(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = "mensagem " + tipo;
}

function renderizarProdutos() {
  vitrine.innerHTML = ""; 

  produtos.forEach((produto) => {
    const card = document.createElement("article"); 
    card.className = "card";


    card.innerHTML = `
      <img src="${produto.imagem}" alt="${produto.nome}">
      <div class="card-corpo">
        <h3>${produto.nome}</h3>
        <p class="preco">${formatarPreco(produto.preco)}</p>
        <button type="button">Adicionar ao Carrinho</button>
      </div>
    `;


    card.querySelector("button").addEventListener("click", () => {
      adicionarAoCarrinho(produto.id);
    });

    vitrine.appendChild(card); 
  });
}

function adicionarAoCarrinho(id) {
  const itemExistente = carrinho.find((item) => item.id === id);

  if (itemExistente) {
    itemExistente.quantidade++; 
  } else {
    const produto = produtos.find((p) => p.id === id);
    carrinho.push({ ...produto, quantidade: 1 }); 
  }

  salvarCarrinho();
  renderizarCarrinho();
  mostrarMensagem(msgCarrinho, "", "");
}

function removerDoCarrinho(id) {
  carrinho = carrinho.filter((item) => item.id !== id);
  salvarCarrinho();
  renderizarCarrinho();
}

function renderizarCarrinho() {
  listaCarrinho.innerHTML = "";

  if (carrinho.length === 0) {
    listaCarrinho.innerHTML = "<li>Seu carrinho está vazio.</li>";
  }

  carrinho.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${item.nome} (x${item.quantidade})<br>
      ${formatarPreco(item.preco * item.quantidade)}</span>
      <button type="button" class="btn-remover">Remover</button>
    `;
    li.querySelector("button").addEventListener("click", () => {
      removerDoCarrinho(item.id);
    });
    listaCarrinho.appendChild(li);
  });

  totalCarrinho.textContent = formatarPreco(calcularTotal());

  if (carrinho.length === 0) {
    checkout.hidden = true;
  } else {
    totalCheckout.textContent = formatarPreco(calcularTotal());
  }
}

btnFinalizar.addEventListener("click", () => {
  if (carrinho.length === 0) {
    mostrarMensagem(msgCarrinho, "Adicione pelo menos 1 item ao carrinho.", "erro");
    return; 
  }
  totalCheckout.textContent = formatarPreco(calcularTotal());
  confirmacao.hidden = true;
  checkout.hidden = false;        
  checkout.scrollIntoView({ behavior: "smooth" });
});

async function buscarEndereco(cep) {
  const cepLimpo = cep.replace(/\D/g, "");

  if (cepLimpo.length !== 8) {
    mostrarMensagem(msgCep, "CEP inválido. Digite 8 números.", "erro");
    return;
  }

  mostrarMensagem(msgCep, "Buscando endereço...", "sucesso");

  try {
    const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);

    if (!resposta.ok) {
      throw new Error("Erro de rede"); 
    }

    const dados = await resposta.json(); 

    if (dados.erro) {
      mostrarMensagem(msgCep, "CEP não encontrado.", "erro");
      return;
    }

    inputRua.value = dados.logradouro;
    inputBairro.value = dados.bairro;
    inputCidade.value = `${dados.localidade}/${dados.uf}`;
    mostrarMensagem(msgCep, "Endereço encontrado!", "sucesso");
    inputNumero.focus();
  } catch (erro) {
    mostrarMensagem(msgCep, "Não foi possível consultar o CEP. Tente novamente.", "erro");
  }
}

btnCep.addEventListener("click", () => {
  buscarEndereco(inputCep.value);
});

formEntrega.addEventListener("submit", (event) => {
  event.preventDefault(); 

  const total = formatarPreco(calcularTotal());
  const endereco = `${inputRua.value}, ${inputNumero.value} - ${inputCidade.value}`;

  msgConfirmacao.textContent =
    `Compra realizada com sucesso! Seu pedido no valor de ${total} será enviado para ${endereco}.`;

  carrinho = [];
  localStorage.removeItem("carrinho");


  formEntrega.reset();
  mostrarMensagem(msgCep, "", "");
  checkout.hidden = true;
  confirmacao.hidden = false;
  renderizarCarrinho();
  confirmacao.scrollIntoView({ behavior: "smooth" });
});

renderizarProdutos();
renderizarCarrinho();