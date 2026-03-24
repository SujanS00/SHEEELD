// metadata.js

let currentFile = null;

// Function to reset the UI for a new scan
function resetScanner() {
    currentFile = null;
    document.getElementById('imageInput').value = ""; // Clear file input
    document.getElementById('imagePreview').classList.add('hidden'); // Hide image
    document.getElementById('metaResult').innerHTML = ""; // Clear results
    document.getElementById('scrubBtn').classList.add('hidden'); // Hide scrub button
}

// Make resetScanner accessible globally so inline HTML onclick can call it
window.resetScanner = resetScanner;

document.getElementById('imageInput').addEventListener('change', function(e) {
    currentFile = e.target.files[0];
    if (!currentFile) return;

    // Show Image Preview
    const preview = document.getElementById('imagePreview');
    preview.src = URL.createObjectURL(currentFile);
    preview.classList.remove('hidden');

    const resultDiv = document.getElementById('metaResult');
    const scrubBtn = document.getElementById('scrubBtn');
    
    // Loading State
    resultDiv.innerHTML = `
        <div class="text-center text-blue-400 animate-pulse font-bold flex items-center justify-center gap-2">
            <i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Scanning for hidden EXIF metadata...
        </div>`;
    lucide.createIcons();
    scrubBtn.classList.add('hidden');

    // Run EXIF Scan
    EXIF.getData(currentFile, function() {
        let make = EXIF.getTag(this, "Make");
        let model = EXIF.getTag(this, "Model");
        let dateTime = EXIF.getTag(this, "DateTime");
        let lat = EXIF.getTag(this, "GPSLatitude");
        let lon = EXIF.getTag(this, "GPSLongitude");

        if (make || dateTime || lat) {
            // Found Metadata - Show Red Alert
            let html = `
                <div class="p-5 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <h3 class="text-red-400 font-bold text-lg mb-3 flex items-center gap-2">
                        ⚠️ Hidden Data Exposed!
                    </h3>
                    <ul class="space-y-2 text-sm text-slate-300">
            `;
            
            if (make && model) html += `<li><strong class="text-slate-400 w-24 inline-block">Camera:</strong> ${make} ${model}</li>`;
            if (dateTime) html += `<li><strong class="text-slate-400 w-24 inline-block">Date Taken:</strong> ${dateTime}</li>`;
            
            if (lat && lon) {
                html += `<li class="text-red-300 pt-2"><strong class="text-red-400">📍 GPS Coordinates Found:</strong> Yes (Exact location embedded)</li>`;
            } else {
                html += `<li><strong class="text-slate-400 w-24 inline-block">📍 GPS:</strong> Not embedded in this photo.</li>`;
            }
            
            html += `
                    </ul>
                    <div class="mt-4 p-3 bg-red-900/40 rounded-lg border border-red-500/20 text-xs text-red-200">
                        <strong>Threat:</strong> If you post this online, malicious actors can download it and extract your precise location or routine timing.
                    </div>
                    
                    <button onclick="resetScanner()" class="mt-4 w-full text-slate-400 hover:text-white text-sm font-semibold border border-white/10 hover:bg-white/5 py-2 rounded-lg transition">
                        <i data-lucide="refresh-cw" class="w-4 h-4 inline pb-0.5 mr-1"></i> Scan Another Image
                    </button>
                </div>
            `;
            
            resultDiv.innerHTML = html;
            scrubBtn.classList.remove('hidden'); // Reveal Scrub button
            
        } else {
            // No Metadata - Show Green Alert
            resultDiv.innerHTML = `
                <div class="p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-center">
                    <h3 class="text-green-400 font-bold flex items-center justify-center gap-2">
                        ✅ Clean! No sensitive metadata found.
                    </h3>
                    <p class="text-xs text-slate-400 mt-1 mb-4">This image is already safe to share on social media.</p>
                    
                    <button onclick="resetScanner()" class="w-full text-slate-400 hover:text-white text-sm font-semibold border border-white/10 hover:bg-white/5 py-2 rounded-lg transition">
                        <i data-lucide="refresh-cw" class="w-4 h-4 inline pb-0.5 mr-1"></i> Scan Another Image
                    </button>
                </div>
            `;
        }
        lucide.createIcons();
    });
});

// Scrub Button Logic
document.getElementById('scrubBtn').addEventListener('click', function() {
    if (!currentFile) return;

    const resultDiv = document.getElementById('metaResult');
    const scrubBtn = document.getElementById('scrubBtn');
    
    // UI: Show loading state
    resultDiv.innerHTML = `
        <div class="text-center text-blue-400 animate-pulse font-bold flex items-center justify-center gap-2">
            <i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i> Scrubbing EXIF data...
        </div>`;
    lucide.createIcons();
    scrubBtn.classList.add('hidden');

    // Logic: Draw image to canvas to strip EXIF data
    let reader = new FileReader();
    reader.onload = function(event) {
        let img = new Image();
        img.onload = function() {
            let canvas = document.createElement("canvas");
            let ctx = canvas.getContext("2d");

            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            let cleanDataUrl = canvas.toDataURL("image/jpeg", 0.9);

            // Trigger download
            let downloadLink = document.createElement("a");
            downloadLink.href = cleanDataUrl;
            downloadLink.download = "sheshield_safe_image.jpg";
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);

            // UI: Show success message with Reset button
            setTimeout(() => {
                resultDiv.innerHTML = `
                    <div class="p-5 bg-green-500/10 border border-green-500/30 rounded-xl text-center">
                        <h3 class="text-green-400 font-bold text-lg mb-2 flex items-center justify-center gap-2">
                            🛡️ Data Successfully Scrubbed!
                        </h3>
                        <p class="text-sm text-slate-300">All Camera, Date, and GPS tracking data has been permanently deleted.</p>
                        <p class="text-[11px] text-green-300 mt-3 mb-4 font-semibold uppercase tracking-wider">
                            <i data-lucide="download-cloud" class="w-3 h-3 inline pb-0.5"></i> Safe image downloaded to your device!
                        </p>

                        <button onclick="resetScanner()" class="w-full text-slate-400 hover:text-white text-sm font-semibold border border-white/10 hover:bg-white/5 py-2 rounded-lg transition">
                            <i data-lucide="refresh-cw" class="w-4 h-4 inline pb-0.5 mr-1"></i> Scan Another Image
                        </button>
                    </div>
                `;
                lucide.createIcons();
            }, 1000);
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(currentFile);
});