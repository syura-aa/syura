// Variabel untuk menyimpan angka yang diketik manual
let currentInput = "";

// --- 1. FUNGSI LAYAR (DISPLAY) ---
function updateDisplay(text) {
    const display = document.getElementById("result");
    if (!display) return;

    // Kecilkan font jika teks terlalu panjang (misal hasil desimal)
    if (text.length > 10) {
        display.style.fontSize = "35px";
    } else {
        display.style.fontSize = "70px";
    }
    display.innerText = text || "0";
}

// --- 2. LOGIKA TOMBOL FISIK (ANGKA & OPERATOR) ---
function appendToDisplay(value) {
    if (currentInput.length > 15) return;
    currentInput += value;
    updateDisplay(currentInput);
}

function clearDisplay() {
    currentInput = "";
    updateDisplay("0");
    closeModal(); // Otomatis tutup modal jika AC ditekan
}

function backspace() {
    currentInput = currentInput.slice(0, -1);
    updateDisplay(currentInput || "0");
}

function calculate() {
    try {
        // Ganti simbol visual ke operator matematika asli
        let expression = currentInput.replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.');
        let result = eval(expression);
        
        // Simpan hasil ke input agar bisa dihitung lagi
        currentInput = Number.isInteger(result) ? result.toString() : result.toFixed(2).toString();
        updateDisplay(currentInput);
    } catch (e) {
        updateDisplay("Error");
        currentInput = "";
    }
}

// --- 3. LOGIKA TOMBOL PROSES (NLP) ---
function handleProcess() {
    const inputElement = document.getElementById("nlp-input");
    const rawText = inputElement.value.trim().toLowerCase();
    
    if (rawText === "") return;

    processNLP(rawText);
    inputElement.value = ""; // Bersihkan kolom input setelah klik
}

function processNLP(text) {
    // A. Pertanyaan Identitas
    const identityKeywords = ["siapa", "nama", "kalkulator apa", "pemilik"];
    if (identityKeywords.some(keyword => text.includes(keyword))) {
        showModal("Syura", "Kalkulator Syura.");
        return;
    }

    // B. Kamus Terjemahan Kalimat
    const dictionary = {
        "tambah": "+", "plus": "+",
        "kurang": "-", "minus": "-",
        "kali": "*", "x": "*",
        "bagi": "/",
        "nol": "0", "satu": "1", "dua": "2", "tiga": "3", "empat": "4",
        "lima": "5", "enam": "6", "tujuh": "7", "delapan": "8", "sembilan": "9"
    };

    let convertedText = text;
    for (let key in dictionary) {
        convertedText = convertedText.replace(new RegExp(key, "g"), dictionary[key]);
    }

    // Ambil angka dan operator saja
    let mathText = convertedText.replace(/[^0-9+\-*/.]/g, "");

    if (mathText) {
        try {
            let result = eval(mathText);
            
            // Tampilkan hasil di Modal
            showModal("Hasil Perhitungan", `Berdasarkan perintah "${text}", hasil matematikanya adalah: ${result}`);
            
            // AGAR LAYAR UTAMA TIDAK MUNCUL ANGKA 10 (Tetap bersih):
            currentInput = ""; 
            updateDisplay("0");
            
        } catch (e) {
            showModal("Error", "Format matematika tidak valid.");
        }
    } else {
        showModal("Informasi", "Syura tidak mengerti perintah itu. Coba masukkan angka seperti '5 kali 5'.");
    }
}

// --- 4. FUNGSI KONTROL MODAL (POP-UP) ---
function showModal(title, message) {
    const modal = document.getElementById("answer-modal");
    document.getElementById("modal-title").innerText = title;
    document.getElementById("modal-body").innerText = message;
    modal.style.display = "block";
}

function closeModal() {
    const modal = document.getElementById("answer-modal");
    modal.style.display = "none";
}

// Tutup modal jika user klik di area hitam transparan (luar box)
window.onclick = function(event) {
    const modal = document.getElementById("answer-modal");
    if (event.target == modal) {
        closeModal();
    }
};

// Fitur Enter pada keyboard laptop/PC
document.getElementById("nlp-input")?.addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
        handleProcess();
    }
});