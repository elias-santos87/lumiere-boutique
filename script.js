// --- PARALLAX SUAVE NO FUNDO DO HERO (.hero-imagem) ---
const hero = document.querySelector(".hero"); // Busca no HTML a seção principal com a classe .hero
const heroImagem = document.querySelector(".hero-imagem"); // Busca a camada da imagem de fundo (.hero-imagem)
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // Verifica se o usuário prefere menos animações (true ou false)

let alvoScroll = 0; // Guarda a posição vertical atual da rolagem da página em pixels
let scrollAtual = 0; // Guarda a posição suavizada usada para calcular o deslocamento sem trancos
let quadroAnimacao = null; // Guarda o ID do requestAnimationFrame ativo (ou null quando parado)

function atualizarParallax() { // Calcula e aplica o deslocamento e o zoom suave durante a rolagem
    if (!hero || !heroImagem || reduzirMovimento) { // Interrompe se faltarem elementos ou se movimento reduzido estiver ativo
        quadroAnimacao = null; // Limpa o ID do quadro de animação
        return; // Encerra a função imediatamente
    } // Fecha o bloco if de segurança

    scrollAtual += (alvoScroll - scrollAtual) * 0.08; // Aproxima scrollAtual de alvoScroll em 8% por quadro para deixar o movimento macio

    const alturaHero = hero.offsetHeight || 1; // Pega a altura total da seção .hero (usa 1 como segurança para evitar divisão por zero)
    const progresso = Math.min(Math.max(scrollAtual / alturaHero, 0), 1); // Calcula de 0 a 1 o quanto a rolagem avançou pelo hero
    const deslocamentoY = Math.round(scrollAtual * 0.25); // Calcula o deslocamento vertical em pixels (25% da rolagem)
    const escala = (1.08 + progresso * 0.05).toFixed(4); // Calcula o zoom gradual de 1.08 até 1.13 conforme avança a rolagem

    heroImagem.style.setProperty("--parallax-y", `${deslocamentoY}px`); // Atualiza a variável CSS --parallax-y em .hero-imagem
    heroImagem.style.setProperty("--parallax-scale", escala); // Atualiza a variável CSS --parallax-scale em .hero-imagem

    if (Math.abs(alvoScroll - scrollAtual) > 0.2) { // Continua o loop enquanto houver diferença maior que 0.2px
        quadroAnimacao = window.requestAnimationFrame(atualizarParallax); // Agenda o próximo quadro de animação
    } else { // Executado quando o movimento suavizado alcança o destino final
        scrollAtual = alvoScroll; // Iguala scrollAtual exatamente a alvoScroll
        heroImagem.style.setProperty("--parallax-y", `${Math.round(scrollAtual * 0.25)}px`); // Aplica o deslocamento vertical final exato
        quadroAnimacao = null; // Marca que não há mais quadro agendado até a próxima rolagem
    } // Fecha o bloco if/else
} // Fecha a função atualizarParallax

window.addEventListener("scroll", function () { // Escuta a rolagem vertical da janela
    alvoScroll = window.scrollY || window.pageYOffset || 0; // Lê quantos pixels a página foi rolada e salva em alvoScroll

    if (!quadroAnimacao && !reduzirMovimento) { // Inicia o loop apenas se não houver quadro em andamento e movimento reduzido estiver desligado
        quadroAnimacao = window.requestAnimationFrame(atualizarParallax); // Solicita ao navegador rodar atualizarParallax no próximo frame
    } // Fecha o if
}, { passive: true }); // Usa { passive: true } para não travar a rolagem no celular ou PC


// --- MOVIMENTO LEVE AO ROLAR (SEM ESCONDER CONTEÚDO) ---
const blocosParaAnimar = document.querySelectorAll(".destaque-card, .cartao, .cartao-depoimento, .mapa-quadro"); // Seleciona destaque, cartões e mapa

if (!reduzirMovimento && "IntersectionObserver" in window) { // Ativa apenas se movimento reduzido estiver desligado e o navegador suportar IntersectionObserver
    blocosParaAnimar.forEach(function (bloco) { // Percorre cada elemento selecionado
        bloco.classList.add("animar-rolagem"); // Aplica o deslocamento inicial sutil de 18px no CSS
    }); // Fecha o forEach inicial

    const observador = new IntersectionObserver( // Cria o observador que monitora a entrada e saída dos elementos na tela
        function (entradas) { // Recebe os elementos cuja visibilidade mudou
            entradas.forEach(function (entrada) { // Percorre cada elemento alterado
                if (entrada.isIntersecting) { // Quando o elemento entra na área visível da tela
                    entrada.target.classList.add("ativo"); // Leva o elemento para a posição normal (0px)
                } else { // Quando o elemento sai da área visível da tela
                    entrada.target.classList.remove("ativo"); // Remove .ativo para que a animação possa repetir ao voltar
                } // Fecha o if/else
            }); // Fecha o forEach das entradas
        }, // Fecha a função de retorno do IntersectionObserver
        {
            threshold: 0.1 // Dispara quando pelo menos 10% do elemento está visível na tela
        } // Fecha o objeto de opções do observador
    ); // Fecha a criação do IntersectionObserver

    blocosParaAnimar.forEach(function (bloco) { // Percorre novamente todos os blocos observados
        observador.observe(bloco); // Registra cada bloco no observador
    }); // Fecha o forEach de observação
} else { // Fallback caso o navegador seja antigo ou o usuário prefira menos movimento
    blocosParaAnimar.forEach(function (bloco) { // Percorre cada bloco
        bloco.classList.add("ativo"); // Mantém todos na posição normal sem animação
    }); // Fecha o forEach de fallback
} // Fecha o if/else principal do observador


// --- AGENDAMENTO DIRETO NO WHATSAPP ---
const telefoneLoja = "5521999999999"; // Número da loja no formato DDI + DDD + número, sem espaços ou símbolos
const botoesAgendar = document.querySelectorAll(".btn-agendar"); // Seleciona todos os botões de agendamento (destaque e serviços)

botoesAgendar.forEach(function (botao) { // Percorre cada botão encontrado na página
    botao.addEventListener("click", function () { // Executa ao clicar no botão
        const servico = botao.getAttribute("data-servico"); // Lê o nome e valor da peça ou serviço guardados em data-servico
        const mensagem = `Olá! Gostaria de agendar na Lumière: ${servico}.`; // Monta a mensagem personalizada com o item escolhido
        const mensagemCodificada = encodeURIComponent(mensagem); // Codifica espaços e acentos para formato seguro de URL
        const urlWhatsApp = `https://wa.me/${telefoneLoja}?text=${mensagemCodificada}`; // Monta o link final do WhatsApp
        window.open(urlWhatsApp, "_blank", "noopener,noreferrer"); // Abre o WhatsApp em nova aba com proteção de segurança
    }); // Fecha o evento de clique
}); // Fecha o forEach dos botões