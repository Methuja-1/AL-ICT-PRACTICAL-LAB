const sourceBase = document.getElementById("sourceBase");
const targetBase = document.getElementById("targetBase");
const numInput = document.getElementById("numInput");
const swapBtn = document.getElementById("swapBtn");
const copyBtn = document.getElementById("copyBtn");
const convError = document.getElementById("convError");

const targetOut = document.getElementById("targetOut");
const targetBaseSub = document.getElementById("targetBaseSub");
const resBin = document.getElementById("resBin");
const resOct = document.getElementById("resOct");
const resDec = document.getElementById("resDec");
const resHex = document.getElementById("resHex");
const methodTag = document.getElementById("methodTag");
const stepsList = document.getElementById("stepsList");

const BASE_PATTERNS = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9a-fA-F]+$/
};

function renderSteps(raw, fromB, toB, decVal) {
    stepsList.innerHTML = "";
    const digits = raw.toUpperCase().split("");
    const n = digits.length;

    if (fromB === toB) {
        methodTag.textContent = "Same Base";
        stepsList.innerHTML = `<div>Same base (${fromB}) — value remains ${raw.toUpperCase()}.</div>`;
        return;
    }

    if (fromB !== 10) {
        methodTag.textContent = toB === 10 ? "Positional Weight" : `Base ${fromB} → 10 → Base ${toB}`;
        const parts = digits.map((ch, idx) => {
            const p = n - 1 - idx;
            const d = parseInt(ch, fromB);
            return `(${ch} × ${fromB}^${p} = ${d * Math.pow(fromB, p)})`;
        });
        const expDiv = document.createElement("div");
        expDiv.textContent = `Decimal: ${parts.join(" + ")} = ${decVal}`;
        stepsList.appendChild(expDiv);
    }

    if (toB !== 10) {
        if (fromB === 10) methodTag.textContent = `Division by ${toB}`;
        if (decVal === 0) {
            const zDiv = document.createElement("div");
            zDiv.textContent = `Result in Base ${toB}: 0`;
            stepsList.appendChild(zDiv);
        } else {
            let q = decVal;
            const lines = [];
            while (q > 0) {
                const rem = q % toB;
                const nextQ = Math.floor(q / toB);
                lines.push(`${q} ÷ ${toB} = ${nextQ}  [Rem: ${rem.toString(toB).toUpperCase()}]`);
                q = nextQ;
            }
            const divBox = document.createElement("div");
            divBox.textContent = lines.join(" | ");
            stepsList.appendChild(divBox);
        }
    }
}

function convert() {
    const fromB = Number(sourceBase.value);
    const toB = Number(targetBase.value);
    const raw = numInput.value.trim();

    targetBaseSub.textContent = `Base ${toB}`;

    if (!raw) {
        convError.classList.add("hidden");
        targetOut.textContent = "—";
        resBin.textContent = "—";
        resOct.textContent = "—";
        resDec.textContent = "—";
        resHex.textContent = "—";
        stepsList.innerHTML = "<div>Enter a value to view steps.</div>";
        return;
    }

    if (!BASE_PATTERNS[fromB].test(raw)) {
        convError.textContent = `Invalid digits for Base ${fromB}.`;
        convError.classList.remove("hidden");
        return;
    }

    convError.classList.add("hidden");
    const decVal = parseInt(raw, fromB);
    if (!Number.isSafeInteger(decVal)) {
        convError.textContent = "Number is too large for safe integer conversion.";
        convError.classList.remove("hidden");
        return;
    }

    resBin.textContent = decVal.toString(2);
    resOct.textContent = decVal.toString(8);
    resDec.textContent = String(decVal);
    resHex.textContent = decVal.toString(16).toUpperCase();
    targetOut.textContent = decVal.toString(toB).toUpperCase();

    renderSteps(raw, fromB, toB, decVal);
}

numInput.value = "25";
sourceBase.addEventListener("change", convert);
targetBase.addEventListener("change", convert);
numInput.addEventListener("input", convert);

swapBtn.addEventListener("click", () => {
    const temp = sourceBase.value;
    sourceBase.value = targetBase.value;
    targetBase.value = temp;
    convert();
});

copyBtn.addEventListener("click", () => {
    const val = targetOut.textContent;
    if (!val || val === "—") return;
    navigator.clipboard.writeText(val).then(() => {
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
            copyBtn.textContent = "Copy Result";
        }, 1500);
    });
});

document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        numInput.value = btn.dataset.val;
        sourceBase.value = btn.dataset.from;
        targetBase.value = btn.dataset.to;
        convert();
    });
});

convert();