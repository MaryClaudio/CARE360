// Care360 MVP
// The code is written in English, but the visible application content is in Spanish.

const inputIds = [
  "dailySteps",
  "inactivityHours",
  "nightBathroomVisits",
  "nightWakeups",
  "homeLighting",
  "previousFalls",
  "missedMedication"
];

const formValues = {};

function initializeApp() {
  inputIds.forEach((id) => {
    const input = document.getElementById(id);
    const valueLabel = document.getElementById(`${id}Value`);

    formValues[id] = Number(input.value);
    valueLabel.textContent = input.value;

    input.addEventListener("input", () => {
      formValues[id] = Number(input.value);
      valueLabel.textContent = input.value;
      calculateRisk();
    });
  });

  document.getElementById("simulateButton").addEventListener("click", calculateRisk);

  calculateRisk();
}

function calculateRisk() {
  const data = getCurrentData();

  let score = 0;
  const factors = [];
  const recommendations = [];

  // Lower daily activity can be associated with frailty or mobility reduction.
  if (data.dailySteps < 2000) {
    score += 22;
    factors.push("Actividad diaria muy baja.");
    recommendations.push("Revisar si existe debilidad, dolor, cansancio o reducción de movilidad.");
  } else if (data.dailySteps < 4000) {
    score += 12;
    factors.push("Actividad diaria reducida.");
    recommendations.push("Promover caminatas cortas y seguimiento de movilidad.");
  }

  // Long periods of inactivity can indicate mobility limitations or health issues.
  if (data.inactivityHours >= 10) {
    score += 20;
    factors.push("Inactividad prolongada durante el día.");
    recommendations.push("Contactar al usuario y verificar estado físico y emocional.");
  } else if (data.inactivityHours >= 6) {
    score += 10;
    factors.push("Nivel de inactividad superior a lo recomendable.");
    recommendations.push("Programar pausas activas o visita preventiva.");
  }

  // Night bathroom use and night wakeups can increase fall risk due to darkness and disorientation.
  if (data.nightBathroomVisits >= 4) {
    score += 16;
    factors.push("Uso frecuente del baño durante la noche.");
    recommendations.push("Revisar iluminación del camino al baño y retirar obstáculos.");
  }

  if (data.nightWakeups >= 4) {
    score += 14;
    factors.push("Varias levantadas nocturnas.");
    recommendations.push("Evaluar rutina de sueño y seguridad nocturna del dormitorio.");
  }

  // Poor lighting increases environmental risk.
  if (data.homeLighting <= 2) {
    score += 18;
    factors.push("Iluminación insuficiente en el hogar.");
    recommendations.push("Instalar luces nocturnas en dormitorio, pasillo y baño.");
  } else if (data.homeLighting === 3) {
    score += 8;
    factors.push("Iluminación mejorable.");
    recommendations.push("Mejorar iluminación en zonas de paso.");
  }

  // Previous falls are one of the strongest practical indicators of future risk.
  if (data.previousFalls >= 2) {
    score += 24;
    factors.push("Historial reciente de caídas repetidas.");
    recommendations.push("Solicitar evaluación profesional del riesgo de caída.");
  } else if (data.previousFalls === 1) {
    score += 14;
    factors.push("Caída previa registrada.");
    recommendations.push("Revisar causas de la caída anterior y adaptar el hogar.");
  }

  // Medication adherence can influence dizziness, instability or missed treatments.
  if (data.missedMedication >= 4) {
    score += 14;
    factors.push("Olvidos frecuentes de medicación.");
    recommendations.push("Activar recordatorios y notificar a familiar o cuidador.");
  } else if (data.missedMedication >= 2) {
    score += 7;
    factors.push("Algunos olvidos de medicación.");
    recommendations.push("Mantener seguimiento de adherencia semanal.");
  }

  // Cap score to 100.
  score = Math.min(score, 100);

  const riskResult = classifyRisk(score);

  renderRiskScore(score, riskResult);
  renderFactors(factors);
  renderRecommendations(recommendations, score);
}

function getCurrentData() {
  return {
    dailySteps: Number(document.getElementById("dailySteps").value),
    inactivityHours: Number(document.getElementById("inactivityHours").value),
    nightBathroomVisits: Number(document.getElementById("nightBathroomVisits").value),
    nightWakeups: Number(document.getElementById("nightWakeups").value),
    homeLighting: Number(document.getElementById("homeLighting").value),
    previousFalls: Number(document.getElementById("previousFalls").value),
    missedMedication: Number(document.getElementById("missedMedication").value)
  };
}

function classifyRisk(score) {
  if (score >= 75) {
    return {
      level: "Crítico",
      title: "Riesgo crítico de caída",
      message: "Se recomienda intervención inmediata de familiar, cuidador o servicio de asistencia.",
      className: "critical-risk",
      borderColor: "#ef4444"
    };
  }

  if (score >= 50) {
    return {
      level: "Alto",
      title: "Riesgo alto de caída",
      message: "Existen señales relevantes que requieren revisión preventiva del hogar y del estado del usuario.",
      className: "high-risk",
      borderColor: "#f97316"
    };
  }

  if (score >= 25) {
    return {
      level: "Medio",
      title: "Riesgo moderado",
      message: "Se detectan cambios o condiciones que conviene vigilar durante los próximos días.",
      className: "medium-risk",
      borderColor: "#eab308"
    };
  }

  return {
    level: "Bajo",
    title: "Rutina estable",
    message: "Los datos actuales no muestran señales críticas de riesgo.",
    className: "low-risk",
    borderColor: "#22c55e"
  };
}

function renderRiskScore(score, riskResult) {
  const riskScore = document.getElementById("riskScore");
  const riskLevel = document.getElementById("riskLevel");
  const statusBox = document.getElementById("statusBox");
  const statusTitle = document.getElementById("statusTitle");
  const statusMessage = document.getElementById("statusMessage");
  const scoreCircle = document.querySelector(".score-circle");

  riskScore.textContent = score;
  riskLevel.textContent = riskResult.level;
  statusTitle.textContent = riskResult.title;
  statusMessage.textContent = riskResult.message;

  statusBox.className = `status-box ${riskResult.className}`;
  scoreCircle.style.borderColor = riskResult.borderColor;
}

function renderFactors(factors) {
  const riskFactors = document.getElementById("riskFactors");

  riskFactors.innerHTML = "";

  if (factors.length === 0) {
    riskFactors.innerHTML = "<li>Sin factores críticos detectados.</li>";
    return;
  }

  factors.forEach((factor) => {
    const item = document.createElement("li");
    item.textContent = factor;
    riskFactors.appendChild(item);
  });
}

function renderRecommendations(recommendations, score) {
  const recommendationList = document.getElementById("recommendations");

  recommendationList.innerHTML = "";

  if (recommendations.length === 0) {
    recommendationList.innerHTML = "<li>Mantener seguimiento diario de actividad y rutina.</li>";
    return;
  }

  recommendations.forEach((recommendation) => {
    const item = document.createElement("li");
    item.textContent = recommendation;
    recommendationList.appendChild(item);
  });

  if (score >= 50) {
    const urgentItem = document.createElement("li");
    urgentItem.textContent = "Priorizar llamada o visita preventiva en las próximas horas.";
    recommendationList.appendChild(urgentItem);
  }
}

initializeApp();