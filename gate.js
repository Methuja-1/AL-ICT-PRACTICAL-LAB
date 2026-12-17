const gatePills = document.querySelectorAll(".gate-pill");
const btnA = document.getElementById("btnA");
const btnB = document.getElementById("btnB");
const boxB = document.getElementById("boxB");
const resetBitsBtn = document.getElementById("resetBitsBtn");
const outVal = document.getElementById("outVal");
const exprText = document.getElementById("exprText");
const descEn = document.getElementById("descEn");
const descSi = document.getElementById("descSi");
const gateBadge = document.getElementById("gateBadge");
const tableHead = document.getElementById("tableHead");
const tableBody = document.getElementById("tableBody");
const quizProgress = document.getElementById("quizProgress");

let currentGate = "AND";
let a = 0;
let b = 0;

const GATE_INFO = {
    AND: {
        expr: "Q = A · B",
        en: "Output is 1 only when BOTH Input A and Input B are 1.",
        si: "A සහ B දෙකම 1 වන විට පමණක් Output එක 1 වේ.",
        unary: false,
        fn: (x, y) => (x & y ? 1 : 0)
    },
    OR: {
        expr: "Q = A + B",
        en: "Output is 1 if AT LEAST ONE input (A or B) is 1.",
        si: "A හෝ B වලින් අවම වශයෙන් එකක්වත් 1 නම් Output එක 1 වේ.",
        unary: false,
        fn: (x, y) => (x | y ? 1 : 0)
    },
    NOT: {
        expr: "Q = A'",
        en: "Inverter: Output is always the opposite of Input A.",
        si: "ප්‍රතිලෝම ද්වාරය: A හි අගයට ප්‍රතිවිරුද්ධ අගය Output වේ.",
        unary: true,
        fn: (x) => (x === 0 ? 1 : 0)
    },
    NAND: {
        expr: "Q = (A · B)'",
        en: "Opposite of AND: Output is 0 only when BOTH inputs are 1.",
        si: "AND වල ප්‍රතිවිරුද්ධය: A සහ B දෙකම 1 නම් පමණක් Output එක 0 වේ.",
        unary: false,
        fn: (x, y) => (x & y ? 0 : 1)
    },
    NOR: {
        expr: "Q = (A + B)'",
        en: "Opposite of OR: Output is 1 only when BOTH inputs are 0.",
        si: "OR වල ප්‍රතිවිරුද්ධය: A සහ B දෙකම 0 නම් පමණක් Output එක 1 වේ.",
        unary: false,
        fn: (x, y) => (x | y ? 0 : 1)
    },
    XOR: {
        expr: "Q = A ⊕ B",
        en: "Exclusive OR: Output is 1 only when A and B are DIFFERENT.",
        si: "A සහ B එකිනෙකට වෙනස් (0/1 හෝ 1/0) වන විට Output එක 1 වේ.",
        unary: false,
        fn: (x, y) => (x ^ y ? 1 : 0)
    }
};

function updateGateUI() {
    const info = GATE_INFO[currentGate];

    gatePills.forEach((pill) => {
        pill.classList.toggle("active", pill.dataset.gate === currentGate);
    });

    gateBadge.textContent = currentGate;
    boxB.classList.toggle("hidden", info.unary);

    btnA.textContent = String(a);
    btnA.classList.toggle("on", a === 1);

    btnB.textContent = String(b);
    btnB.classList.toggle("on", b === 1);

    const q = info.unary ? info.fn(a) : info.fn(a, b);
    outVal.textContent = String(q);
    exprText.textContent = info.expr;
    descEn.textContent = info.en;
    descSi.textContent = info.si;

    if (info.unary) {
        tableHead.innerHTML = "<th>A</th><th>Q</th>";
        tableBody.innerHTML = [0, 1]
            .map((x) => {
                const active = x === a ? "active-row" : "";
                return `<tr class="${active}"><td>${x}</td><td>${info.fn(x)}</td></tr>`;
            })
            .join("");
    } else {
        tableHead.innerHTML = "<th>A</th><th>B</th><th>Q</th>";
        const rows = [
            [0, 0],
            [0, 1],
            [1, 0],
            [1, 1]
        ];
        tableBody.innerHTML = rows
            .map(([x, y]) => {
                const active = x === a && y === b ? "active-row" : "";
                return `<tr class="${active}"><td>${x}</td><td>${y}</td><td>${info.fn(x, y)}</td></tr>`;
            })
            .join("");
    }
}

gatePills.forEach((pill) => {
    pill.addEventListener("click", () => {
        currentGate = pill.dataset.gate;
        updateGateUI();
    });
});

btnA.addEventListener("click", () => {
    a = a === 0 ? 1 : 0;
    updateGateUI();
});

btnB.addEventListener("click", () => {
    b = b === 0 ? 1 : 0;
    updateGateUI();
});

resetBitsBtn.addEventListener("click", () => {
    a = 0;
    b = 0;
    updateGateUI();
});

// Quick Quiz
const ANSWERS = {
    1: "0",
    2: "10",
    3: "10"
};
const solved = new Set();

document.querySelectorAll(".quiz-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
        const q = btn.dataset.q;
        const chosen = btn.dataset.ans;
        const fb = document.getElementById(`qf${q}`);

        document.querySelectorAll(`.quiz-opt[data-q="${q}"]`).forEach((b) => {
            b.classList.remove("ok", "bad");
        });

        if (chosen === ANSWERS[q]) {
            btn.classList.add("ok");
            fb.textContent = "Correct!";
            fb.style.color = "#34d399";
        } else {
            btn.classList.add("bad");
            fb.textContent = `Answer: ${ANSWERS[q]}`;
            fb.style.color = "#f87171";
        }

        solved.add(q);
        quizProgress.textContent = `Answered: ${solved.size} / 3`;
    });
});

updateGateUI();