function analyzeLocationRisk() {
  let freq = document.getElementById("locationFreq").value;

  let risk = freq;
  let scoreImpact = 0;

  if (freq === "high") scoreImpact = 30;
  else if (freq === "medium") scoreImpact = 20;
  else scoreImpact = 10;

  let result = {
    risk: risk,
    scoreImpact: scoreImpact
  };

  localStorage.setItem("locationRisk", JSON.stringify(result));

  document.getElementById("locationResult").innerText = 
    "Risk Level: " + risk.toUpperCase();
}

document.getElementById("analyzeBtn").addEventListener("click", analyzeLocationRisk);