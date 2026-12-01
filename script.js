const formulario = document.getElementById("formCadastro");
const cpf = document.getElementById("cpf");
const telefone = document.getElementById("telefone");
const mensagem = document.getElementById("mensagem");

// Máscara do CPF
cpf.addEventListener("input", () => {
    let valor = cpf.value.replace(/\D/g, "").slice(0, 11);

    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d)/, "$1.$2");
    valor = valor.replace(/(\d{3})(\d{1,2})$/, "$1-$2");

    cpf.value = valor;
});

// Máscara do celular
telefone.addEventListener("input", () => {
    let valor = telefone.value.replace(/\D/g, "").slice(0, 11);

    if (valor.length > 10) {
        valor = valor.replace(/^(\d{2})(\d{5})(\d{1,4}).*/, "($1) $2-$3");
    } else if (valor.length > 6) {
        valor = valor.replace(/^(\d{2})(\d{4})(\d{1,4}).*/, "($1) $2-$3");
    } else if (valor.length > 2) {
        valor = valor.replace(/^(\d{2})(\d+)/, "($1) $2");
    }

    telefone.value = valor;
});

// Validação do CPF
function validarCPF(valor) {
    const numero = valor.replace(/\D/g, "");

    if (numero.length !== 11 || /^(\d)\1+$/.test(numero)) {
        return false;
    }

    let soma = 0;

    for (let i = 0; i < 9; i++) {
        soma += Number(numero[i]) * (10 - i);
    }

    let digito = (soma * 10) % 11;

    if (digito === 10) digito = 0;
    if (digito !== Number(numero[9])) return false;

    soma = 0;

    for (let i = 0; i < 10; i++) {
        soma += Number(numero[i]) * (11 - i);
    }

    digito = (soma * 10) % 11;

    if (digito === 10) digito = 0;

    return digito === Number(numero[10]);
}

// Envio do formulário
formulario.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validarCPF(cpf.value)) {
        mensagem.style.color = "#c94f79";
        mensagem.textContent = "CPF inválido. Verifique os números.";
        return;
    }

    mensagem.style.color = "#a45e87";
    mensagem.textContent = "Cadastro realizado com sucesso!";

    formulario.reset();
});

// Animação das pétalas
const canvas = document.createElement("canvas");
canvas.id = "flowerCanvas";
document.body.prepend(canvas);

const ctx = canvas.getContext("2d");

let largura;
let altura;
let particulas = [];
let vento = 0;
let alvoVento = 0;
let ultimoRastro = 0;
let ultimoTempo = 0;

const cores = [
    "#f6b9d2",
    "#f8cde0",
    "#eab0d0",
    "#e6c2ee",
    "#ffffff",
    "#f3aeca"
];

function ajustarTela() {
    const escala = Math.min(window.devicePixelRatio || 1, 2);

    largura = window.innerWidth;
    altura = window.innerHeight;

    canvas.width = largura * escala;
    canvas.height = altura * escala;
    canvas.style.width = `${largura}px`;
    canvas.style.height = `${altura}px`;

    ctx.setTransform(escala, 0, 0, escala, 0, 0);
}

window.addEventListener("resize", ajustarTela);
ajustarTela();

function criarPetala(x, y, explosao = false) {
    const angulo = Math.random() * Math.PI * 2;
    const velocidade = explosao
        ? 2 + Math.random() * 5
        : 0.4 + Math.random() * 0.8;

    particulas.push({
        x,
        y,
        vx: Math.cos(angulo) * velocidade,
        vy: explosao
            ? Math.sin(angulo) * velocidade
            : 0.5 + Math.random() * 1.2,
        tamanho: 5 + Math.random() * 8,
        rotacao: Math.random() * Math.PI * 2,
        giro: (Math.random() - 0.5) * 0.035,
        cor: cores[Math.floor(Math.random() * cores.length)],
        vida: explosao ? 90 : 220,
        gravidade: explosao ? 0.035 : 0.002,
        flutuacao: Math.random() * 0.04,
        fase: Math.random() * 10
    });
}

function desenharPetala(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotacao);
    ctx.globalAlpha = Math.min(1, p.vida / 45);

    ctx.beginPath();
    ctx.moveTo(0, -p.tamanho);

    ctx.bezierCurveTo(
        p.tamanho, -p.tamanho * 0.8,
        p.tamanho * 1.1, p.tamanho * 0.5,
        0, p.tamanho
    );

    ctx.bezierCurveTo(
        -p.tamanho * 1.1, p.tamanho * 0.5,
        -p.tamanho, -p.tamanho * 0.8,
        0, -p.tamanho
    );

    ctx.fillStyle = p.cor;
    ctx.fill();

    ctx.restore();
}

function explosaoSakura(x, y) {
    for (let i = 0; i < 30; i++) {
        criarPetala(x, y, true);
    }
}

function criarChuva() {
    if (particulas.length < 100) {
        criarPetala(Math.random() * largura, -15);
    }
}

function animar(tempo) {
    const delta = Math.min((tempo - ultimoTempo) / 16.67 || 1, 2);
    ultimoTempo = tempo;

    ctx.clearRect(0, 0, largura, altura);

    vento += (alvoVento - vento) * 0.015;
    alvoVento = Math.sin(tempo * 0.00035) * 0.7;

    for (let i = particulas.length - 1; i >= 0; i--) {
        const p = particulas[i];

        p.fase += 0.025 * delta;
        p.x += (p.vx + vento + Math.sin(p.fase) * p.flutuacao) * delta;
        p.y += p.vy * delta;
        p.vy += p.gravidade * delta;
        p.rotacao += p.giro * delta;
        p.vida -= delta;

        desenharPetala(p);

        if (
            p.vida <= 0 ||
            p.y > altura + 40 ||
            p.x < -50 ||
            p.x > largura + 50
        ) {
            particulas.splice(i, 1);
        }
    }

    requestAnimationFrame(animar);
}

requestAnimationFrame(animar);
setInterval(criarChuva, 180);

// Efeitos de clique e movimento
document.addEventListener("pointerdown", (evento) => {
    explosaoSakura(evento.clientX, evento.clientY);
    vento = (Math.random() - 0.5) * 5;
});

document.addEventListener("pointermove", (evento) => {
    const agora = performance.now();

    if (agora - ultimoRastro < 45) return;

    ultimoRastro = agora;

    criarPetala(evento.clientX, evento.clientY);
});
const inputData = document.getElementById('dataNascimento');

if (inputData) {
    inputData.addEventListener('input', (e) => {
        let valor = e.target.value.replace(/\D/g, '');
        if (valor.length > 2) valor = valor.replace(/^(\d{2})(\d)/, '$1/$2');
        if (valor.length > 5) valor = valor.replace(/^(\d{2})\/(\d{2})(\d)/, '$1/$2/$3');
        e.target.value = valor;
    });
}

// revisado por Isabelle
