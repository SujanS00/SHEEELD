// social.js
import { sujanPosts, saiPosts, sanjanaPosts } from "./data.js";

// 1. Determine who is logged in
let currentUser = localStorage.getItem("currentUser");

// If nobody is logged in, default to Sujan for testing
if (!currentUser) {
    currentUser = "sujan";
    localStorage.setItem("currentUser", "sujan");
}

// 2. Select the correct database array based on the user
let initialData = [];
if (currentUser === "sujan") initialData = sujanPosts;
else if (currentUser === "sai") initialData = saiPosts;
else if (currentUser === "sanjana") initialData = sanjanaPosts;

// 3. Load posts from LocalStorage OR use the initial data
let posts = JSON.parse(localStorage.getItem(`shesocial_posts_${currentUser}`)) || initialData;

// Wait for DOM to load
document.addEventListener("DOMContentLoaded", () => {
    
    // Update the Navbar to show who is logged in
    const navHeader = document.querySelector("h1");
    if(navHeader) navHeader.innerHTML = `SheSocial <span class="text-[10px] text-pink-500 uppercase tracking-widest block font-medium">@${currentUser}</span>`;

    const feed = document.getElementById("feed");
    const modalOverlay = document.getElementById("modal-overlay");
    const openModalBtn = document.getElementById("open-modal");
    const closeModalBtn = document.getElementById("close-modal");
    const postForm = document.getElementById("post-form");

    // Render Posts
    function renderPosts() {
        feed.innerHTML = "";
        
        // Reverse so newest is on top
        posts.slice().reverse().forEach((post, index) => {
            const postHTML = `
                <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm mb-6">
                    <!-- User Info -->
                    <div class="p-4 flex items-center gap-3">
                        <img src="${post.profile}" class="w-10 h-10 rounded-full object-cover">
                        <div>
                            <p class="font-bold text-sm">@${post.user.toLowerCase()}</p>
                            ${post.location ? `<p class="text-xs text-blue-500 flex items-center gap-1"><i data-lucide="map-pin" class="w-3 h-3"></i> ${post.location}</p>` : ''}
                        </div>
                        <p class="text-xs text-slate-400 ml-auto">${post.date}</p>
                    </div>
                    
                    <!-- Image -->
                    <div class="relative bg-slate-100 aspect-square flex items-center justify-center overflow-hidden">
                        <img src="${post.image}" class="w-full h-full object-cover">
                    </div>
                    
                    <!-- Actions -->
                    <div class="p-4">
                        <div class="flex gap-4 mb-3">
                            <i data-lucide="heart" class="w-6 h-6 text-slate-700 cursor-pointer hover:text-pink-500 transition"></i>
                            <i data-lucide="message-circle" class="w-6 h-6 text-slate-700 cursor-pointer"></i>
                            <i data-lucide="send" class="w-6 h-6 text-slate-700 cursor-pointer"></i>
                        </div>
                        <p class="font-bold text-sm mb-1">${post.likes} likes</p>
                        <p class="text-sm"><span class="font-bold">@${post.user.toLowerCase()}</span> ${post.caption}</p>
                    </div>
                </div>
            `;
            feed.insertAdjacentHTML('beforeend', postHTML);
        });
        lucide.createIcons();
    }

    // Initial render
    renderPosts();

    // Modal Logic
    if(openModalBtn) openModalBtn.onclick = () => modalOverlay.classList.remove("hidden");
    if(closeModalBtn) closeModalBtn.onclick = () => modalOverlay.classList.add("hidden");

    // Handle New Post Creation
    if(postForm) {
        postForm.onsubmit = (e) => {
            e.preventDefault();
            
            const imgUrl = document.getElementById("img-input").value;
            const caption = document.getElementById("caption-input").value;
            
            // Basic location extractor (Looks for 📍 in caption)
            let loc = "";
            if(caption.includes("📍")) {
                loc = caption.split("📍")[1].trim();
            }

            // Create new post object for current user
            const newPost = {
                user: currentUser.charAt(0).toUpperCase() + currentUser.slice(1),
                profile: `https://i.pravatar.cc/150?u=${currentUser}`,
                image: imgUrl,
                caption: caption,
                location: loc,
                time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
                date: new Date().toISOString().split('T')[0],
                likes: 0
            };

            // Save and render
            posts.push(newPost);
            localStorage.setItem(`shesocial_posts_${currentUser}`, JSON.stringify(posts));
            
            // Clear form and close modal
            postForm.reset();
            modalOverlay.classList.add("hidden");
            renderPosts();
        };
    }
});