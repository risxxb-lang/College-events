/* ==========================================================================
   SFS EVENTS - Complete Master Application Logic
   ========================================================================== */

const CATEGORY_IMAGES = {
    "Technical": "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80",
    "Cultural": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80",
    "Coding": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80",
    "Workshop": "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80",
    "Management": "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80",
    "Creative": "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=600&q=80",
    "Default": "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=600&q=80"
};

const CATEGORY_TRACKS = {
    "Cultural": ["Oxford Style Debate", "Extempore & Impromptu", "Group Discussion", "Turncoat Debate", "Solo Performance", "Group Act"],
    "Technical": ["Paper Presentation", "Hardware Exhibition", "AI / ML Challenge", "Tech Quiz"],
    "Coding": ["24-Hour Software Hackathon", "Algorithmic Competitive Coding", "Web Development Challenge", "Bug Hunting & Debugging"],
    "Workshop": ["Hands-on Lab Session", "Masterclass & Keynote", "Interactive Q&A Session"],
    "Management": ["Shark Tank B-Plan Pitch", "Best Manager Challenge", "Case Study Competition", "Ad-Mad Show"],
    "Creative": ["Digital Art & Design", "Mobile / DSLR Photography", "UI/UX Designathon", "Poster Making"]
};

const INITIAL_EVENTS = [
    {
        id: "EVT-101",
        title: "National Tech Symposium 2026",
        category: "Technical",
        isMandatory: true,
        date: "2026-08-12",
        time: "10:00 AM",
        venue: "Main Auditorium",
        description: "Join leading tech experts, competitive live coding challenges, and keynotes on AI.",
        image: CATEGORY_IMAGES["Technical"],
        subActivities: CATEGORY_TRACKS["Technical"]
    },
    {
        id: "EVT-102",
        title: "RoboWars & Line Follower Challenge",
        category: "Technical",
        isMandatory: true,
        date: "2026-08-15",
        time: "11:00 AM",
        venue: "Indoor Sports Complex",
        description: "Design custom combat bots or autonomous line-following robots to compete in the arena.",
        image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=80",
        subActivities: ["Robo Combat", "Line Follower Bot", "Autonomous Maze Solver"]
    },
    {
        id: "EVT-103",
        title: "Inter-College Hackathon 2026",
        category: "Coding",
        isMandatory: true,
        date: "2026-09-18",
        time: "09:30 AM",
        venue: "IT Lab 3 & 4",
        description: "24-hour hackathon solving real-world challenges with web, app, and AI solutions.",
        image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&auto=format&fit=crop&q=80",
        subActivities: CATEGORY_TRACKS["Coding"]
    },
    {
        id: "EVT-201",
        title: "Annual Cultural Fest: SFS Beats",
        category: "Cultural",
        isMandatory: true,
        date: "2026-08-25",
        time: "04:00 PM",
        venue: "Open Air Theatre",
        description: "Experience music, dance, theatrical performances, and talent showcases across genres.",
        image: CATEGORY_IMAGES["Cultural"],
        subActivities: ["Battle of the Bands", "Solo Dance Fusion", "Group Dance", "Solo Singing", "Skit / Drama"]
    },
    {
        id: "EVT-202",
        title: "Debate & Public Speaking Championship",
        category: "Cultural",
        isMandatory: true,
        date: "2026-08-28",
        time: "10:30 AM",
        venue: "Seminar Hall 3",
        description: "Pinch your argument, articulate perspectives, and participate in lively structured debates.",
        image: CATEGORY_IMAGES["Cultural"],
        subActivities: CATEGORY_TRACKS["Cultural"]
    },
    {
        id: "EVT-301",
        title: "AI & Machine Learning Workshop",
        category: "Workshop",
        isMandatory: true,
        date: "2026-09-05",
        time: "11:00 AM",
        venue: "Seminar Hall B",
        description: "Hands-on session building machine learning models using Python and TensorFlow.",
        image: CATEGORY_IMAGES["Workshop"],
        subActivities: ["TensorFlow Track", "NLP Track", "Computer Vision Track"]
    },
    {
        id: "EVT-302",
        title: "Cyber Security & CTF Hunt",
        category: "Workshop",
        isMandatory: true,
        date: "2026-09-10",
        time: "10:00 AM",
        venue: "Computer Lab 5",
        description: "Capture The Flag competition testing network defense, cryptography, and ethical hacking.",
        image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80",
        subActivities: ["Ethical Hacking CTF", "Network Defense", "Cryptography Challenge"]
    },
    {
        id: "EVT-401",
        title: "Shark Tank SFS: Entrepreneurship Pitch",
        category: "Management",
        isMandatory: true,
        date: "2026-09-22",
        time: "10:30 AM",
        venue: "Seminar Hall A",
        description: "Pitch startup ideas to alumni investors and faculty judges for funding and mentorship.",
        image: CATEGORY_IMAGES["Management"],
        subActivities: CATEGORY_TRACKS["Management"]
    },
    {
        id: "EVT-402",
        title: "Photography & Digital Art Exhibition",
        category: "Creative",
        isMandatory: true,
        date: "2026-09-28",
        time: "11:00 AM",
        venue: "Art Gallery - Block 2",
        description: "Displaying student photography, UI/UX designs, and digital graphics with live voting.",
        image: CATEGORY_IMAGES["Creative"],
        subActivities: CATEGORY_TRACKS["Creative"]
    }
];

let activeCategory = "All";

document.addEventListener("DOMContentLoaded", () => {
    if (!localStorage.getItem("sfs_events")) {
        localStorage.setItem("sfs_events", JSON.stringify(INITIAL_EVENTS));
    }

    setupUserSessionDisplay();
    renderEvents();

    // Safely bind export button listener on page load
    const exportButton = document.getElementById("exportBtn");
    if (exportButton) {
        exportButton.addEventListener("click", exportRegistrationsCSV);
    }
});

function getEvents() {
    return JSON.parse(localStorage.getItem("sfs_events") || "[]");
}

function getRegistrations() {
    return JSON.parse(localStorage.getItem("sfs_registrations") || "[]");
}

function createEvent(eventData) {
    let events = getEvents();
    const categoryKey = eventData.category || "Default";
    const fallbackImage = CATEGORY_IMAGES[categoryKey] || CATEGORY_IMAGES["Default"];
    const imageUrl = (eventData.image && eventData.image.trim() !== "") ? eventData.image : fallbackImage;

    let tracks = eventData.subActivities;
    if (!tracks || !Array.isArray(tracks) || tracks.length === 0) {
        tracks = CATEGORY_TRACKS[categoryKey] || ["General Participation", "Individual Track"];
    }

    const newEvent = {
        id: "EVT-" + Math.floor(100 + Math.random() * 900),
        title: eventData.title || "Untitled Event",
        category: eventData.category || "Cultural",
        description: eventData.description || "Participate in this event to earn mandatory internal assessment credits.",
        date: eventData.date || "2026-08-30",
        time: eventData.time || "10:00 AM",
        venue: eventData.venue || "Campus Auditorium",
        image: imageUrl,
        subActivities: tracks,
        isMandatory: eventData.isMandatory !== undefined ? eventData.isMandatory : true
    };

    events.unshift(newEvent);
    localStorage.setItem("sfs_events", JSON.stringify(events));
    return newEvent;
}

function renderEvents(filterText = "") {
    const grid = document.getElementById("eventsGrid");
    if (!grid) return;

    const events = getEvents();
    const regs = getRegistrations();
    const sessionRaw = localStorage.getItem("sfs_session");
    const currentRoll = sessionRaw ? JSON.parse(sessionRaw).user.rollNo.toLowerCase() : "";

    const filtered = events.filter(evt => {
        const matchesCategory = (activeCategory === "All" || evt.category.toLowerCase() === activeCategory.toLowerCase());
        const matchesSearch = evt.title.toLowerCase().includes(filterText.toLowerCase()) || 
                              evt.venue.toLowerCase().includes(filterText.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    grid.innerHTML = "";

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 4rem 1rem; background: white; border-radius: 12px; border: 1px dashed #cbd5e1;">
                <i class="fa-solid fa-calendar-xmark" style="font-size: 2.5rem; color: #cbd5e1; margin-bottom: 0.75rem;"></i>
                <h3 style="color: #475569;">No events found</h3>
            </div>
        `;
        return;
    }

    filtered.forEach(evt => {
        const isRegistered = regs.some(r => r.eventId === evt.id && r.rollNo.toLowerCase() === currentRoll);
        
        const imageSrc = (evt.image && evt.image.trim() !== "" && !evt.image.includes("undefined")) 
            ? evt.image 
            : (CATEGORY_IMAGES[evt.category] || CATEGORY_IMAGES["Default"]);

        const descriptionText = (evt.description && evt.description !== "undefined") 
            ? evt.description 
            : "Participate in this event to showcase your skills and receive 10 internal marks.";

        const card = document.createElement("div");
        card.className = "event-card";
        card.style = "background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 1px solid #e2e8f0; display: flex; flex-direction: column;";

        card.innerHTML = `
            <div style="position: relative; height: 180px; width: 100%; overflow: hidden; background: #e2e8f0;">
                <img src="${imageSrc}" alt="${evt.title}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.onerror=null; this.src='${CATEGORY_IMAGES["Default"]}';">
                <span style="position: absolute; top: 12px; left: 12px; background: rgba(15, 23, 42, 0.75); color: white; padding: 4px 10px; border-radius: 12px; font-weight: 700; font-size: 0.75rem; backdrop-filter: blur(4px);">
                    ${evt.category}
                </span>
                <span style="position: absolute; top: 12px; right: 12px; background: #dc2626; color: white; padding: 4px 10px; border-radius: 12px; font-weight: 800; font-size: 0.7rem; letter-spacing: 0.5px;">MANDATORY</span>
            </div>

            <div style="padding: 1.25rem; flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                    <h3 style="font-size: 1.2rem; font-weight: 800; color: #0f172a; margin-bottom: 0.35rem;">${evt.title}</h3>
                    <p style="font-size: 0.85rem; color: #64748b; margin-bottom: 1rem; line-height: 1.4;">${descriptionText}</p>

                    <div style="background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; padding: 0.6rem 0.75rem; border-radius: 10px; font-size: 0.78rem; font-weight: 700; margin-bottom: 1rem; display: flex; align-items: center; gap: 8px;">
                        <i class="fa-solid fa-award" style="color: #dc2626; font-size: 1rem;"></i>
                        <span><strong>10 MARKS MANDATORY:</strong> Academic & Internal Assessment</span>
                    </div>

                    <div style="font-size: 0.8rem; color: #475569; display: flex; flex-direction: column; gap: 6px;">
                        <div><i class="fa-regular fa-calendar" style="color: #4f46e5; width: 18px;"></i> ${evt.date}</div>
                        <div><i class="fa-regular fa-clock" style="color: #4f46e5; width: 18px;"></i> ${evt.time}</div>
                        <div><i class="fa-solid fa-location-dot" style="color: #4f46e5; width: 18px;"></i> ${evt.venue}</div>
                    </div>
                </div>

                <div style="margin-top: 1.25rem;">
                    ${isRegistered 
                        ? `<button class="btn-action btn-registered" style="width: 100%; padding: 0.75rem; border-radius: 10px; background: #10b981; color: white; border: none; font-weight: 700; cursor: default;"><i class="fa-solid fa-circle-check"></i> Registered</button>`
                        : `<button onclick="openExploreModal('${evt.id}')" class="btn-action btn-primary" style="width: 100%; padding: 0.75rem; border-radius: 10px; font-weight: 700; background: #4f46e5; color: white; border: none; cursor: pointer;"><i class="fa-solid fa-paper-plane"></i> Explore & Register</button>`
                    }
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function filterCategory(cat, btn) {
    activeCategory = cat;
    document.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    renderEvents(document.getElementById("searchInput") ? document.getElementById("searchInput").value : "");
}

function handleSearch() {
    renderEvents(document.getElementById("searchInput").value);
}

function openExploreModal(eventId) {
    const sessionRaw = localStorage.getItem("sfs_session");
    if (!sessionRaw) {
        window.location.href = "login.html";
        return;
    }

    const events = getEvents();
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    document.getElementById("modalEventId").value = event.id;
    document.getElementById("modalEventTitle").innerText = event.title;
    document.getElementById("modalEventCategory").innerText = event.category + " Event";

    const subSelect = document.getElementById("subActivitySelect");
    subSelect.innerHTML = "";

    const availableTracks = (event.subActivities && event.subActivities.length > 0)
        ? event.subActivities
        : (CATEGORY_TRACKS[event.category] || ["General Participation", "Individual Track"]);

    availableTracks.forEach(trackName => {
        const opt = document.createElement("option");
        opt.value = trackName;
        opt.innerText = trackName;
        subSelect.appendChild(opt);
    });

    const session = JSON.parse(sessionRaw);
    if (session.user) {
        document.getElementById("studentFullName").value = session.user.name || "";
        document.getElementById("sfsAppNumber").value = session.user.rollNo || "";
    }

    document.getElementById("exploreModal").style.display = "flex";
}

function closeExploreModal() {
    document.getElementById("exploreModal").style.display = "none";
}

function submitModalRegistration(e) {
    e.preventDefault();

    const eventId = document.getElementById("modalEventId").value;
    const selectedSubActivity = document.getElementById("subActivitySelect").value;
    const fullName = document.getElementById("studentFullName").value.trim();
    const appNumber = document.getElementById("sfsAppNumber").value.trim();

    const events = getEvents();
    const event = events.find(evt => evt.id === eventId);
    if (!event) return;

    const regs = getRegistrations();

    const existing = regs.find(r => r.eventId === eventId && r.rollNo.toLowerCase() === appNumber.toLowerCase());
    if (existing) {
        showToast("Already registered! Loading your pass...");
        closeExploreModal();
        if (typeof showTicketPass === "function") showTicketPass(existing.registrationId);
        return;
    }

    const regId = "REG-" + Math.floor(100000 + Math.random() * 900000);

    const newRegistration = {
        registrationId: regId,
        eventId: event.id,
        eventTitle: event.title,
        subActivity: selectedSubActivity,
        studentName: fullName,
        rollNo: appNumber,
        date: event.date,
        time: event.time,
        venue: event.venue
    };

    regs.push(newRegistration);
    localStorage.setItem("sfs_registrations", JSON.stringify(regs));

    localStorage.setItem("sfs_session", JSON.stringify({
        role: "STUDENT",
        user: { name: fullName, rollNo: appNumber }
    }));

    closeExploreModal();
    setupUserSessionDisplay();
    renderEvents();

    showToast(`Registered for ${event.title}!`);

    if (typeof showTicketPass === "function") {
        showTicketPass(regId);
    }
}

function setupUserSessionDisplay() {
    const userContainer = document.getElementById("navUserDisplay");
    if (!userContainer) return;

    const sessionRaw = localStorage.getItem("sfs_session");
    if (sessionRaw) {
        const session = JSON.parse(sessionRaw);
        const isFaculty = session.role === "FACULTY";

        userContainer.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 0.4rem; font-weight: 700; font-size: 0.85rem; background: ${isFaculty ? '#fef3c7' : '#e0e7ff'}; color: ${isFaculty ? '#b45309' : '#4f46e5'}; padding: 0.4rem 0.85rem; border-radius: 20px;">
                    <i class="fa-solid ${isFaculty ? 'fa-user-shield' : 'fa-circle-user'}"></i> 
                    <span>${session.user.name} (${session.user.rollNo})</span>
                </div>

                ${!isFaculty ? `
                <button onclick="openMyRegistrationsModal()" style="background: #4f46e5; color: white; border: none; padding: 0.45rem 0.85rem; border-radius: 8px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 0.35rem;">
                    <i class="fa-solid fa-ticket"></i> My Passes
                </button>` : ''}
                
                <a href="#" onclick="navigateToFacultyPortal(event)" class="nav-pill" style="font-size: 0.8rem; background: #f1f5f9; text-decoration: none; padding: 0.4rem 0.75rem; border-radius: 8px; color: #475569; font-weight: 700;">
                    <i class="fa-solid fa-graduation-cap"></i> Faculty Portal
                </a>

                <button onclick="handleLogout()" style="background: #ef4444; color: white; border: none; padding: 0.45rem 0.85rem; border-radius: 8px; font-weight: 700; font-size: 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 0.35rem;">
                    <i class="fa-solid fa-right-from-bracket"></i> Logout
                </button>
            </div>
        `;
    } else {
        userContainer.innerHTML = `
            <a href="login.html" class="btn-action btn-primary" style="width: auto; padding: 0.45rem 1rem; text-decoration: none; font-size: 0.85rem; border-radius: 8px; background: #4f46e5; color: white;">
                <i class="fa-solid fa-right-to-bracket"></i> Login / Register
            </a>
        `;
    }
}

function openMyRegistrationsModal() {
    const sessionRaw = localStorage.getItem("sfs_session");
    if (!sessionRaw) return;
    const session = JSON.parse(sessionRaw);
    const rollNo = session.user.rollNo.toLowerCase();

    const regs = getRegistrations().filter(r => r.rollNo.toLowerCase() === rollNo);

    let modal = document.getElementById("myPassesModal");
    if (!modal) {
        modal = document.createElement("div");
        modal.id = "myPassesModal";
        modal.style = "position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem;";
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div style="background: white; border-radius: 16px; width: 100%; max-width: 500px; padding: 1.5rem; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.2); max-height: 80vh; overflow-y: auto;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                <h3 style="font-size: 1.2rem; font-weight: 800; color: #0f172a;"><i class="fa-solid fa-ticket" style="color: #4f46e5;"></i> My Registered Passes</h3>
                <button onclick="document.getElementById('myPassesModal').remove()" style="background: #f1f5f9; border: none; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; font-weight: bold;"><i class="fa-solid fa-xmark"></i></button>
            </div>
            ${regs.length === 0 ? `<p style="text-align: center; color: #64748b; padding: 2rem 0;">You haven't registered for any events yet!</p>` : `
                <div style="display: flex; flex-direction: column; gap: 10px;">
                    ${regs.map(r => `
                        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1rem; display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <h4 style="font-size: 0.95rem; font-weight: 700; color: #1e293b; margin-bottom: 2px;">${r.eventTitle}</h4>
                                <p style="font-size: 0.75rem; color: #64748b;">Pass ID: <strong>${r.registrationId}</strong> | Track: ${r.subActivity}</p>
                            </div>
                            <button onclick="document.getElementById('myPassesModal').remove(); showTicketPass('${r.registrationId}');" style="background: #4f46e5; color: white; border: none; padding: 0.5rem 0.85rem; border-radius: 8px; font-weight: 700; font-size: 0.75rem; cursor: pointer;">View Pass</button>
                        </div>
                    `).join('')}
                </div>
            `}
        </div>
    `;
}

function checkFacultyAccess() {
    const sessionRaw = localStorage.getItem("sfs_session");
    if (!sessionRaw) {
        window.location.href = "login.html";
        return false;
    }
    const session = JSON.parse(sessionRaw);
    if (session.role !== "FACULTY") {
        alert("Access Denied: Faculty authorization required!");
        window.location.href = "login.html";
        return false;
    }
    return true;
}

function navigateToFacultyPortal(e) {
    if (e) e.preventDefault();
    const sessionRaw = localStorage.getItem("sfs_session");
    if (!sessionRaw) {
        window.location.href = "login.html";
        return;
    }
    const session = JSON.parse(sessionRaw);
    if (session.role === "FACULTY") {
        window.location.href = "faculty.html";
    } else {
        alert("Faculty Access Restricted! Please sign in using a verified Faculty account.");
        window.location.href = "login.html";
    }
}

function handleLogout() {
    localStorage.removeItem("sfs_session");
    showToast("Logged out successfully!");
    setTimeout(() => { window.location.href = "login.html"; }, 500);
}

function showToast(message) {
    let container = document.getElementById("toast-container");
    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color:#10b981; font-size: 1.1rem;"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.remove(); }, 3500);
}

// Robust Blob-based CSV Export Helper
function exportRegistrationsCSV() {
    const regs = getRegistrations();
    if (regs.length === 0) {
        alert("No registration records available to export!");
        return;
    }

    let csvContent = "Registration ID,Event Title,Student Name,Roll Number,Sub-Activity/Track,Date,Time,Venue\r\n";

    regs.forEach(r => {
        let row = [
            `"${r.registrationId || ''}"`,
            `"${(r.eventTitle || '').replace(/"/g, '""')}"`,
            `"${(r.studentName || '').replace(/"/g, '""')}"`,
            `"${r.rollNo || ''}"`,
            `"${(r.subActivity || 'General').replace(/"/g, '""')}"`,
            `"${r.date || ''}"`,
            `"${r.time || ''}"`,
            `"${(r.venue || '').replace(/"/g, '""')}"`
        ];
        csvContent += row.join(",") + "\r\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "SFS_Events_Registrations_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
}