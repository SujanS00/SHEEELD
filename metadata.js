function checkMetadata() {
  let risk = "high"; // simulated for now
  let scoreImpact = 40;

  let result = {
    risk: risk,
    scoreImpact: scoreImpact
  };

  localStorage.setItem("metadataRisk", JSON.stringify(result));

  document.getElementById("metaResult").innerText = 
    "⚠️ Metadata contains hidden GPS location info";
}

document.getElementById("checkMetaBtn").addEventListener("click", checkMetadata);