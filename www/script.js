const input = document.querySelector(".form input");
const generateBtn = document.querySelector(".generate");
const qrImg = document.querySelector(".qr-code img");
const colorPicker = document.querySelector(".color-picker");
const downloadBtn = document.querySelector(".download-btn");
const historyBox = document.querySelector(".history");
const themeToggle = document.querySelector(".theme-toggle");

// Scanner
const scanBtn = document.querySelector(".scan-btn");
const stopScanBtn = document.querySelector(".stop-scan");
const scannerSection = document.querySelector(".scanner-section");
const video = document.getElementById("scanner");

// Share buttons
const shareWhatsApp = document.querySelector(".share-whatsapp");
const shareInstagram = document.querySelector(".share-instagram");
const shareEmail = document.querySelector(".share-email");
const copyBtn = document.querySelector(".copy-link");

let qrValue = "";   // ✅ REAL QR TEXT
let history = [];
let stream;

// ---------- GENERATE QR ----------
generateBtn.addEventListener("click", () => {
    qrValue = input.value.trim();
    if (!qrValue) {
        alert("Please enter text or URL");
        return;
    }

    const color = colorPicker.value.replace("#", "");

    const qrURL =
        `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=${color}&bgcolor=FFFFFF&data=${encodeURIComponent(qrValue)}`;

    qrImg.src = qrURL;

    qrImg.onload = () => saveToHistory(qrURL);
});

// ---------- HISTORY ----------
function saveToHistory(src) {
    history.unshift(src);
    history = history.slice(0, 5);
    updateHistoryUI();
}

function updateHistoryUI() {
    historyBox.innerHTML = "";
    history.forEach(imgSrc => {
        const img = document.createElement("img");
        img.src = imgSrc;
        historyBox.appendChild(img);
    });
}

// ---------- DOWNLOAD ----------
downloadBtn.addEventListener("click", () => {
    if (!qrImg.src) return;

    const a = document.createElement("a");
    a.href = qrImg.src;
    a.download = "QRCode.png";
    a.click();
});

// ---------- SHARE (FIXED) ----------
shareWhatsApp.addEventListener("click", () => {
    if (!qrValue) return alert("Generate QR first");

    const url = `https://wa.me/?text=${encodeURIComponent(qrValue)}`;
    window.open(url, "_blank");
});

shareEmail.addEventListener("click", () => {
    if (!qrValue) return;

    window.location.href =
        `mailto:?subject=My QR Code&body=Here is the QR content:\n${qrValue}`;
});

shareInstagram.addEventListener("click", () => {
    alert("Instagram direct share not supported. Image downloaded instead.");
    downloadBtn.click();
});

// ---------- COPY LINK (MAIN FIX) ----------
copyBtn.addEventListener("click", async () => {
    if (!qrValue) {
        alert("Generate QR first!");
        return;
    }

    try {
        await navigator.clipboard.writeText(qrValue);
        alert("✅ QR content copied successfully!");
    } catch {
        alert("❌ Copy failed");
    }
});

// ---------- SCANNER ----------
scanBtn.addEventListener("click", async () => {
    scannerSection.style.display = "block";

    if (!("BarcodeDetector" in window)) {
        alert("QR Scanner not supported in your browser");
        return;
    }

    stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
    });
    video.srcObject = stream;

    const detector = new BarcodeDetector({ formats: ["qr_code"] });

    const scanLoop = async () => {
        try {
            const codes = await detector.detect(video);
            if (codes.length > 0) {
                alert("QR Detected:\n" + codes[0].rawValue);
                stopScanner();
            }
        } catch {}
        requestAnimationFrame(scanLoop);
    };

    scanLoop();
});

function stopScanner() {
    scannerSection.style.display = "none";
    if (stream) stream.getTracks().forEach(t => t.stop());
}

stopScanBtn.addEventListener("click", stopScanner);

// ---------- DARK MODE ----------
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
    document.body.classList.toggle("light");
    themeToggle.textContent =
        document.body.classList.contains("dark") ? "☀️" : "🌙";
});
