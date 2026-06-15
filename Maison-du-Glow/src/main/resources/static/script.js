// --- CONFIGURAÇÃO DO BANCO DE DADOS (JAVA + H2) ---
const API_URL = "http://localhost:8080/api/passos";
// --------------------------------------------------

let cursoSelecionadoId = "maquiagem-essencial"; 
let passosAtuaisDoCurso = {}; 
let passoAtual = 1;
let pontosGlow = 0;
let totalEtapas = 0;
const produtosMarcados = new Set();

// Elementos do HTML
const telaHome = document.getElementById('tela-home');
const telaTutorial = document.getElementById('tela-tutorial');
const telaAdmin = document.getElementById('tela-admin');
const btnIniciar = document.getElementById('btn-iniciar-tutorial');
const btnEntrarAdmin = document.getElementById('btn-entrar-admin');
const btnVoltarHome = document.getElementById('btn-voltar-home');
const btnSairAdmin = document.getElementById('btn-sair-admin');

// Função para Carregar os Passos do Banco de Dados H2
function carregarPassosDoBanco(cursoId) {
    fetch(`${API_URL}/curso/${cursoId}`)
    .then(res => res.json())
    .then(dados => {
        if (dados.length === 0) {
            alert("Nenhum passo cadastrado no banco H2 ainda!");
            return;
        }

        passosAtuaisDoCurso = {};
        dados.forEach((item, index) => {
            passosAtuaisDoCurso[index + 1] = {
                categoria: item.categoria,
                titulo: item.titulo,
                instrucoes: item.instrucoes.split("\n"), 
                produtos: item.produtos.split(","),
                videoSrc: item.videoUrl 
            };
        });

        totalEtapas = Object.keys(passosAtuaisDoCurso).length;
        passoAtual = 1;
        
        telaHome.classList.remove('ativa');
        telaTutorial.classList.add('ativa');
        
        mostrarPasso(passoAtual);
    })
    .catch(erro => {
        console.error("Erro ao buscar dados do Java:", erro);
        alert("Erro ao ligar ao servidor Java. O teu terminal está ligado?");
    });
}

// Função do Painel Admin para Salvar no Banco H2
function salvarNovoPassoNoBanco(evento) {
    evento.preventDefault();

    const categoria = document.getElementById('admin-categoria')?.value || "Etapa";
    const titulo = document.getElementById('admin-titulo')?.value;
    const instrucoes = document.getElementById('admin-instrucoes')?.value;
    const produtos = document.getElementById('admin-produtos')?.value;
    const arquivoVideo = document.getElementById('admin-video-file')?.files[0];

    if (!titulo || !instrucoes || !arquivoVideo) {
        alert("Por favor, preenche o título, instruções e seleciona um vídeo!");
        return;
    }

    const formData = new FormData();
    formData.append("cursoId", cursoSelecionadoId);
    formData.append("categoria", categoria);
    formData.append("titulo", titulo);
    formData.append("instrucoes", instrucoes);
    formData.append("produtos", produtos);
    formData.append("video", arquivoVideo);

    fetch(`${API_URL}/criar`, {
        method: "POST",
        body: formData
    })
    .then(res => res.text())
    .then(mensagem => {
        alert(mensagem); // Exibe: "Sucesso! Passo e vídeo salvos no banco H2."
        document.getElementById('form-admin-passo').reset();
    })
    .catch(erro => console.error("Erro ao salvar no Java:", erro));
}

// --- CONECTAR BOTÕES AOS DIÁLOGOS ---
if (btnIniciar) {
    btnIniciar.addEventListener('click', () => carregarPassosDoBanco(cursoSelecionadoId));
}
if (btnEntrarAdmin) {
    btnEntrarAdmin.addEventListener('click', () => {
        telaHome.classList.remove('ativa');
        telaAdmin.classList.add('ativa');
    });
}
if (btnSairAdmin || btnVoltarHome) {
    const voltar = () => {
        telaAdmin.classList.remove('ativa');
        telaTutorial.classList.remove('ativa');
        telaHome.classList.add('ativa');
    };
    btnSairAdmin?.addEventListener('click', voltar);
    btnVoltarHome?.addEventListener('click', voltar);
}

// Configuração do formulário de envio
document.getElementById('form-admin-passo')?.addEventListener('submit', salvarNovoPassoNoBanco);

// MANTÉM O RESTANTE DAS TUAS FUNÇÕES ORIGINAIS DE RENDERIZAÇÃO ABAIXO...
// (mostrarPasso, atualizarChecklistPontos, fecharModal, etc.)