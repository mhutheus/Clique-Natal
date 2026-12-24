
/* =================================
   MENSAGENS
================================= */

const mensagens = {

    olhos: {
        titulo: "Seus olhos",
        texto: "Verdes, mais lindos que qualquer paisagem no mundo. Poderia me perder neles e nunca tentaria me encontrar."
    },

    nariz: {
        titulo: "Seu nariz",
        texto: "Maravilhoso, que completa seu lindo rosto de forma escultural."
    },

    boca: {
        titulo: "Seu sorriso",
        texto: "O motivo de todas as minhas graças e bobagens, perfeito, que mostra ao mundo sua alegria e felicidade, que eu amo tanto."
    },

    cabelo: {
        titulo: "Seu cabelo",
        texto: "Dourado com os cachinhos mais lindos que existem, além de um cheiro do qual nunca consigo enjoar."
    },

    personalidade: {
        titulo: "Sua personalidade",
        texto: "Extrovertida, divertida e alegre, que faz de você a melhor companheira que eu poderia pedir."

    },

    coração: {
        titulo: "Seu coração",
        texto: "Empático e solidário, que se compadece com os outros e me influencia a ser uma pessoa melhor."

    },

    força: {
        titulo: "Sua força",
        texto: "Esforça-se muito para alcançar seus objetivos, resistindo a todas as adversidades da vida, sendo uma de minhas maiores inspirações."

    },

    bochechas: {
        titulo: "Suas bochechas",
        texto: "Rosadas e fofinhas, incríveis para apertar, beijar e acariciar."

    }

};


/* =================================
   ELEMENTOS DO HTML
================================= */

const pontos = document.querySelectorAll(".ponto");

const titulo = document.getElementById("tituloMensagem");
const texto = document.getElementById("textoMensagem");
const caixa = document.getElementById("caixaMensagem");

const botaoAjuste = document.getElementById("alternar-ajuste");

const fotoViewport = document.getElementById("fotoViewport");
const areaFoto = document.getElementById("areaFoto");

const zoomMais = document.getElementById("zoomMais");
const zoomMenos = document.getElementById("zoomMenos");
const zoomReset = document.getElementById("zoomReset");


/* =================================
   IDENTIFICAR DISPOSITIVO
================================= */

const temHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
).matches;


/* =================================
   CONFIGURAÇÕES DO ZOOM
================================= */

let escalaZoom = 1;

let deslocamentoX = 0;
let deslocamentoY = 0;

const zoomMinimo = 1;
const zoomMaximo = 3;

let inicioPinch = null;
let inicioArrasto = null;

let bloquearProximoClique = false;


/* LIMITAR VALORES */

function limitar(valor, minimo, maximo) {
    return Math.max(minimo, Math.min(valor, maximo));
}


/* =================================
   CONTROLAR OS LIMITES DA IMAGEM
================================= */

function limitarDeslocamento() {

    const largura = fotoViewport.clientWidth;
    const altura = fotoViewport.clientHeight;

    const larguraAmpliada = areaFoto.offsetWidth * escalaZoom;
    const alturaAmpliada = areaFoto.offsetHeight * escalaZoom;

    const limiteX = Math.max(
        0,
        (larguraAmpliada - largura) / 2
    );

    const limiteY = Math.max(
        0,
        (alturaAmpliada - altura) / 2
    );

    deslocamentoX = limitar(
        deslocamentoX,
        -limiteX,
        limiteX
    );

    deslocamentoY = limitar(
        deslocamentoY,
        -limiteY,
        limiteY
    );

}


/* =================================
   APLICAR TRANSFORMAÇÃO
================================= */

function aplicarZoom() {

    limitarDeslocamento();

    areaFoto.style.transform =
        `translate3d(${deslocamentoX}px, ${deslocamentoY}px, 0) scale(${escalaZoom})`;

    // Quando ampliada, permite arrastar livremente a foto
    // Quando normal, permite rolar a página verticalmente
    fotoViewport.style.touchAction =
        escalaZoom > 1.01 ? "none" : "pan-y";

}


/* =================================
   ZOOM PELOS BOTÕES
================================= */

function definirZoom(novoZoom) {

    const escalaAnterior = escalaZoom;

    escalaZoom = limitar(
        novoZoom,
        zoomMinimo,
        zoomMaximo
    );

    // Preserva aproximadamente a posição atual
    const proporcao = escalaZoom / escalaAnterior;

    deslocamentoX *= proporcao;
    deslocamentoY *= proporcao;

    aplicarZoom();

}


/* AUMENTAR */

if (zoomMais) {

    zoomMais.addEventListener("click", (evento) => {

        evento.stopPropagation();

        definirZoom(escalaZoom + 0.25);

    });

}


/* DIMINUIR */

if (zoomMenos) {

    zoomMenos.addEventListener("click", (evento) => {

        evento.stopPropagation();

        definirZoom(escalaZoom - 0.25);

    });

}


/* RESTAURAR */

if (zoomReset) {

    zoomReset.addEventListener("click", (evento) => {

        evento.stopPropagation();

        escalaZoom = 1;

        deslocamentoX = 0;
        deslocamentoY = 0;

        aplicarZoom();

    });

}


/* =================================
   CALCULAR DISTÂNCIA DOS DEDOS
================================= */

function calcularDistancia(toque1, toque2) {

    const x = toque2.clientX - toque1.clientX;
    const y = toque2.clientY - toque1.clientY;

    return Math.sqrt(x * x + y * y);

}


/* CALCULAR CENTRO DOS DEDOS */

function calcularCentro(toque1, toque2) {

    const retangulo = fotoViewport.getBoundingClientRect();

    return {

        x: (toque1.clientX + toque2.clientX) / 2 - retangulo.left,

        y: (toque1.clientY + toque2.clientY) / 2 - retangulo.top

    };

}


/* BLOQUEAR CLIQUE DEPOIS DE UM GESTO DE ARRASTO */

let temporizadorClique;

function bloquearCliquePorGesto() {

    bloquearProximoClique = true;

    clearTimeout(temporizadorClique);

    temporizadorClique = setTimeout(() => {

        bloquearProximoClique = false;

    }, 400);

}


/* =================================
   INICIAR GESTOS DE TOQUE
================================= */

if (fotoViewport && areaFoto) {

    fotoViewport.addEventListener("touchstart", (evento) => {

        // DOIS DEDOS: INICIAR PINCH

        if (evento.touches.length === 2) {

            if (evento.cancelable) {
                evento.preventDefault();
            }

            inicioArrasto = null;

            const centro = calcularCentro(
                evento.touches[0],
                evento.touches[1]
            );

            inicioPinch = {

                distancia: calcularDistancia(
                    evento.touches[0],
                    evento.touches[1]
                ),

                escala: escalaZoom,

                x: centro.x,
                y: centro.y,

                deslocamentoX: deslocamentoX,
                deslocamentoY: deslocamentoY

            };

        }

        // UM DEDO: ARRASTAR SE A IMAGEM ESTIVER AMPLIADA

        else if (
            evento.touches.length === 1 &&
            escalaZoom > 1.01
        ) {

            const toque = evento.touches[0];

            inicioArrasto = {

                x: toque.clientX,
                y: toque.clientY,

                deslocamentoX: deslocamentoX,
                deslocamentoY: deslocamentoY,

                moveu: false

            };

        }

    }, { passive: false });


    /* =================================
       MOVIMENTAR E AMPLIAR A IMAGEM
    ================================= */

    fotoViewport.addEventListener("touchmove", (evento) => {

        // PINCH COM DOIS DEDOS

        if (
            evento.touches.length === 2 &&
            inicioPinch
        ) {

            if (evento.cancelable) {
                evento.preventDefault();
            }

            const distanciaAtual = calcularDistancia(
                evento.touches[0],
                evento.touches[1]
            );

            const centroAtual = calcularCentro(
                evento.touches[0],
                evento.touches[1]
            );

            // Calcula o novo zoom
            const novoZoom = limitar(
                inicioPinch.escala *
                (distanciaAtual / inicioPinch.distancia),

                zoomMinimo,
                zoomMaximo
            );

            // Mantém o ponto entre os dedos na mesma posição visual
            const pontoX = (
                inicioPinch.x -
                fotoViewport.clientWidth / 2 -
                inicioPinch.deslocamentoX
            ) / inicioPinch.escala;

            const pontoY = (
                inicioPinch.y -
                fotoViewport.clientHeight / 2 -
                inicioPinch.deslocamentoY
            ) / inicioPinch.escala;

            escalaZoom = novoZoom;

            deslocamentoX =
                centroAtual.x -
                fotoViewport.clientWidth / 2 -
                pontoX * escalaZoom;

            deslocamentoY =
                centroAtual.y -
                fotoViewport.clientHeight / 2 -
                pontoY * escalaZoom;

            aplicarZoom();

        }

        // ARRASTAR COM UM DEDO

        else if (
            evento.touches.length === 1 &&
            inicioArrasto &&
            escalaZoom > 1.01
        ) {

            if (evento.cancelable) {
                evento.preventDefault();
            }

            const toque = evento.touches[0];

            const movimentoX = toque.clientX - inicioArrasto.x;
            const movimentoY = toque.clientY - inicioArrasto.y;

            if (
                Math.abs(movimentoX) > 5 ||
                Math.abs(movimentoY) > 5
            ) {

                inicioArrasto.moveu = true;

            }

            deslocamentoX =
                inicioArrasto.deslocamentoX + movimentoX;

            deslocamentoY =
                inicioArrasto.deslocamentoY + movimentoY;

            aplicarZoom();

        }

    }, { passive: false });


    /* =================================
       FINALIZAR GESTOS
    ================================= */

    fotoViewport.addEventListener("touchend", (evento) => {

        // TERMINOU O PINCH

        if (
            inicioPinch &&
            evento.touches.length < 2
        ) {

            inicioPinch = null;
            inicioArrasto = null;

            bloquearCliquePorGesto();

        }

        // TERMINOU O ARRASTO

        else if (
            inicioArrasto &&
            evento.touches.length === 0
        ) {

            if (inicioArrasto.moveu) {

                bloquearCliquePorGesto();

            }

            inicioArrasto = null;

        }

    });


    /* CANCELAMENTO DE TOQUE */

    fotoViewport.addEventListener("touchcancel", () => {

        inicioPinch = null;
        inicioArrasto = null;

        bloquearCliquePorGesto();

    });

}


/* =================================
   POSICIONAR A MENSAGEM
================================= */

function posicionarMensagem(x, y) {

    const margemTela = 12;
    const distancia = 15;

    const largura = caixa.offsetWidth;
    const altura = caixa.offsetHeight;

    // Limite horizontal
    const esquerda = limitar(
        x,
        largura / 2 + margemTela,
        window.innerWidth - largura / 2 - margemTela
    );

    caixa.style.left = `${esquerda}px`;

    // Tenta colocar acima
    if (y - altura - distancia >= margemTela) {

        caixa.style.top = `${y - distancia}px`;

        caixa.style.transform = "translate(-50%, -100%)";

    } else {

        // Caso não haja espaço, coloca abaixo
        const topo = Math.min(
            y + distancia,
            window.innerHeight - altura - margemTela
        );

        caixa.style.top = `${Math.max(margemTela, topo)}px`;

        caixa.style.transform = "translate(-50%, 0)";

    }

}


/* =================================
   MOSTRAR MENSAGEM
================================= */

let pontoSelecionado = null;

function mostrarMensagem(identificador, evento, ponto) {

    const mensagem = mensagens[identificador];

    if (!mensagem) return;

    pontoSelecionado = ponto;

    titulo.textContent = mensagem.titulo;

    texto.textContent = mensagem.texto;

    caixa.classList.remove("visivel");

    void caixa.offsetWidth;

    caixa.classList.add("visivel");

    let x;
    let y;

    if (evento) {

        x = evento.clientX;
        y = evento.clientY;

    } else if (ponto) {

        const retangulo = ponto.getBoundingClientRect();

        x = retangulo.left + retangulo.width / 2;
        y = retangulo.top + retangulo.height / 2;

    }

    requestAnimationFrame(() => {

        posicionarMensagem(x, y);

    });

}


/* =================================
   ESCONDER MENSAGEM
================================= */

function esconderMensagem() {

    caixa.classList.remove("visivel");

    pontoSelecionado = null;

}


/* =================================
   INTERAÇÃO COM OS PONTOS
================================= */

pontos.forEach((ponto) => {

    if (temHover) {

        // COMPUTADOR: MOUSE

        ponto.addEventListener("mouseenter", (evento) => {

            mostrarMensagem(
                ponto.dataset.mensagem,
                evento,
                ponto
            );

        });

        ponto.addEventListener("mouseleave", () => {

            esconderMensagem();

        });

        // TECLADO

        ponto.addEventListener("focus", () => {

            mostrarMensagem(
                ponto.dataset.mensagem,
                null,
                ponto
            );

        });

        ponto.addEventListener("blur", () => {

            esconderMensagem();

        });

    } else {

        // CELULAR: TOQUE

        ponto.addEventListener("click", (evento) => {

            evento.stopPropagation();

            // Evita que um gesto de zoom seja interpretado como clique
            if (bloquearProximoClique) {

                evento.preventDefault();

                return;

            }

            // Tocar novamente na mesma região fecha a mensagem
            if (
                pontoSelecionado === ponto &&
                caixa.classList.contains("visivel")
            ) {

                esconderMensagem();

            } else {

                mostrarMensagem(
                    ponto.dataset.mensagem,
                    null,
                    ponto
                );

            }

        });

    }

});


/* =================================
   FECHAR AO TOCAR FORA
================================= */

if (!temHover) {

    document.addEventListener("click", () => {

        esconderMensagem();

    });

}


/* =================================
   BOTÃO DE AJUSTE DOS PONTOS
================================= */

if (botaoAjuste) {

    botaoAjuste.addEventListener("click", (evento) => {

        evento.stopPropagation();

        document.body.classList.toggle("modo-ajuste");

        if (document.body.classList.contains("modo-ajuste")) {

            botaoAjuste.textContent = "Esconder áreas clicáveis";

        } else {

            botaoAjuste.textContent = "Mostrar áreas clicáveis";

        }

    });

}

/* =================================
   CONTADOR DE TEMPO DE NAMORO
================================= */

// Data de início do namoro
// Os meses começam em zero no JavaScript:
// 0 = janeiro, 2 = março.

const inicioNamoro = new Date(
    2024, // Ano
    2,    // Março
    30,   // Dia
    9,    // Hora
    24,   // Minuto
    0     // Segundo
);


// Atualizar um número com animação

function atualizarNumero(id, valor) {

    const elemento = document.getElementById(id);

    if (!elemento) return;

    const novoValor = String(valor);

    // Evita animar números que não mudaram
    if (elemento.textContent === novoValor) return;

    elemento.textContent = novoValor;

    // Reinicia a animação
    elemento.classList.remove("mover");

    void elemento.offsetWidth;

    elemento.classList.add("mover");

}


// Calcular o tempo decorrido


/* CALCULAR O TEMPO DE NAMORO */

function atualizarTempoNamoro() {

    const agora = new Date();

    // Calcula a quantidade inicial de anos
    let anos = agora.getFullYear() - inicioNamoro.getFullYear();

    // Calcula a data do último aniversário de namoro
    let aniversario = new Date(
        inicioNamoro.getFullYear() + anos,
        inicioNamoro.getMonth(),
        inicioNamoro.getDate(),
        inicioNamoro.getHours(),
        inicioNamoro.getMinutes(),
        inicioNamoro.getSeconds()
    );

    // Se ainda não chegou ao aniversário deste ano,
    // subtrai um ano
    if (agora < aniversario) {

        anos--;

        aniversario = new Date(
            inicioNamoro.getFullYear() + anos,
            inicioNamoro.getMonth(),
            inicioNamoro.getDate(),
            inicioNamoro.getHours(),
            inicioNamoro.getMinutes(),
            inicioNamoro.getSeconds()
        );

    }

    // Calcula o tempo desde o último aniversário
    let diferenca = Math.max(
        0,
        agora.getTime() - aniversario.getTime()
    );

    // Converte milissegundos em unidades de tempo
    const segundosTotais = Math.floor(diferenca / 1000);

    const dias = Math.floor(segundosTotais / 86400);

    const horas = Math.floor(
        (segundosTotais % 86400) / 3600
    );

    const minutos = Math.floor(
        (segundosTotais % 3600) / 60
    );

    const segundos = segundosTotais % 60;


    // Atualiza os cinco números com animação

    atualizarNumero("tempoAnos", anos);

    atualizarNumero("tempoDias", dias);

    atualizarNumero(
        "tempoHoras",
        String(horas).padStart(2, "0")
    );

    atualizarNumero(
        "tempoMinutos",
        String(minutos).padStart(2, "0")
    );

    atualizarNumero(
        "tempoSegundos",
        String(segundos).padStart(2, "0")
    );

}



// Atualização imediata
atualizarTempoNamoro();

// Atualização a cada segundo
setInterval(atualizarTempoNamoro, 1000);
