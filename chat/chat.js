const firebaseConfig = {
  apiKey: "AIzaSyCTFyuZg_C5b98H1GwVOr3cVsP1eBOgnVw",
  authDomain: "primeiros-socorros-eef5d.firebaseapp.com",
  projectId: "primeiros-socorros-eef5d",
  storageBucket: "primeiros-socorros-eef5d.firebasestorage.app",
  messagingSenderId: "642814215077",
  appId: "1:642814215077:web:41a1470ea404540f8fde4c"
};
const chaveRecaptcha = "6Ldqk0QuAAAAAJp4jwUXz9Sdc5e3QMu7M7NRvemP";
const htmlChat = `
<section id="lumina-chat" hidden aria-label="Assistente de primeiros socorros">
<div class="lumina-header">
<div><strong>Assistente de Primeiros Socorros</strong>
<small>Tire dúvidas sobre os conteúdos do site</small></div>
<button id="lumina-fechar" type="button"
aria-label="Fechar chat">&times;</button>
</div>
<div id="lumina-mensagens" aria-live="polite">
<div class="lumina-mensagem assistente">Olá! Sou a assistente virtual do projeto. Posso explicar noções básicas de primeiros socorros. Em uma emergência real, ligue 192 (SAMU) ou 193 (Bombeiros).</div>
</div>
<div class="lumina-aviso">
Atendimento por IA, apenas educativo. Não envie dados pessoais.
</div>
<form id="lumina-formulario">
<input type="text" id="lumina-pergunta"
placeholder="Digite sua dúvida..." aria-label="Sua mensagem"
maxlength="1000" autocomplete="off" required>
<button id="lumina-enviar" type="submit">Enviar</button>
</form>
</section>
`;
let conversa;
let carregado = false;
let appCheck;
const botao = document.createElement("button");
botao.id = "lumina-abrir";
botao.type = "button";
botao.textContent = "Tire suas dúvidas";
botao.setAttribute("aria-expanded", "false");
document.body.appendChild(botao);
botao.addEventListener("click", async () => {
 if (!carregado) {
 document.body.insertAdjacentHTML("beforeend", htmlChat);
 configurarChat();
 carregado = true;
 }
 const janela = document.getElementById("lumina-chat");
 janela.hidden = !janela.hidden;
 botao.setAttribute("aria-expanded", String(!janela.hidden));
 if (!janela.hidden) document.getElementById("lumina-pergunta").focus();
});
async function iniciarIA() {
 const { initializeApp } = await import(
 "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js");
 const { initializeAppCheck, ReCaptchaEnterpriseProvider,
 getToken } = await import(
 "https://www.gstatic.com/firebasejs/13.4.0/firebase-app-check.js");
 const { getAI, getGenerativeModel, GoogleAIBackend } = await import(
 "https://www.gstatic.com/firebasejs/13.4.0/firebase-ai.js");
 const app = initializeApp(firebaseConfig);
 if (!appCheck) {
 appCheck = initializeAppCheck(app, {
 provider: new ReCaptchaEnterpriseProvider(chaveRecaptcha),
 isTokenAutoRefreshEnabled: true
 });
 }
 try {
 await getToken(appCheck, true);
 console.log("App Check validado com sucesso!");
 } catch (erro) {
 console.error("Falha na validação do App Check:", erro);
 throw erro;
 }
 const ai = getAI(app, { backend: new GoogleAIBackend() });
 const modelo = getGenerativeModel(ai, {
 model: "gemini-3.8-flash",
 systemInstruction: `
 Você é a assistente virtual do site educativo "Primeiros Socorros",
 um projeto escolar da Socorrista Janaina Souza.
 Seja simpática, clara e acolhedora. Responda em português do Brasil,
 com respostas curtas e linguagem simples.
 Explique apenas noções básicas: segurança da cena, pedir ajuda,
 engasgo, sangramentos, queimaduras e desmaio.
 Se a pessoa descrever uma situação de emergência real, a primeira
 orientação deve ser ligar para o SAMU (192) ou os Bombeiros (193).
 Não faça diagnóstico e não indique remédios ou doses.
 Lembre que o conteúdo é educativo e não substitui treinamento prático.
 Se não souber algo, diga isso.
 Não solicite dados pessoais, senhas ou dados bancários.
 `,
 generationConfig: { temperature: 0.7, maxOutputTokens: 1024 }
 });
 return modelo.startChat();
}
function configurarChat() {
 const janela = document.getElementById("lumina-chat");
 const fechar = document.getElementById("lumina-fechar");
 const formulario = document.getElementById("lumina-formulario");
 const campo = document.getElementById("lumina-pergunta");
 const enviar = document.getElementById("lumina-enviar");
 fechar.addEventListener("click", () => {
 janela.hidden = true;
 botao.setAttribute("aria-expanded", "false");
 botao.focus();
 });
 formulario.addEventListener("submit", async (evento) => {
 evento.preventDefault();
 const pergunta = campo.value.trim();
 if (!pergunta || enviar.disabled) return;
 adicionarMensagem(pergunta, "cliente");
 campo.value = "";
 enviar.disabled = true;
 campo.disabled = true;
 const carregando = adicionarMensagem("Digitando...", "assistente");
 try {
 if (!conversa) conversa = await iniciarIA();
 const resultado = await conversa.sendMessage(pergunta);
 const resposta = resultado.response.text();
 carregando.textContent = resposta ||
 "Não consegui gerar uma resposta.";
 } catch (erro) {
 console.error("Erro na Lumina Assistente:", erro);
 carregando.textContent = "Desculpe! Não consegui responder agora. " +
 "Tente novamente em alguns instantes.";
 } finally {
 enviar.disabled = false;
 campo.disabled = false;
 const mensagens = document.getElementById("lumina-mensagens");
 mensagens.scrollTop = mensagens.scrollHeight;
 if (!janela.hidden) campo.focus();
 }
 });
}
function adicionarMensagem(texto, tipo) {
 const mensagens = document.getElementById("lumina-mensagens");
 const mensagem = document.createElement("div");
 mensagem.className = `lumina-mensagem ${tipo}`;
 mensagem.textContent = texto;
 mensagens.appendChild(mensagem);
 mensagens.scrollTop = mensagens.scrollHeight;
 return mensagem;
}
