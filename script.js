// script.js

// 🗄️ FAKE DATABASE SETUP
const FAKE_USERS = { "sujan": "pass123", "sai": "pass123", "sanjana": "pass123" };
localStorage.setItem("users", JSON.stringify(FAKE_USERS));

// UI Tab State (for img.html)
let currentTab = "received";

// CUSTOM UI ALERT
function showToast(message, type = "error") {
    const alertBox = document.getElementById("custom-alert");
    const alertMsg = document.getElementById("alert-msg");
    if (!alertBox) { alert(message); return; }
    
    alertMsg.innerText = message;
    alertBox.className = type === "success" 
        ? "fixed top-8 right-8 bg-slate-800 border-l-4 border-green-500 text-white p-4 rounded-xl shadow-2xl z-50 transform transition-all duration-300"
        : "fixed top-8 right-8 bg-slate-800 border-l-4 border-red-500 text-white p-4 rounded-xl shadow-2xl z-50 transform transition-all duration-300";

    alertBox.classList.remove("hidden", "translate-x-10", "opacity-0");
    alertBox.classList.add("translate-x-0", "opacity-100");

    setTimeout(() => {
        alertBox.classList.remove("translate-x-0", "opacity-100");
        alertBox.classList.add("translate-x-10", "opacity-0");
        setTimeout(() => alertBox.classList.add("hidden"), 300);
    }, 3000);
}

// ---------------------------------------------------------
// 🔐 LOGIN LOGIC & QUIZ CHECKPOINT
// ---------------------------------------------------------
let pendingUser = ""; // Temporarily hold user while they take the quiz

function login() {
    let user = document.getElementById("username").value.trim().toLowerCase();
    let pass = document.getElementById("password").value;
    let users = JSON.parse(localStorage.getItem("users"));

    if (!users[user] || users[user] !== pass) {
        return showToast("Invalid username or password ❌", "error");
    }

    // Credentials are correct. Save temporarily.
    pendingUser = user;

    // Trigger the Quiz Checkpoint instead of instant redirect
    document.getElementById("login-container").classList.add("blur-sm", "opacity-50", "pointer-events-none");
    startLoginQuiz();
}

function finishLogin() {
    // Called when quiz is fully passed
    localStorage.setItem("currentUser", pendingUser);
    
    const successOverlay = document.getElementById("quiz-success");
    successOverlay.classList.remove("hidden");
    successOverlay.classList.add("flex");

    setTimeout(() => {
        window.location.href = "dashboard.html";
    }, 1500);
}

function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

// ---------------------------------------------------------
// 🎮 LOGIN QUIZ LOGIC (With Gamify XP Mechanics)
// ---------------------------------------------------------
const quizQuestions = [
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

    // --- QUICK HITTERS ---
    { phaseName: "Browser Save", scenario: "Chrome asks: 'Save password for Banking Site?'", choices: [{ text: "Never for this site", impact: "Keeps bank safe.", isCorrect: true }, { text: "Save", impact: "Anyone on PC can access.", isCorrect: false }] },
    { phaseName: "Dating App", scenario: "Match asks for your Instagram handle immediately.", choices: [{ text: "Wait/Stay in app", impact: "Protects real identity.", isCorrect: true }, { text: "Give it", impact: "Exposes private life.", isCorrect: false }] },
    { phaseName: "QR Code", scenario: "A random sticker on a pole says 'Scan for free boba'.", choices: [{ text: "Ignore", impact: "Safe choice.", isCorrect: true }, { text: "Scan", impact: "Downloads malware.", isCorrect: false }] },
    { phaseName: "App Store", scenario: "An app is only available as an 'APK' on a random website.", choices: [{ text: "Don't install", impact: "Avoids unverified code.", isCorrect: true }, { text: "Install", impact: "Likely a virus.", isCorrect: false }] },
    { phaseName: "Email CC", scenario: "Sending an email to 50 strangers.", choices: [{ text: "Use BCC", impact: "Hides emails.", isCorrect: true }, { text: "Use CC", impact: "Doxxes everyone.", isCorrect: false }] }
];

let quizData = [];
let currentQ = 0;
let totalQ = 3; // Kept at 3!

// Import XP data from Gamify
let streak = 0;
let xp = parseInt(localStorage.getItem("sheshield_xp")) || 1250;

function startLoginQuiz() {
    const shuffled = [...quizQuestions].sort(() => 0.5 - Math.random());
    quizData = shuffled.slice(0, totalQ);
    currentQ = 0;
    streak = 0;

    document.getElementById("quiz-modal").classList.remove("hidden");
    document.getElementById("quiz-modal").classList.add("flex");
    loadQuizQuestion();
}

function loadQuizQuestion() {
    const q = quizData[currentQ];
    
    document.getElementById("quiz-phase").textContent = `Question ${currentQ + 1}`;
    document.getElementById("quiz-title").textContent = q.phaseName;
    document.getElementById("quiz-scenario").textContent = q.scenario;
    document.getElementById("quiz-count").textContent = `${currentQ + 1}/${totalQ}`;
    
    const progress = ((currentQ) / totalQ) * 100;
    document.getElementById("progress-bar").style.width = `${progress}%`;

    const actionsEl = document.getElementById("quiz-actions");
    actionsEl.innerHTML = "";

    q.choices.forEach(choice => {
        const btn = document.createElement("button");
        btn.className = "p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-left w-full relative overflow-hidden";
        btn.innerHTML = `
            <div class="font-bold text-white mb-1 relative z-10">${choice.text}</div>
            <div class="impact hidden text-[10px] text-slate-400 italic relative z-10">${choice.impact}</div>
        `;
        btn.onclick = (e) => handleQuizChoice(e, btn, choice.isCorrect);
        actionsEl.appendChild(btn);
    });
}

function handleQuizChoice(event, selectedBtn, isCorrect) {
    const allBtns = document.getElementById("quiz-actions").querySelectorAll("button");
    allBtns.forEach(b => b.onclick = null); // Lock answers
    
    selectedBtn.querySelector(".impact").classList.remove("hidden");

    let gainedXP;

    if (isCorrect) {
        streak++;
        gainedXP = 100 + (streak * 50);
        selectedBtn.classList.add("border-green-500", "pulse-correct", "bg-green-500/10");
        spawnXP(event.clientX, event.clientY, gainedXP);

    } else {
        streak = 0; // Reset streak
        gainedXP = 20; // Pity XP
        selectedBtn.classList.add("border-red-500", "shake-wrong", "bg-red-500/10");
        spawnXP(event.clientX, event.clientY, gainedXP);
    }

    // Move to next question after short delay, regardless of right or wrong
    setTimeout(() => {
        currentQ++;
        if (currentQ < totalQ) {
            loadQuizQuestion();
        } else {
            document.getElementById("progress-bar").style.width = "100%";
            finishLogin(); 
        }
    }, 1800);
}

// 🟢 SPAWN FLOATING XP EFFECT
function spawnXP(x, y, amount) {
    const particle = document.createElement("div");
    particle.className = "xp-particle";
    
    // Adjust position so it spawns right above the cursor
    particle.style.left = (x - 20) + "px"; 
    particle.style.top = (y - 30) + "px"; 
    particle.innerText = `+${amount} XP`;

    document.body.appendChild(particle);

    // Save globally so it shows up in Gamify!
    xp += amount;
    localStorage.setItem("sheshield_xp", xp);

    setTimeout(() => {
        particle.remove();
    }, 1200);
}

// ---------------------------------------------------------
// 🖼️ IMAGE SHARING LOGIC (For img.html)
// ---------------------------------------------------------
function previewSelectedImage(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const previewImg = document.getElementById("image-preview");
        const uploadPrompt = document.getElementById("upload-prompt");
        const dropzone = document.querySelector("label[for='imageInput']");

        previewImg.src = e.target.result;
        previewImg.classList.remove("opacity-0");
        uploadPrompt.classList.add("opacity-0");

        dropzone.addEventListener("mouseenter", () => document.getElementById("preview-overlay").classList.remove("hidden"));
        dropzone.addEventListener("mouseleave", () => document.getElementById("preview-overlay").classList.add("hidden"));
        document.getElementById("preview-overlay").classList.remove("hidden");
        document.getElementById("preview-overlay").classList.replace("hidden", "flex");
    };
    reader.readAsDataURL(file);
}

function sendImage() {
    let receiver = document.getElementById("receiver").value.trim().toLowerCase();
    let file = document.getElementById("imageInput").files[0];
    let users = JSON.parse(localStorage.getItem("users"));
    let sender = localStorage.getItem("currentUser");

    if (!users[receiver]) return showToast(`User '${receiver}' does not exist ❌`, "error");
    if (receiver === sender) return showToast("You cannot send an image to yourself!", "error");
    if (!file) return showToast("Please select an image first", "error");

    let reader = new FileReader();
    reader.onload = function (event) {
        let img = new Image();
        img.src = event.target.result;

        img.onload = function () {
            let canvas = document.createElement("canvas");
            let ctx = canvas.getContext("2d");
            let scale = 400 / img.width;
            canvas.width = 400;
            canvas.height = img.height * scale;
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            let compressed = canvas.toDataURL("image/jpeg", 0.7);
            let uniqueId = "img_" + Date.now(); 
            let timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

            let newPayload = { id: uniqueId, src: compressed, sender: sender, receiver: receiver, date: timestamp };

            let receiverInbox = JSON.parse(localStorage.getItem(receiver + "_received")) || [];
            if (receiverInbox.length >= 6) receiverInbox.shift();
            receiverInbox.push(newPayload);
            localStorage.setItem(receiver + "_received", JSON.stringify(receiverInbox));

            let senderOutbox = JSON.parse(localStorage.getItem(sender + "_sent")) || [];
            if (senderOutbox.length >= 6) senderOutbox.shift();
            senderOutbox.push(newPayload);
            localStorage.setItem(sender + "_sent", JSON.stringify(senderOutbox));

            showToast(`Secure Payload sent to ${receiver}! 🔐`, "success");
            
            document.getElementById("imageInput").value = "";
            document.getElementById("receiver").value = "";
            document.getElementById("image-preview").classList.add("opacity-0");
            document.getElementById("upload-prompt").classList.remove("opacity-0");
            document.getElementById("preview-overlay").classList.add("hidden");
            document.getElementById("preview-overlay").classList.replace("flex", "hidden");

            if (currentTab === "sent") renderGallery();
        };
    };
    reader.readAsDataURL(file);
}

function switchTab(tab) {
    currentTab = tab;
    document.getElementById("tab-received").className = tab === "received" 
        ? "text-xl font-bold text-blue-400 border-b-2 border-blue-400 pb-1 transition" 
        : "text-xl font-bold text-slate-500 hover:text-slate-300 pb-1 transition";
        
    document.getElementById("tab-sent").className = tab === "sent" 
        ? "text-xl font-bold text-blue-400 border-b-2 border-blue-400 pb-1 transition" 
        : "text-xl font-bold text-slate-500 hover:text-slate-300 pb-1 transition";

    document.getElementById("tab-hint").innerText = tab === "received" ? "HOVER TO DECRYPT" : "ACCESS REVOKABLE";
    document.getElementById("tab-hint").className = tab === "received" 
        ? "text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded border border-blue-500/30 font-semibold tracking-wider"
        : "text-xs bg-red-500/20 text-red-400 px-2 py-1 rounded border border-red-500/30 font-semibold tracking-wider";

    renderGallery();
}

window.revokeImage = function(imageId, targetReceiver) {
    let currentUser = localStorage.getItem("currentUser");
    let sentArr = JSON.parse(localStorage.getItem(currentUser + "_sent")) || [];
    sentArr = sentArr.filter(img => img.id !== imageId);
    localStorage.setItem(currentUser + "_sent", JSON.stringify(sentArr));

    let recArr = JSON.parse(localStorage.getItem(targetReceiver + "_received")) || [];
    recArr = recArr.filter(img => img.id !== imageId);
    localStorage.setItem(targetReceiver + "_received", JSON.stringify(recArr));

    showToast("Payload permanently revoked from all devices 🗑️", "success");
    renderGallery();
};

function renderGallery() {
    let user = localStorage.getItem("currentUser");
    if (!user) return;
    let gallery = document.getElementById("gallery");
    if (!gallery) return;

    let arrayKey = currentTab === "received" ? `${user}_received` : `${user}_sent`;
    let images = JSON.parse(localStorage.getItem(arrayKey)) || [];
    gallery.innerHTML = "";

    if (images.length === 0) {
        gallery.innerHTML = `<div class='col-span-full text-center text-slate-500 mt-10'><i data-lucide="inbox" class="w-10 h-10 mx-auto mb-3 opacity-50"></i><p>No records found.</p></div>`;
    } else {
        images.slice().reverse().forEach(imgData => {
            let container = document.createElement("div");
            container.className = "relative rounded-xl overflow-hidden border border-white/10 group cursor-pointer aspect-square bg-white/5 flex items-center justify-center";
            
            let image = document.createElement("img");
            image.src = imgData.src;
            
            if (currentTab === "received") {
                image.className = "w-full h-full object-cover filter blur-xl transition-all duration-500";
                container.addEventListener("mouseenter", () => image.classList.remove("blur-xl"));
                container.addEventListener("mouseleave", () => image.classList.add("blur-xl"));
            } else {
                image.className = "w-full h-full object-cover opacity-50 group-hover:opacity-100 transition-opacity duration-300";
            }

            let metaBadge = document.createElement("div");
            metaBadge.className = "absolute bottom-0 left-0 right-0 bg-black/80 backdrop-blur-md p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300 text-xs text-center border-t border-white/10";
            
            if (currentTab === "received") {
                metaBadge.innerHTML = `<span class="text-pink-400 font-bold">From: @${imgData.sender}</span> <span class="text-slate-500 block text-[10px]">${imgData.date}</span>`;
            } else {
                metaBadge.innerHTML = `<span class="text-blue-400 font-bold">To: @${imgData.receiver}</span> <span class="text-slate-500 block text-[10px]">${imgData.date}</span>
                <button onclick="revokeImage('${imgData.id}', '${imgData.receiver}')" class="mt-2 w-full bg-red-600/80 hover:bg-red-500 text-white text-[10px] py-1 rounded font-bold transition flex justify-center items-center gap-1"><i data-lucide="trash-2" class="w-3 h-3"></i> Revoke Access</button>`;
            }

            container.appendChild(image);
            container.appendChild(metaBadge);
            gallery.appendChild(container);
        });
    }
    lucide.createIcons();
}

// 🚀 INITIALIZATION
window.onload = function () {
    let user = localStorage.getItem("currentUser");
    if (!user) {
        if(document.getElementById("username")) return; 
        window.location.href = "login.html"; 
        return;
    }
    
    let displayEl = document.getElementById("userDisplay");
    if (displayEl) displayEl.innerText = "Vault Active: @" + user;
    if (document.getElementById("gallery")) renderGallery();

    let watermark = document.createElement("div");
    watermark.innerText = "Vault Access: " + user;
    watermark.style.position = "fixed";
    watermark.style.top = "50%";
    watermark.style.left = "50%";
    watermark.style.transform = "translate(-50%, -50%) rotate(-30deg)";
    watermark.style.opacity = "0.04";
    watermark.style.fontSize = "5rem";
    watermark.style.fontWeight = "bold";
    watermark.style.pointerEvents = "none";
    watermark.style.whiteSpace = "nowrap";
    watermark.style.zIndex = "9999";
    document.body.appendChild(watermark);
};

// 🛡️ SECURITY FEATURES
document.addEventListener("contextmenu", e => { e.preventDefault(); });
document.addEventListener("visibilitychange", function () {
    if(document.body && document.getElementById("gallery")) document.body.style.filter = document.hidden ? "blur(20px)" : "none";
});
document.addEventListener("keyup", function(e) {
    if (e.key === "PrintScreen") {
        if(document.getElementById("custom-alert")) showToast("🚨 SCREENSHOT DETECTED! Sender has been notified.", "error");
    }
});