// ==========================================
// CONFIGURAÇÕES DE CRIDENCIAIS (NUVEM)
// ==========================================
// 1. Configure aqui as credenciais do seu Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyD2gIt39zVrD3nowx9rsIbipLdBzevr85E",
  authDomain: "site-maquigem.firebaseapp.com",
  projectId: "site-maquigem",
  storageBucket: "site-maquigem.firebasestorage.app",
  messagingSenderId: "716811638328",
  appId: "1:716811638328:web:387d09c146cfc1fdf0b8cd"    
};

// 2. Configure aqui os dados públicos de upload do Cloudinary
const CLOUDINARY_CLOUD_NAME = "dx27motiw";
const CLOUDINARY_UPLOAD_PRESET = "sougfinv";

// Inicialização do Firebase Firestore
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// ==========================================
// ESTADO GLOBAL DA APLICAÇÃO
// ==========================================
let cursosDisponiveis = {}; // Preenchido dinamicamente a partir do Firebase

let cursoSelecionadoId = "";
let passoAtual = 1;
let pontosGlow = 0;
let totalEtapas = 0;
const produtosMarcados = new Set();
const senhaCorretaAdmin = "glow123";

let codigoCupomGlobal = "MAISONGLOW20";
let pontosPorChecklistGlobal = 25;

// Mapeamento de Elementos do DOM
const telaHome = document.getElementById('tela-home');
const telaTutorial = document.getElementById('tela-tutorial');
const telaAdmin = document.getElementById('tela-admin');

const btnIniciar = document.getElementById('btn-iniciar-tutorial');
const btnEntrarAdmin = document.getElementById('btn-entrar-admin');
const botoesVoltarHome = document.querySelectorAll('.btn-voltar-home');
const btnVoltarGeralAdmin = document.getElementById('btn-voltar-da-admin');

const seletorCursoHome = document.getElementById('selecionar-curso-home');
const seletorCursoAdmin = document.getElementById('selecionar-curso-admin');

const cardConteudo = document.getElementById('card-conteudo');
const btnBack = document.getElementById('btn-back');
const btnNext = document.getElementById('btn-next');
const barraProgressoTopo = document.getElementById('barra-progresso-topo');
const numPontosGlow = document.getElementById('pontos-glow');
const midiaDinamicaContent = document.getElementById('midia-dinamica-content');
const legendaDinamica = document.getElementById('legenda-dinamica');
const btnTema = document.getElementById('toggle-tema');
const modal = document.getElementById('modal-recompensa');
const btnFecharModal = document.getElementById('btn-fechar-modal');
const containerMarcadores = document.getElementById('container-marcadores-dinamicos');
const elementCodigoCupomModal = document.getElementById('codigo-cupom');

const formCriarCurso = document.getElementById('form-criar-curso');
const formCriarPasso = document.getElementById('form-criar-passo');
const formConfigGerais = document.getElementById('form-config-gerais');
const adminTotalCursos = document.getElementById('admin-total-cursos');
const adminTotalEtapas = document.getElementById('admin-total-etapas');

const configCupomInput = document.getElementById('config-cupom-input');
const configPontosInput = document.getElementById('config-pontos-input');
const txtStatusVideo = document.getElementById('status-video-upload');

const inputVideoFile = document.getElementById('add-video-file');
if(inputVideoFile) {
    inputVideoFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            if(txtStatusVideo) txtStatusVideo.innerText = `Pronto: ${file.name}`;
        } else {
            if(txtStatusVideo) txtStatusVideo.innerText = "Nenhum arquivo selecionado";
        }
    });
}

// ==========================================
// FUNÇÕES DE CARREGAMENTO & SINCRONIZAÇÃO (FIREBASE)
// ==========================================
async function carregarDadosFirebase() {
    try {
        // Puxa todos os cursos cadastrados na collection "cursos"
        const snapshotCursos = await db.collection("cursos").get();
        cursosDisponiveis = {};
        
        snapshotCursos.forEach(doc => {
            cursosDisponiveis[doc.id] = doc.data();
        });

        // Puxa as configurações gerais do app da collection "config"
        const docConfig = await db.collection("config").doc("gerais").get();
        if (docConfig.exists) {
            const dataConfig = docConfig.data();
            codigoCupomGlobal = dataConfig.codigoCupom || "MAISONGLOW20";
            pontosPorChecklistGlobal = dataConfig.pontosPorChecklist || 25;
        }

        // Renderiza e atualiza os elementos UI com base nos dados reais recebidos da nuvem
        atualizarSeletoresCursosUI();
        if (Object.keys(cursosDisponiveis).length > 0) {
            cursoSelecionadoId = Object.keys(cursosDisponiveis)[0];
            gerarTimelineMarcadores();
        }
        carregarConfiguracoesGeraisUI();

        console.log("Maison du Glow sincronizada com o Firebase com sucesso! ✨");
    } catch (erro) {
        console.error("Erro crítico ao sincronizar dados com o Firebase:", erro);
        alert("Ocorreu um problema ao conectar com o servidor da Maison du Glow.");
    }
}

function carregarConfiguracoesGeraisUI() {
    configCupomInput.value = codigoCupomGlobal;
    configPontosInput.value = pontosPorChecklistGlobal;
    elementCodigoCupomModal.innerText = codigoCupomGlobal;
}

formConfigGerais.addEventListener('submit', async (e) => {
    e.preventDefault();
    codigoCupomGlobal = configCupomInput.value.toUpperCase().trim();
    pontosPorChecklistGlobal = Number(configPontosInput.value);
    elementCodigoCupomModal.innerText = codigoCupomGlobal;

    try {
        await db.collection("config").doc("gerais").set({
            codigoCupom: codigoCupomGlobal,
            pontosPorChecklist: pontosPorChecklistGlobal
        });
        alert("Configurações Gerais atualizadas com absoluto sucesso na nuvem! ✨");
    } catch(erro) {
        console.error("Erro ao salvar configs:", erro);
        alert("Erro ao salvar configurações no banco de dados.");
    }
});

function atualizarSeletoresCursosUI() {
    seletorCursoHome.innerHTML = '';
    seletorCursoAdmin.innerHTML = '';
    
    Object.keys(cursosDisponiveis).forEach(key => {
        const optionHome = document.createElement('option');
        optionHome.value = key;
        optionHome.innerText = cursosDisponiveis[key].nome;
        seletorCursoHome.appendChild(optionHome);

        const optionAdmin = document.createElement('option');
        optionAdmin.value = key;
        optionAdmin.innerText = cursosDisponiveis[key].nome;
        seletorCursoAdmin.appendChild(optionAdmin);
    });

    adminTotalCursos.innerText = Object.keys(cursosDisponiveis).length;
}

function gerarTimelineMarcadores() {
    containerMarcadores.innerHTML = '';
    const cursoAtual = queryCursoAtivo();
    if (!cursoAtual || !cursoAtual.passos) {
        adminTotalEtapas.innerText = 0;
        return;
    }
    
    totalEtapas = Object.keys(cursoAtual.passos).length;
    adminTotalEtapas.innerText = totalEtapas;

    for (let i = 1; i <= totalEtapas; i++) {
        const dados = cursoAtual.passos[i];
        if (!dados) continue;
        const numFormatado = i < 10 ? `0${i}` : i;
        
        const marcador = document.createElement('div');
        marcador.className = 'marcador-passo';
        marcador.setAttribute('data-step', i);
        marcador.innerHTML = `<span>${numFormatado}</span><label>${dados.categoria}</label>`;
        
        marcador.addEventListener('click', (e) => {
            passoAtual = Number(e.currentTarget.getAttribute('data-step'));
            renderizarEtapa(passoAtual);
        });
        
        containerMarcadores.appendChild(marcador);
    }
}

function queryCursoAtivo() {
    return cursosDisponiveis[cursoSelecionadoId];
}

// ==========================================
// INTERAÇÕES E SUBMITS DO ADMIN (SALVAR NA NUVEM)
// ==========================================
formCriarCurso.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nomeCurso = document.getElementById('add-nome-curso').value;
    const idCurso = nomeCurso.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    if (cursosDisponiveis[idCurso]) {
        alert("Um curso com esse nome já existe! ✨");
        return;
    }

    const novoCursoEstrutura = {
        nome: nomeCurso,
        passos: {}
    };

    try {
        // Envia a criação do documento base do curso para o Firebase Firestore
        await db.collection("cursos").doc(idCurso).set(novoCursoEstrutura);
        
        // Atualiza o estado da memória local
        cursosDisponiveis[idCurso] = novoCursoEstrutura;

        formCriarCurso.reset();
        atualizarSeletoresCursosUI();
        alert(`Curso "${nomeCurso}" criado com sucesso! Adicione os passos logo abaixo. 🥂`);
    } catch (erro) {
        console.error("Erro ao criar curso no Firebase:", erro);
        alert("Houve um erro de rede ao tentar criar seu curso no Firestore.");
    }
});

formCriarPasso.addEventListener('submit', async (e) => {
    e.preventDefault();

    const cursoAlvoId = seletorCursoAdmin.value;
    if(!cursoAlvoId || !cursosDisponiveis[cursoAlvoId]) {
        alert("Por favor, selecione ou crie um curso válido de destino.");
        return;
    }
    
    const proximaEtapaNum = Object.keys(cursosDisponiveis[cursoAlvoId].passos).length + 1;
    const fileVideo = inputVideoFile.files[0];
    
    if(!fileVideo) {
        alert("Para manter o padrão luxuoso da Maison, selecione um arquivo de vídeo do seu dispositivo! 🎬");
        return;
    }

    const instrucoesArray = document.getElementById('add-instrucoes').value.split('\n').filter(linha => linha.trim() !== '');
    const produtosArray = document.getElementById('add-produtos').value.split(',').map(p => p.trim()).filter(p => p !== '');

    // Desativa o botão temporariamente dando feedback premium visual de upload
    const btnSubmit = formCriarPasso.querySelector('button[type="submit"]');
    const originalTextBtn = btnSubmit.innerHTML;
    btnSubmit.disabled = true;
    btnSubmit.innerHTML = 'Enviando Mídia e Sincronizando... <i class="fa-solid fa-circle-notch fa-spin"></i>';

    try {
        // PASSO A: Upload assíncrono do arquivo de vídeo direto para o Cloudinary
        const formDataCloudinary = new FormData();
        formDataCloudinary.append("file", fileVideo);
        formDataCloudinary.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

        const responseCloudinary = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/video/upload`, {
            method: "POST",
            body: formDataCloudinary
        });

        if(!responseCloudinary.ok) {
            throw new Error("Erro na comunicação ou resposta do Cloudinary.");
        }

        const dataCloudinary = await responseCloudinary.json();
        const urlSeguraVideoCloudinary = dataCloudinary.secure_url; // Link definitivo gerado pelo Cloudinary!

        // PASSO B: Montagem do objeto final contendo os Textos e a URL do vídeo hospedado
        const dadosNovoPasso = {
            categoria: document.getElementById('add-categoria').value,
            titulo: document.getElementById('add-titulo').value,
            instrucoes: instrucoesArray,
            produtos: produtosArray,
            legenda: document.getElementById('add-legenda').value,
            classeAvatar: "avatar-make-custom",
            videoSrc: urlSeguraVideoCloudinary
        };

        // PASSO C: Atualização parcial do documento no Firebase usando Dot Notation do Firestore
        await db.collection("cursos").doc(cursoAlvoId).update({
            [`passos.${proximaEtapaNum}`]: dadosNovoPasso
        });

        // Sincroniza localmente as modificações feitas
        cursosDisponiveis[cursoAlvoId].passos[proximaEtapaNum] = dadosNovoPasso;

        formCriarPasso.reset();
        if(txtStatusVideo) txtStatusVideo.innerText = "Nenhum arquivo selecionado";
        gerarTimelineMarcadores();
        alert(`Sucesso! Passo ${proximaEtapaNum} adicionado ao curso com seu vídeo processado no Cloudinary! 💖`);

    } catch (erro) {
        console.error("Erro crítico ao processar o passo multimídia:", erro);
        alert("Ocorreu um problema ao enviar o seu vídeo para o Cloudinary ou ao atualizar o Firebase Firestore.");
    } finally {
        // Restaura o botão administrativo ao estado inicial
        btnSubmit.disabled = false;
        btnSubmit.innerHTML = originalTextBtn;
    }
});

// ==========================================
// COMPORTAMENTO DE NAVEGAÇÃO & RENDER INTERFACE
// ==========================================
function irParaTela(telaAlvo) {
    [telaHome, telaTutorial, telaAdmin].forEach(t => t.classList.remove('ativa'));
    telaAlvo.classList.add('ativa');
    window.scrollTo(0,0);
}

btnIniciar.addEventListener('click', () => {
    cursoSelecionadoId = seletorCursoHome.value;
    const curso = queryCursoAtivo();

    if (!curso || !curso.passos || Object.keys(curso.passos).length === 0) {
        alert("Este curso ainda não possui passos cadastrados no painel administrativo! 💋");
        return;
    }

    passoAtual = 1;
    pontosGlow = 0;
    numPontosGlow.innerText = pontosGlow;
    produtosMarcados.clear();
    gerarTimelineMarcadores();
    renderizarEtapa(1);
    irParaTela(telaTutorial);
});

btnEntrarAdmin.addEventListener('click', () => {
    const tentativaSenha = prompt("Digite a senha secreta de acesso ao painel:");
    if (tentativaSenha === senhaCorretaAdmin) {
        atualizarSeletoresCursosUI();
        gerarTimelineMarcadores();
        carregarConfiguracoesGeraisUI();
        irParaTela(telaAdmin);
    } else if (tentativaSenha !== null) {
        alert("Senha incorreta, querida! Acesso negado. 💋");
    }
});

botoesVoltarHome.forEach(btn => {
    btn.addEventListener('click', () => {
        const videoAtivo = midiaDinamicaContent.querySelector('video');
        if(videoAtivo) videoAtivo.pause();
        irParaTela(telaHome);
    });
});
if(btnVoltarGeralAdmin) {
    btnVoltarGeralAdmin.addEventListener('click', () => irParaTela(telaHome));
}

function renderizarEtapa(etapa) {
    const curso = queryCursoAtivo();
    const dados = curso.passos[etapa];
    if (!dados) return;
    
    // Atualiza a legenda dinamicamente


    if (dados.videoSrc) {
    midiaDinamicaContent.innerHTML = `
        <video class="video-player-premium" src="${dados.videoSrc}" playsinline></video>
        
        <div class="video-footer-area">
            <div class="custom-controls-wrapper">
                <button id="btn-play-pause-custom">
                    <i class="fa-solid fa-play"></i>
                </button>
                <div class="progress-bar-container" id="progress-container-custom">
                    <div class="progress-bar-fill" id="progress-fill-custom"></div>
                </div>
                <div class="time-display">
                    <span id="current-time-custom">00:00</span> / <span id="total-time-custom">00:00</span>
                </div>
            </div>
            <div class="legenda-passo">
                <p id="legenda-dinamica">${dados.legenda}</p>
            </div>
        </div>
    `;

    inicializarControlesVideoMaison();
}
     else {
        // Se for o avatar ilustrativo (manter suporte se necessário)
        midiaDinamicaContent.innerHTML = `
            <div class="avatar-make-container">
                <div id="avatar-ilustracao" class="${dados.classeAvatar}"></div>
            </div>
        `;
        // Esconde o footer de vídeo original se o passo não tiver vídeo
        const videoWrapper = document.getElementById('midia-container-wrapper');
        const legendaNativa = videoWrapper.querySelector('.legenda-passo');
        if(legendaNativa) legendaNativa.style.display = 'block'; // Mostra a legenda padrão fora do footer
    }

    // === GERAÇÃO DA LISTA DE INSTRUÇÕES ===
    let htmlInstrucoes = '';
    dados.instrucoes.forEach((ins, idx) => {
        htmlInstrucoes += `<li><span class="num">${idx + 1}</span><p>${ins}</p></li>`;
    });

    // === GERAÇÃO DA GRID DE PRODUTOS (CHECKLIST) ===
    let htmlProdutos = '';
    dados.produtos.forEach(prod => {
        const idUnico = `${cursoSelecionadoId}-${etapa}-${prod.replace(/\s+/g, '-').toLowerCase()}`;
        const checado = produtosMarcados.has(idUnico) ? 'checked' : '';
        htmlProdutos += `
            <label class="check-premium-label">
                <input type="checkbox" data-prod-id="${idUnico}" class="check-make" ${checado}>
                ${prod}
            </label>
        `;
    });

    // Atualiza o conteúdo do card de instruções
    cardConteudo.innerHTML = `
        <div class="passo-header">
            <span class="tag">${dados.categoria}</span>
            <h2>${dados.titulo}</h2>
        </div>
        <ul class="instrucoes-lista">
            ${htmlInstrucoes}
        </ul>
        <div class="necessaire-box">
            <h4>Sua Nécessaire Interativa</h4>
            <div class="grid-checks">
                ${htmlProdutos}
            </div>
        </div>
    `;

    // Vincula os eventos novamente aos novos elementos criados
    vincularEventosCheckboxes();
    atualizarComponentesInterface();
}

// === NOVA FUNÇÃO: LÓGICA DE CONTROLES CUSTOMIZADOS ===
function inicializarControlesVideoMaison() {
    const video = midiaDinamicaContent.querySelector('video');
    const btnPlayPause = document.getElementById('btn-play-pause-custom');
    const progressContainer = document.getElementById('progress-container-custom');
    const progressFill = document.getElementById('progress-fill-custom');
    const currentTimeEl = document.getElementById('current-time-custom');
    const totalTimeEl = document.getElementById('total-time-custom');

    if(!video || !btnPlayPause) return;

    // Função auxiliar para formatar segundos em MM:SS
    const formatTime = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // 1. Play / Pause - Botão e clique no vídeo
    const togglePlay = () => {
        if (video.paused) {
            video.play();
            btnPlayPause.innerHTML = '<i class="fa-solid fa-pause"></i>';
        } else {
            video.pause();
            btnPlayPause.innerHTML = '<i class="fa-solid fa-play"></i>';
        }
    };
    btnPlayPause.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay); // Clique no vídeo também dá pause/play

    // 2. Atualizar Barra de Progresso e Tempo Atual
    video.addEventListener('timeupdate', () => {
        // Atualiza o trilho rosa
        if (video.duration) {
            const percentage = (video.currentTime / video.duration) * 100;
            progressFill.style.width = `${percentage}%`;
        }
        // Atualiza o texto do tempo atual
        currentTimeEl.innerText = formatTime(video.currentTime);
    });

    // 3. Carregar Tempo Total (quando os metadados do vídeo chegam)
    video.addEventListener('loadedmetadata', () => {
        totalTimeEl.innerText = formatTime(video.duration);
        // Opcional: Começar o vídeo automaticamente
        // video.play(); 
        // btnPlayPause.innerHTML = '<i class="fa-solid fa-pause"></i>';
    });

    // 4. MUDAR MINUTAGEM (Click na barra de progresso) - O QUE VOCÊ PRECISAVA AR RUMAR
    progressContainer.addEventListener('click', (e) => {
        const rect = progressContainer.getBoundingClientRect(); // Pega a posição exata da barra na tela
        const posPosicaoCliqueX = e.clientX - rect.left; // Onde a pessoa clicou em pixels dentro da barra
        const larguraTotalBarra = rect.width; // A largura total da barra em pixels
        
        // Calcula a porcentagem do clique (0 a 1)
        const porcentagemClicada = posPosicaoCliqueX / larguraTotalBarra;
        
        // Define o tempo atual do vídeo com base na porcentagem e na duração total
        if (video.duration) {
            video.currentTime = porcentagemClicada * video.duration;
            // Garante que o vídeo toque após a mudança se estivesse pausado (opcional)
            if (video.paused) {
                video.play();
                btnPlayPause.innerHTML = '<i class="fa-solid fa-pause"></i>';
            }
        }
    });
}

function vincularEventosCheckboxes() {
    document.querySelectorAll('.check-make').forEach(box => {
        box.addEventListener('change', (e) => {
            const id = e.target.getAttribute('data-prod-id');
            if (e.target.checked) {
                produtosMarcados.add(id);
                pontosGlow += pontosPorChecklistGlobal;
            } else {
                produtosMarcados.delete(id);
                pontosGlow = Math.max(0, pontosGlow - pontosPorChecklistGlobal);
            }
            numPontosGlow.innerText = pontosGlow;
        });
    });
}

function atualizarComponentesInterface() {
    const marcadoresAtuais = document.querySelectorAll('.marcador-passo');
    marcadoresAtuais.forEach((marcador, index) => {
        const nStep = index + 1;
        if (nStep === passoAtual) {
            marcador.classList.add('ativo');
            marcador.classList.remove('concluido');
        } else if (nStep < passoAtual) {
            marcador.classList.add('concluido');
            marcador.classList.remove('ativo');
        } else {
            marcador.classList.remove('ativo', 'concluido');
        }
    });

    if (totalEtapas > 1) {
        const progressoPorcentagem = ((passoAtual - 1) / (totalEtapas - 1)) * 100;
        barraProgressoTopo.style.width = `${progressoPorcentagem}%`;
    } else {
        barraProgressoTopo.style.width = '100%';
    }

    btnBack.disabled = (passoAtual === 1);

    if (passoAtual === totalEtapas) {
        btnNext.innerHTML = 'Revelar Look Final <i class="fa-solid fa-crown"></i>';
    } else {
        btnNext.innerHTML = 'Avançar Beleza <i class="fa-solid fa-sparkles"></i>';
    }
}

btnNext.addEventListener('click', () => {
    if (passoAtual < totalEtapas) {
        dispararFestaConfete();
        
        pontosGlow += pontosPorChecklistGlobal;
        numPontosGlow.innerText = pontosGlow;

        passoAtual++;
        cardConteudo.style.animation = 'none';
        setTimeout(() => {
            renderizarEtapa(passoAtual);
            cardConteudo.style.animation = 'fadeUp 0.6s ease';
        }, 150);
    } else {
        const videoAtivo = midiaDinamicaContent.querySelector('video');
        if(videoAtivo) videoAtivo.pause();
        dispararFestaConfete();
        setTimeout(() => dispararFestaConfete(), 300);
        modal.classList.add('open');
    }
});

btnBack.addEventListener('click', () => {
    if (passoAtual > 1) {
        passoAtual--;
        renderizarEtapa(passoAtual);
    }
});

btnFecharModal.addEventListener('click', () => {
    modal.classList.remove('open');
    irParaTela(telaHome);
});

btnTema.addEventListener('click', () => {
    const body = document.body;
    const icone = btnTema.querySelector('i');
    if (body.classList.contains('theme-light')) {
        body.classList.replace('theme-light', 'theme-dark');
        icone.className = 'fa-solid fa-sun';
    } else {
        body.classList.replace('theme-dark', 'theme-light');
        icone.className = 'fa-solid fa-moon';
    }
});

// Canvas de Animação de Confetes Premium
const canvasPremium = document.getElementById('canvas-premium');
const ctxPremium = canvasPremium.getContext('2d');
let listaParticulas = [];
const coresLuxo = ['#f08da4', '#dfa47e', '#fbe6eb', '#c95d75', '#ffffff', '#ffd166'];

function redimensionarCanvas() {
    canvasPremium.width = window.innerWidth;
    canvasPremium.height = window.innerHeight;
}
window.addEventListener('resize', redimensionarCanvas);
redimensionarCanvas();

function instanciarParticulas() {
    listaParticulas = [];
    for (let i = 0; i < 180; i++) {
        listaParticulas.push({
            x: Math.random() * canvasPremium.width,
            y: Math.random() * -canvasPremium.height,
            largura: Math.random() * 8 + 6,
            altura: Math.random() * 12 + 8,
            cor: coresLuxo[Math.floor(Math.random() * coresLuxo.length)],
            velY: Math.random() * 5 + 4,
            velX: Math.random() * 4 - 2,
            rotacao: Math.random() * 360,
            velRotacao: Math.random() * 4 - 2
        });
    }
}

function rodarLoopConfete() {
    ctxPremium.clearRect(0, 0, canvasPremium.width, canvasPremium.height);
    let animacaoAtiva = false;

    listaParticulas.forEach(p => {
        p.y += p.velY;
        p.x += p.velX;
        p.rotacao += p.velRotacao;

        if (p.y < canvasPremium.height) {
            animacaoAtiva = true;
        }

        ctxPremium.save();
        ctxPremium.translate(p.x, p.y);
        ctxPremium.rotate((p.rotacao * Math.PI) / 180);
        ctxPremium.fillStyle = p.cor;
        ctxPremium.fillRect(-p.largura / 2, -p.altura / 2, p.largura, p.altura);
        ctxPremium.restore();
    });

    if (animacaoAtiva) {
        requestAnimationFrame(rodarLoopConfete);
    } else {
        ctxPremium.clearRect(0, 0, canvasPremium.width, canvasPremium.height);
    }
}

function disparoFestaConfete() {
    instanciarParticulas();
    rodarLoopConfete();
}
const dispararFestaConfete = disparoFestaConfete;

// Inicialização da Carga de Dados no Start da Aplicação
carregarDadosFirebase();