import { sujanPosts, saiPosts, sanjanaPosts } from "./data.js";

// 1. Check who is logged in
let currentUser = localStorage.getItem("currentUser");

// If nobody is logged in, default to Sujan for testing
if (!currentUser) {
    currentUser = "sujan";
    localStorage.setItem("currentUser", "sujan");
}

// 2. Select the correct initial data
let initialPosts = [];
if (currentUser === "sujan") initialPosts = sujanPosts;
else if (currentUser === "sai") initialPosts = saiPosts;
else if (currentUser === "sanjana") initialPosts = sanjanaPosts;

// 3. Get that specific user's posts from LocalStorage (or fallback to initial)
const posts = JSON.parse(localStorage.getItem(`shesocial_posts_${currentUser}`)) || initialPosts;

// Dynamically update the Target User text in the Dashboard Header
const targetUserElem = document.getElementById('target-user-name');
if(targetUserElem) {
    targetUserElem.innerHTML = `${currentUser.charAt(0).toUpperCase() + currentUser.slice(1)} <span class="text-xs text-slate-500 font-normal ml-2">(${posts.length} Posts Analyzed)</span>`;
}

// ---------------------------------------------
// ANALYSIS LOGIC
// ---------------------------------------------
const phoneRegex = /\b\d{10}\b/;
const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/;

let doxxCount = 0;
let locationMentions = {};
let logsHTML = "";
let aiRecsHTML = "";

// --- EVIDENCE ARRAYS FOR MODALS ---
let doxxEvidence = [];
let locationEvidence = [];

// Analyze Posts
posts.forEach(post => {
    const text = post.caption.toLowerCase();

    // -- A. Check Doxxing --
    if (phoneRegex.test(text)) {
        doxxCount++;
        const phoneMatch = text.match(phoneRegex)[0];
        doxxEvidence.push({ date: post.date, type: "Phone Number", data: phoneMatch, caption: post.caption });
        logsHTML += createLogRow(post.date, 'Doxxing (Phone)', 'Caption', 'Unresolved', 'text-red-400');
        aiRecsHTML += createAiRec('🚨 Immediate Action Required', `Phone number exposed on ${post.date}. High risk of unwanted contact.`, 'text-pink-300');
    }
    
    if (emailRegex.test(text)) {
        doxxCount++;
        const emailMatch = text.match(emailRegex)[0];
        doxxEvidence.push({ date: post.date, type: "Email Address", data: emailMatch, caption: post.caption });
        logsHTML += createLogRow(post.date, 'Doxxing (Email)', 'Caption', 'Unresolved', 'text-red-400');
        aiRecsHTML += createAiRec('🚨 Immediate Action Required', `Email exposed on ${post.date}. Delete to prevent spam/phishing.`, 'text-pink-300');
    }

    // -- B. Check Geostalking / Footprints --
    if (post.location && post.location.trim() !== "" && post.location !== "Unknown Location") {
        if (!locationMentions[post.location]) locationMentions[post.location] = 0;
        locationMentions[post.location]++;
        locationEvidence.push({ date: post.date, time: post.time, loc: post.location, caption: post.caption });
    }
});

// Calculate most visited location for routines
let topLocation = "";
let maxVisits = 0;
let uniqueLocationsCount = Object.keys(locationMentions).length;

for (const [loc, count] of Object.entries(locationMentions)) {
    if (count > maxVisits) {
        maxVisits = count;
        topLocation = loc;
    }
}

// Generate Logs and Recs based on Location Data
if (maxVisits > 1) {
    logsHTML += createLogRow('Ongoing', 'Predictive Routine', topLocation, 'Monitored', 'text-purple-400');
    aiRecsHTML += createAiRec('🕒 Delay Postings', `You frequently tag "${topLocation}". Your schedule is highly predictable. Post photos 2 hours after leaving the location.`, 'text-purple-300');
}

// Broad Location Sharing Warning
if (uniqueLocationsCount >= 3) {
    logsHTML += createLogRow('Cumulative', 'Excessive Geo-Tagging', `${uniqueLocationsCount} distinct places`, 'High Risk', 'text-blue-400');
    aiRecsHTML += createAiRec('📍 Geo-Tagging Vulnerability', `You have publicly broadcasted ${uniqueLocationsCount} different locations. Stalkers can map your entire city radius. Stop using live check-ins.`, 'text-blue-300');
}

// 4. Update the Dashboard DOM
document.getElementById('dash-doxx-count').innerText = doxxCount < 10 ? `0${doxxCount}` : doxxCount;

// Real Exposure Score Logic for the Radar Chart
let locScore = (locationEvidence.length * 8) + (doxxCount * 20);
if (locScore > 100) locScore = 100;

// Inject Unique Footprints count into the DOM
document.getElementById('dash-loc-score').innerText = uniqueLocationsCount < 10 ? `0${uniqueLocationsCount}` : uniqueLocationsCount;

document.getElementById('dash-routine-desc').innerText = `Frequent visits: ${topLocation || 'None'}`;
document.getElementById('logs-table').innerHTML = logsHTML || `<tr><td colspan="4" class="p-4 text-center text-slate-500">No active threats detected.</td></tr>`;
document.getElementById('ai-recs').innerHTML = aiRecsHTML || '<div class="p-4 bg-white/5 rounded-2xl border border-green-500/30"><p class="text-sm font-bold text-green-400">✅ Profile looks secure!</p></div>';

// --- Helper Functions ---
function createLogRow(date, type, loc, status, colorClass) {
    return `<tr>
        <td class="p-4 font-medium">${date}</td>
        <td class="p-4 ${colorClass} font-bold">${type}</td>
        <td class="p-4 text-slate-400">${loc}</td>
        <td class="p-4"><span class="px-2 py-1 bg-white/10 text-slate-300 rounded-lg text-xs">${status}</span></td>
    </tr>`;
}

function createAiRec(title, desc, colorClass) {
    return `<div class="p-4 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition">
        <p class="text-sm font-bold ${colorClass}">${title}</p>
        <p class="text-xs text-slate-300 mt-1">${desc}</p>
    </div>`;
}

// --- DYNAMIC RADAR CHART LOGIC ---
const ctx = document.getElementById('patternChart').getContext('2d');
const doxxThreat = Math.min(100, doxxCount * 33); 
const locationThreat = Math.min(100, locationEvidence.length * 15); 
const routineThreat = Math.min(100, maxVisits * 25); 
const oversharingThreat = Math.min(100, posts.length * 5); 
const metadataThreat = locationEvidence.length > 0 ? 50 : 10; 

new Chart(ctx, {
    type: 'radar',
    data: {
        labels: ['Doxxing Risk', 'Location Tracking', 'Routine Predictability', 'Oversharing', 'Metadata Leaks'],
        datasets: [{
            label: 'AI Threat Profile',
            data: [doxxThreat, locationThreat, routineThreat, oversharingThreat, metadataThreat], 
            backgroundColor: 'rgba(236, 72, 153, 0.2)', 
            borderColor: '#ec4899', 
            pointBackgroundColor: '#3b82f6', 
            pointBorderColor: '#fff',
            pointHoverBackgroundColor: '#fff',
            pointHoverBorderColor: '#ec4899'
        }]
    },
    options: {
        responsive: true,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: function(context) { return ` Threat Level: ${context.raw}%`; } } } },
        scales: {
            r: { 
                angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                pointLabels: { color: '#94a3b8', font: { size: 11, family: 'Plus Jakarta Sans' } },
                ticks: { display: false, min: 0, max: 100, stepSize: 20 }
            }
        }
    }
});

// --- MODAL INTERACTION LOGIC (WITH EVIDENCE) ---
const modal = document.getElementById('detail-modal');
const modalTitle = document.getElementById('modal-title');
const modalContent = document.getElementById('modal-content');
const closeModal = document.getElementById('close-modal');

closeModal.onclick = () => modal.classList.add('hidden');

document.getElementById('card-doxxing').onclick = () => {
    modalTitle.innerHTML = `<i data-lucide="alert-triangle" class="w-5 h-5 text-red-400"></i> Doxxing Evidence Log`;
    if (doxxEvidence.length === 0) {
        modalContent.innerHTML = `<p class="text-green-400">✅ No PII detected.</p>`;
    } else {
        let evidenceList = doxxEvidence.map(ev => `
            <div class="p-3 bg-red-500/10 border border-red-500/30 rounded-lg mb-2">
                <p class="text-xs text-slate-400 mb-1">Posted on: ${ev.date}</p>
                <p class="text-sm"><strong>Type:</strong> <span class="text-red-300">${ev.type}</span></p>
                <p class="text-sm"><strong>Data Found:</strong> <span class="text-white">${ev.data}</span></p>
                <p class="text-xs italic text-slate-500 mt-1">Caption: "${ev.caption}"</p>
            </div>
        `).join('');
        modalContent.innerHTML = `<p class="text-red-400 font-bold text-lg mb-4">⚠️ ${doxxCount} Critical Exposures</p><div class="max-h-60 overflow-y-auto pr-2 custom-scrollbar">${evidenceList}</div>`;
    }
    lucide.createIcons();
    modal.classList.remove('hidden');
};

document.getElementById('card-location').onclick = () => {
    modalTitle.innerHTML = `<i data-lucide="map" class="w-5 h-5 text-blue-400"></i> Digital Footprint Map`;
    if (uniqueLocationsCount === 0) {
         modalContent.innerHTML = `<p class="text-green-400">✅ No location footprints found.</p>`;
    } else {
        let uniqueLocsArray = Object.keys(locationMentions);
        let evidenceList = uniqueLocsArray.map(loc => `
            <div class="flex items-center gap-3 p-3 border-b border-white/5 bg-white/5 rounded-lg mb-2">
                <i data-lucide="map-pin" class="w-4 h-4 text-blue-400"></i>
                <span class="text-sm font-bold text-slate-200">${loc}</span>
                <span class="text-[10px] text-slate-500 ml-auto uppercase bg-blue-900/30 px-2 py-1 rounded">Tagged ${locationMentions[loc]} times</span>
            </div>
        `).join('');

        modalContent.innerHTML = `
            <p class="text-blue-400 font-bold text-lg mb-2">🎯 ${uniqueLocationsCount} Known Waypoints</p>
            <p class="text-sm text-slate-300 mb-4">By aggregating your distinct geo-tags, an attacker can draw a bounding box around your city movements. The more footprints you leave, the tighter the radius becomes.</p>
            <div class="max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                ${evidenceList}
            </div>
            <div class="mt-4 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg text-sm text-blue-200">
                <strong>Actionable Advice:</strong> Stop using live check-ins. If you must post a location, use a broad city tag (e.g., "Chennai") instead of a specific street or building.
            </div>`;
    }
    lucide.createIcons();
    modal.classList.remove('hidden');
};

document.getElementById('card-routine').onclick = () => {
    modalTitle.innerHTML = `<i data-lucide="brain-circuit" class="w-5 h-5 text-purple-400"></i> Pattern & Routine Evidence`;
    if (maxVisits < 2) {
         modalContent.innerHTML = `<p class="text-green-400">✅ No predictable patterns detected yet.</p>`;
    } else {
        let routinePosts = locationEvidence.filter(ev => ev.loc === topLocation);
        let evidenceList = routinePosts.map(ev => `
            <div class="flex gap-4 p-2 text-sm border-l-2 border-purple-500/50 mb-2 bg-purple-500/5">
                <span class="text-purple-300 w-24">${ev.date}</span>
                <span class="text-slate-300 w-12">${ev.time}</span>
                <span class="text-slate-400 italic">"${ev.caption}"</span>
            </div>
        `).join('');
        modalContent.innerHTML = `<p class="text-purple-400 font-bold text-lg mb-2">🔄 Routine Detected: ${topLocation}</p><p class="text-xs text-slate-400 mb-4">The system detected a routine. You posted at this exact location ${maxVisits} times. Below is the stalker's timeline:</p><div class="max-h-60 overflow-y-auto pr-2">${evidenceList}</div>`;
    }
    lucide.createIcons();
    modal.classList.remove('hidden');
};