const API = "/vacinas";
const $ = (id) => document.getElementById(id);
const formulario = $("formulario");

let idEmEdicao = null; // null = cadastrando; número = editando
let ultimaConsulta = 0; // ignora respostas de buscas antigas
let esperaBusca;

function hoje() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
formulario.dataAplicacao.max = hoje();

// Faz a chamada à API e transforma qualquer falha em uma mensagem legível
async function chamarApi(url, opcoes) {
  let resposta;
  try {
    resposta = await fetch(url, opcoes);
  } catch {
    throw new Error("Sem conexão com o servidor. Verifique se o back-end está rodando.");
  }
  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok || dados === null) {
    throw new Error(dados?.erros?.join("\n") ?? `Erro inesperado (${resposta.status}).`);
  }
  return dados;
}

// Mostra apenas um estado por vez
function mostrarEstado(estado) {
  for (const id of ["carregando", "vazio", "erro", "tabela"]) $(id).hidden = id !== estado;
}

function mostrarMensagem(texto, tipo) {
  $("mensagem").textContent = texto;
  $("mensagem").className = `largo ${tipo}`;
  $("mensagem").hidden = !texto;
}

async function carregar() {
  const consulta = ++ultimaConsulta;
  const busca = $("busca").value.trim();
  mostrarEstado("carregando");
  $("total").textContent = "–";
  try {
    const registros = await chamarApi(`${API}?busca=${encodeURIComponent(busca)}`);
    if (consulta !== ultimaConsulta) return;
    // Contador calculado a partir dos registros retornados
    $("total").textContent = registros.length;
    $("linhas").replaceChildren(...registros.map(criarLinha));
    $("vazio").textContent = busca ? "Nenhum registro encontrado para essa busca." : "Nenhuma aplicação cadastrada ainda.";
    mostrarEstado(registros.length ? "tabela" : "vazio");
  } catch (erro) {
    if (consulta !== ultimaConsulta) return;
    $("erro-texto").textContent = erro.message;
    mostrarEstado("erro");
  }
}

function botao(texto, classe, acao) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = texto;
  b.className = classe;
  b.addEventListener("click", acao);
  return b;
}

// textContent impede que um texto digitado seja executado como HTML (XSS)
function criarLinha(r) {
  const linha = document.createElement("tr");
  const data = r.dataAplicacao.split("-").reverse().join("/");
  for (const valor of [r.pacienteNome, r.pacienteDocumento, r.vacinaNome, r.dose, data]) {
    linha.insertCell().textContent = valor;
  }
  const acoes = document.createElement("div");
  acoes.className = "acoes";
  acoes.append(botao("Editar", "secundario", () => editar(r)), botao("Excluir", "perigo", () => excluir(r)));
  linha.insertCell().append(acoes);
  return linha;
}

function editar(registro) {
  idEmEdicao = registro.id;
  for (const campo of ["pacienteNome", "pacienteDocumento", "vacinaNome", "dose", "dataAplicacao"]) {
    formulario[campo].value = registro[campo];
  }
  $("titulo-form").textContent = "Editar aplicação";
  $("salvar").textContent = "Salvar alterações";
  $("cancelar").hidden = false;
  mostrarMensagem("", "");
  formulario.scrollIntoView({ behavior: "smooth" });
  formulario.pacienteNome.focus();
}

function limparFormulario() {
  idEmEdicao = null;
  formulario.reset();
  $("titulo-form").textContent = "Nova aplicação";
  $("salvar").textContent = "Cadastrar";
  $("cancelar").hidden = true;
}

async function excluir(r) {
  if (!confirm(`Excluir a aplicação de ${r.vacinaNome} (${r.dose}) de ${r.pacienteNome}?`)) return;
  try {
    await chamarApi(`${API}/${r.id}`, { method: "DELETE" });
    if (idEmEdicao === r.id) limparFormulario();
    mostrarMensagem("Registro excluído.", "sucesso");
  } catch (erro) {
    mostrarMensagem(erro.message, "falha");
  }
  carregar();
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const editando = idEmEdicao !== null;
  $("salvar").disabled = true; // evita registro duplicado por clique duplo
  mostrarMensagem("", "");
  try {
    await chamarApi(editando ? `${API}/${idEmEdicao}` : API, {
      method: editando ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(formulario))),
    });
    limparFormulario();
    mostrarMensagem(editando ? "Registro atualizado." : "Aplicação cadastrada.", "sucesso");
    carregar();
  } catch (erro) {
    mostrarMensagem(erro.message, "falha");
  } finally {
    $("salvar").disabled = false;
  }
});

$("cancelar").addEventListener("click", () => {
  limparFormulario();
  mostrarMensagem("", "");
});
$("tentar").addEventListener("click", carregar);
$("busca").addEventListener("input", () => {
  clearTimeout(esperaBusca);
  esperaBusca = setTimeout(carregar, 300);
});

carregar();
