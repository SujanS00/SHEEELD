// ================= CONFIG =================
const API_KEY = "YOUR_GEMINI_KEY";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

// ================= STATE =================
let currentPhase = 0;
let totalPhases = 3;
let streak = 0;
let xp = parseInt(localStorage.getItem("sheshield_xp")) || 1250;
let missionData = [];

document.getElementById("user-xp").textContent = xp;

// ================= ELEMENTS =================
const textEl = document.getElementById("mission-text");
const actionsEl = document.getElementById("mission-actions");
const progressBar = document.getElementById("progress-bar");
const phaseText = document.getElementById("mission-phase");
const phaseTitle = document.getElementById("phase-title");
const xpEl = document.getElementById("user-xp");
const container = document.getElementById("mission-container");
const setupHeader = document.getElementById("setup-header");

// ================= MODES =================
document.getElementById("start-arcade").onclick = () => startMission(arcadeMissions);

document.getElementById("generate-mission").onclick = async () => {
    const btn = document.getElementById("generate-mission");
    btn.innerHTML = "⚡ Generating AI Mission...";
    btn.disabled = true;

    const data = await fetchAIQuestions();

    btn.innerHTML = "AI Simulation";
    btn.disabled = false;

    startMission(data);
};

// ================= START =================
// ================= START (Updated for Random 5) =================
function startMission(data) {
    // 1. Create a copy and shuffle the array
    const shuffled = [...data].sort(() => 0.5 - Math.random());
    
    // 2. Take only the first 5 for this session
    missionData = shuffled.slice(0, 5);
    
    currentPhase = 0;
    streak = 0;
    totalPhases = missionData.length; // This will now be 5

    setupHeader.classList.add("hidden");
    container.classList.remove("hidden");

    loadPhase();
}

// ================= AI FETCH =================
async function fetchAIQuestions() {
    try {
        const res = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `
Generate 3 UNIQUE cyber safety scenarios.

STRICT JSON ARRAY:
[
  {
    "phaseName": "Short Title",
    "scenario": "1 line intense scenario",
    "choices": [
      {"text": "...", "impact": "...", "isCorrect": true},
      {"text": "...", "impact": "...", "isCorrect": false}
    ]
  }
]

Context:
A girl named Ananya in Chennai with exposed routine.
`
                    }]
                }]
            })
        });

        let data = await res.json();
        let raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

        raw = raw.replace(/```json|```/g, "").trim();

        return JSON.parse(raw);

    } catch (err) {
        console.warn("⚠️ AI failed → fallback used");
        return arcadeMissions;
    }
}

// ================= LOAD PHASE =================
function loadPhase() {
    const mission = missionData[currentPhase];

    textEl.textContent = mission.scenario;
    phaseText.textContent = `Phase ${currentPhase + 1}`;
    phaseTitle.textContent = mission.phaseName;

    document.getElementById("phase-count").textContent =
        `${currentPhase + 1}/${totalPhases}`;

    // ✅ FIXED progress
    progressBar.style.width =
        `${((currentPhase + 1) / totalPhases) * 100}%`;

    actionsEl.innerHTML = "";

    mission.choices.forEach(choice => {
        const btn = document.createElement("button");

        btn.className = `
            p-6 rounded-3xl bg-white/5 border border-white/10
            hover:bg-white/10 transition-all text-left
        `;

        btn.innerHTML = `
            <div class="font-bold text-white mb-2">${choice.text}</div>
            <div class="impact hidden text-xs text-slate-400 italic">
                ${choice.impact}
            </div>
        `;

        btn.onclick = (e) => handleChoice(e, btn, choice.isCorrect);

        actionsEl.appendChild(btn);
    });
}

// ================= HANDLE =================
function handleChoice(e, selectedBtn, isCorrect) {
    const allBtns = actionsEl.querySelectorAll("button");
    allBtns.forEach(b => b.onclick = null);

    selectedBtn.querySelector(".impact").classList.remove("hidden");

    let gainedXP;

    if (isCorrect) {
        streak++;
        gainedXP = 100 + (streak * 50);

        selectedBtn.classList.add("border-green-500", "pulse-correct");

    } else {
        streak = 0;
        gainedXP = 20;

        selectedBtn.classList.add("border-red-500", "shake-wrong");
    }

    spawnXP(e.clientX, e.clientY, gainedXP);

    setTimeout(() => {
        currentPhase++;

        if (currentPhase < totalPhases) {
            loadPhase();
        } else {
            endMission();
        }

    }, 1800);
}

// ================= XP EFFECT =================
function spawnXP(x, y, amount) {
    const particle = document.createElement("div");
    particle.className = "xp-particle";
    particle.style.left = x + "px";
    particle.style.top = y + "px";
    particle.innerText = `+${amount} XP`;

    document.body.appendChild(particle);

    xp += amount;
    xpEl.innerText = xp;
    localStorage.setItem("sheshield_xp", xp);

    xpEl.classList.add("xp-update-anim");

    setTimeout(() => {
        particle.remove();
        xpEl.classList.remove("xp-update-anim");
    }, 1200);
}

// ================= END =================
function endMission() {
    progressBar.style.width = "100%";

    textEl.innerHTML = `
        🏆 <br><br>
        Mission Complete<br><br>
        Final XP: <span class="text-pink-400">${xp}</span><br>
        🔥 Streak: ${streak}
    `;

    actionsEl.innerHTML = `
        <button onclick="location.reload()" 
        class="w-full p-4 bg-pink-500 text-white font-black rounded-2xl">
        Play Again
        </button>
    `;
}

// ================= FALLBACK =================
const arcadeMissions = [
    // --- PHISHING & LINKS ---
    { phaseName: "Urgent Alert", scenario: "Email: 'Your Netflix subscription expired. Update payment now or lose access.'", choices: [{ text: "Check sender email", impact: "Smart. Often it's a fake Gmail address.", isCorrect: true }, { text: "Click the link", impact: "Fake site stole your card info.", isCorrect: false }] },
    { phaseName: "Win Big!", scenario: "WhatsApp: 'You won a ₹50,000 Amazon gift card! Click to claim.'", choices: [{ text: "Delete & Block", impact: "Safe. It's a classic scam.", isCorrect: true }, { text: "Fill out the form", impact: "Your personal data was sold.", isCorrect: false }] },
    { phaseName: "Verification", scenario: "SMS: 'Your Instagram will be deleted in 24h. Click here to verify.'", choices: [{ text: "Ignore/Check app", impact: "Real alerts appear in the app.", isCorrect: true }, { text: "Verify via link", impact: "Hackers took your login token.", isCorrect: false }] },
    { phaseName: "The PDF", scenario: "An unknown contact sends a file: 'Ananya_Photos_Private.pdf'.", choices: [{ text: "Don't open/Report", impact: "Likely a virus or malware.", isCorrect: true }, { text: "Open to see", impact: "Spyware installed on your phone.", isCorrect: false }] },
    { phaseName: "Job Offer", scenario: "LinkedIn message: 'Work from home, ₹5k/day. Just pay for the kit.'", choices: [{ text: "Decline/Report", impact: "Legit jobs never ask for money.", isCorrect: true }, { text: "Pay for kit", impact: "It's a money-mule scam.", isCorrect: false }] },

    // --- SOCIAL MEDIA & PRIVACY ---
    { phaseName: "Live Stream", scenario: "You're streaming. Someone asks: 'Is that the park near the Metro?'", choices: [{ text: "Ignore question", impact: "Keeps your location vague.", isCorrect: true }, { text: "Confirm location", impact: "They now know exactly where you are.", isCorrect: false }] },
    { phaseName: "Friend Request", scenario: "A guy with 5 mutual friends (all girls) adds you. No profile pic.", choices: [{ text: "Reject request", impact: "Common 'catfish' tactic.", isCorrect: true }, { text: "Accept it", impact: "They can now see your private posts.", isCorrect: false }] },
    { phaseName: "Routine Post", scenario: "You post a photo of your 'Morning Coffee' at the same cafe every day.", choices: [{ text: "Post at random times", impact: "Harder to predict your routine.", isCorrect: true }, { text: "Keep posting daily", impact: "Stalkers can predict your location.", isCorrect: false }] },
    { phaseName: "Oversharing", scenario: "You're excited! You post a photo of your new Flight Ticket.", choices: [{ text: "Hide the barcode", impact: "Barcodes contain your full data.", isCorrect: true }, { text: "Show the whole ticket", impact: "Hackers can steal your flight credit.", isCorrect: false }] },
    { phaseName: "Tagging", scenario: "A friend tags you in a post showing your house number.", choices: [{ text: "Ask to remove/Untag", impact: "Protects your physical privacy.", isCorrect: true }, { text: "Leave it", impact: "Your address is now searchable.", isCorrect: false }] },

    // --- DEVICE & NETWORK ---
    { phaseName: "Public Wi-Fi", scenario: "You're at a mall. 'Free_Public_WiFi' is available without a password.", choices: [{ text: "Use Mobile Data", impact: "Encrypted and much safer.", isCorrect: true }, { text: "Join the Wi-Fi", impact: "A 'man-in-the-middle' can see traffic.", isCorrect: false }] },
    { phaseName: "Software Update", scenario: "Your phone says: 'System Update Required (Security Patch)'.", choices: [{ text: "Install now", impact: "Patches known vulnerabilities.", isCorrect: true }, { text: "Remind me later", impact: "Device stays vulnerable to hacks.", isCorrect: false }] },
    { phaseName: "Charger Theft", scenario: "You're at a station. A stranger offers to plug your phone into their laptop.", choices: [{ text: "Decline", impact: "Prevent 'Juice Jacking' data theft.", isCorrect: true }, { text: "Plug it in", impact: "They can sync and steal your files.", isCorrect: false }] },
    { phaseName: "App Permissions", scenario: "A simple 'Calculator' app asks for 'Location' and 'Microphone' access.", choices: [{ text: "Deny permissions", impact: "Apps shouldn't overreach.", isCorrect: true }, { text: "Allow all", impact: "The app is likely selling your data.", isCorrect: false }] },
    { phaseName: "The Lost USB", scenario: "You find a USB drive in the college library labeled 'Final Exams'.", choices: [{ text: "Turn it into staff", impact: "Plugging it in is a massive risk.", isCorrect: true }, { text: "Check it on laptop", impact: "Auto-run malware infected you.", isCorrect: false }] },

    // --- ACCOUNT SECURITY ---
    { phaseName: "Password Habit", scenario: "You use 'Ananya@123' for Instagram, Gmail, and your Bank.", choices: [{ text: "Use different ones", impact: "Prevents a 'credential domino' effect.", isCorrect: true }, { text: "Keep it easy", impact: "One leak ruins every account.", isCorrect: false }] },
    { phaseName: "2FA Prompt", scenario: "You get a login code via SMS that you didn't request.", choices: [{ text: "Change password", impact: "Someone already knows your password.", isCorrect: true }, { text: "Ignore it", impact: "They might try a different way.", isCorrect: false }] },
    { phaseName: "Old Accounts", scenario: "You remember an old 'Ask.fm' account from 5 years ago.", choices: [{ text: "Delete it", impact: "Reduces your 'attack surface'.", isCorrect: true }, { text: "Leave it", impact: "Old accounts are easy targets.", isCorrect: false }] },
    { phaseName: "Shared Laptop", scenario: "You log into Facebook at a cyber cafe.", choices: [{ text: "Use Incognito + Log out", impact: "Doesn't save your session.", isCorrect: true }, { text: "Just close tab", impact: "Next person is logged into you.", isCorrect: false }] },
    { phaseName: "Security Questions", scenario: "A quiz asks: 'What was your first pet's name?' (This is your security Q).", choices: [{ text: "Skip the quiz", impact: "Don't give away security answers.", isCorrect: true }, { text: "Answer honestly", impact: "Hackers can now reset your password.", isCorrect: false }] },

    // --- REAL WORLD & CATFISHING ---
    { phaseName: "Meeting Up", scenario: "A 'friend' from an online game wants to meet in a quiet park.", choices: [{ text: "Public place + Friend", impact: "Safe meeting protocol.", isCorrect: true }, { text: "Go alone", impact: "Extremely dangerous situation.", isCorrect: false }] },
    { phaseName: "Camera Check", scenario: "You're not using your laptop, but the green camera light is on.", choices: [{ text: "Tape it/Run scan", impact: "Possible RAT (Remote Access Trojan).", isCorrect: true }, { text: "Ignore it", impact: "Someone could be watching you.", isCorrect: false }] },
    { phaseName: "Photo Metadata", scenario: "You post a high-res photo from your balcony.", choices: [{ text: "Strip EXIF data", impact: "Removes hidden GPS coordinates.", isCorrect: true }, { text: "Post raw photo", impact: "Anyone can find your exact flat.", isCorrect: false }] },
    { phaseName: "The Call", scenario: "Bank calls: 'There is a fraud on your account. Tell me the OTP to stop it.'", choices: [{ text: "Hang up", impact: "Banks NEVER ask for OTP over phone.", isCorrect: true }, { text: "Give the OTP", impact: "The 'fraud' was the person calling.", isCorrect: false }] },
    { phaseName: "Shoulder Surfing", scenario: "You're typing your PIN at the ATM; someone is standing very close.", choices: [{ text: "Cover the keypad", impact: "Simple physical protection.", isCorrect: true }, { text: "Type quickly", impact: "They likely recorded your hand.", isCorrect: false }] },

    // --- ADDING 25 MORE (Shortened for brevity) ---
    { phaseName: "Browser Save", scenario: "Chrome asks: 'Save password for Banking Site?'", choices: [{ text: "Never for this site", isCorrect: true }, { text: "Save", isCorrect: false }] },
    { phaseName: "Dating App", scenario: "Match asks for your Instagram handle immediately.", choices: [{ text: "Wait/Stay in app", isCorrect: true }, { text: "Give it", isCorrect: false }] },
    { phaseName: "QR Code", scenario: "A random sticker on a pole says 'Scan for free boba'.", choices: [{ text: "Ignore", isCorrect: true }, { text: "Scan", isCorrect: false }] },
    { phaseName: "App Store", scenario: "An app is only available as an 'APK' on a random website.", choices: [{ text: "Don't install", isCorrect: true }, { text: "Install", isCorrect: false }] },
    { phaseName: "Email CC", scenario: "Sending an email to 50 strangers.", choices: [{ text: "Use BCC", isCorrect: true }, { text: "Use CC", isCorrect: false }] },
    { phaseName: "Terms of Service", scenario: "App asks for access to your entire Contact List.", choices: [{ text: "Deny", isCorrect: true }, { text: "Accept", isCorrect: false }] },
    { phaseName: "Sensitive Info", scenario: "Sending a photo of your Aadhaar card on a public group.", choices: [{ text: "Don't send", isCorrect: true }, { text: "Send", isCorrect: false }] },
    { phaseName: "VPN", scenario: "Using a 'Totally Free Unlimited VPN' with no reviews.", choices: [{ text: "Avoid", isCorrect: true }, { text: "Use it", isCorrect: false }] },
    { phaseName: "Fake Celeb", scenario: "A 'Verified' celeb account with 100 followers DMs you.", choices: [{ text: "Report/Block", isCorrect: true }, { text: "Reply", isCorrect: false }] },
    { phaseName: "Emergency Scam", scenario: "Friend DMs: 'I'm stuck in London, send ₹10k immediately!'", choices: [{ text: "Call them first", isCorrect: true }, { text: "Send money", isCorrect: false }] },
    { phaseName: "Unsubscribe", scenario: "Got spam. Link says 'Unsubscribe here'.", choices: [{ text: "Mark as Spam", isCorrect: true }, { text: "Click Unsubscribe", isCorrect: false }] },
    { phaseName: "Password Manager", scenario: "Thinking about using a password manager.", choices: [{ text: "Great idea", isCorrect: true }, { text: "Too risky", isCorrect: false }] },
    { phaseName: "Router Security", scenario: "Your home Wi-Fi password is 'admin123'.", choices: [{ text: "Change it", isCorrect: true }, { text: "Leave it", isCorrect: false }] },
    { phaseName: "Bio-link", scenario: "TikTok bio link: 'Earn money watching vids'.", choices: [{ text: "Ignore", isCorrect: true }, { text: "Click", isCorrect: false }] },
    { phaseName: "Two-Factor", scenario: "Should you use App-based 2FA (like Authy) or SMS?", choices: [{ text: "App-based", isCorrect: true }, { text: "SMS", isCorrect: false }] },
    { phaseName: "Cloud Storage", scenario: "Storing sensitive diary in an unprotected Google Doc.", choices: [{ text: "Add password/2FA", isCorrect: true }, { text: "Leave as is", isCorrect: false }] },
    { phaseName: "Smart Home", scenario: "Setting up a smart bulb without changing default pass.", choices: [{ text: "Change pass", isCorrect: true }, { text: "Plug and play", isCorrect: false }] },
    { phaseName: "Work Email", scenario: "Using work email for personal dating apps.", choices: [{ text: "Separate them", isCorrect: true }, { text: "Use one", isCorrect: false }] },
    { phaseName: "Discord Bot", scenario: "Random bot DMs: 'Verify your wallet to stay in server'.", choices: [{ text: "Ignore/Report", isCorrect: true }, { text: "Link wallet", isCorrect: false }] },
    { phaseName: "Recovery Email", scenario: "Haven't updated recovery phone number in 3 years.", choices: [{ text: "Update now", isCorrect: true }, { text: "Do it later", isCorrect: false }] },
    { phaseName: "Auto-fill", scenario: "Address auto-fills on a sketchy shopping site.", choices: [{ text: "Clear/Don't use", isCorrect: true }, { text: "Submit", isCorrect: false }] },
    { phaseName: "Social Login", scenario: "Using 'Login with Facebook' for every random site.", choices: [{ text: "Use email/Pass", isCorrect: true }, { text: "Keep using FB", isCorrect: false }] },
    { phaseName: "Webcam Cover", scenario: "Considering a physical slider for your webcam.", choices: [{ text: "Highly recommended", isCorrect: true }, { text: "Not needed", isCorrect: false }] },
    { phaseName: "Search Engine", scenario: "Want more privacy while searching.", choices: [{ text: "Use DuckDuckGo", isCorrect: true }, { text: "Use Google", isCorrect: false }] },
    { phaseName: "Encryption", scenario: "Sending a password via WhatsApp vs. Plain Text SMS.", choices: [{ text: "WhatsApp (E2EE)", isCorrect: true }, { text: "SMS", isCorrect: false }] }
];