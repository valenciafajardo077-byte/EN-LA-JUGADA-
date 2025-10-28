// === streaming.js ===
// Control del video principal y administración en vivo (usa admin.js global)

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-database.js";
import { firebaseConfig } from "../firebaseconfig.js";

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const streamRef = ref(db, "streamActual");

// Elementos del DOM
const liveVideo = document.getElementById("liveVideo");
const adminPanel = document.querySelector(".admin-only");
const inputVideo = document.getElementById("newVideo");
const btnChange = document.getElementById("btn-change-video");

// === Mostrar video actual desde Firebase ===
onValue(streamRef, (snapshot) => {
  const data = snapshot.val();

  // Limpia mensaje previo si existe
  const noStreamMsg = document.getElementById("noStream");
  if (noStreamMsg) noStreamMsg.remove();

  if (data && data.link) {
    // ✅ Si hay video en Firebase, lo muestra
    liveVideo.src = data.link;
  } else {
    // ❌ Si no hay link, muestra aviso
    liveVideo.src = "";
    liveVideo.insertAdjacentHTML(
      "afterend",
      `<p id="noStream" style="text-align:center; color:#bbb; margin-top:10px;">🎥 No hay transmisión activa actualmente</p>`
    );
  }
});

// === Detectar modo admin global (usando admin.js) ===
window.addEventListener("DOMContentLoaded", () => {
  const esAdmin = localStorage.getItem("modoAdmin") === "true";
  adminPanel.style.display = esAdmin ? "block" : "none";
});

// === Cambiar el video en Firebase ===
btnChange.addEventListener("click", async () => {
  const newLink = inputVideo.value.trim();

  if (!newLink || !newLink.includes("youtube.com/embed")) {
    alert("⚠️ Ingresa un link embed válido de YouTube (por ejemplo: https://www.youtube.com/embed/XXXX)");
    return;
  }

  try {
    await set(streamRef, { link: newLink });
    alert("✅ Directo actualizado correctamente.");
    inputVideo.value = "";

    // ✅ Actualiza inmediatamente el iframe sin esperar Firebase
    liveVideo.src = newLink;

  } catch (err) {
    console.error(err);
    alert("❌ Error al guardar el nuevo video en Firebase.");
  }
});

// === Cambiar el video principal al hacer clic en miniaturas ===
document.querySelectorAll(".video-item").forEach((item) => {
  item.addEventListener("click", () => {
    const videoUrl = item.dataset.video;
    liveVideo.src = videoUrl;
  });
});
