/* SFS EVENTS - Main Catalog & Data Engine */

// Default Seed Events (Populated if localStorage is empty)
const INITIAL_EVENTS = [
    {
        id: "EVT-101",
        title: "National Tech Symposium 2026",
        category: "Technical",
        isMandatory: true,
        date: "Aug 12, 2026",
        time: "10:00 AM",
        venue: "Main Auditorium",
        capacity: 200,
        registeredCount: 81,
        description: "Join leading tech experts, competitive live coding challenges, and keynotes on artificial intelligence and cloud computing.",
        image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80"
    },
    {
        id: "EVT-102",
        title: "Annual Cultural Fest: SFS Beats",
        category: "Cultural",
        isMandatory: false,
        date: "Aug 25, 2026",
        time: "04:00 PM",
        venue: "Open Air Theatre",
        capacity: 500,
        registeredCount: 151,
        description: "Experience music, dance, theatrical performances, and talent showcases at our biggest annual cultural festival.",
        image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80"
    },
    {
        id: "EVT-103",
        title: "AI & Machine Learning Workshop",
        category: "Workshop",
        isMandatory: true,
        date: "Sep 05, 2026",
        time: "11:00 AM",
        venue: "Seminar Hall B",
        capacity: 60,
        registeredCount: 16,
        description: "Hands-on session building machine learning models using Python and TensorFlow. Certificate provided upon completion.",
        image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&auto=format&fit=crop&q=80"
    },
    {
        id: "EVT-104",
        title: "Inter-College Hackathon 2026",
        category: "Coding",
        isMandatory: true,
        date: "Sep 18, 2026",
        time: "09:30 AM",
        venue: "IT Lab 3",
        capacity: 50,
        registeredCount: 36,
        description: "24-hour hackathon solving real-world challenges. Cash prizes and internship opportunities for winning teams.",
        image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=600&auto=format&fit=crop&q=80"
    }
];

// Initialize Storage on First Load
document.addEventListener("DOMContentLoaded", () => {
    if (!localStorage.getItem("sfs_events")) {
        localStorage.setItem("sfs_events", JSON.stringify(INITIAL_EVENTS));
    }
    renderEvents();
});

// Fetch All Events from Local Storage
function getEvents() {
    return JSON.parse(localStorage.getItem("sfs_events") || "[]");
}

// Save Events to Local Storage
function saveEvents(events) {
    localStorage.setItem("sfs_events", JSON.stringify(events));
}

// Fetch Registrations
function getRegistrations() {
    return JSON.parse(localStorage.getItem("sfs_registrations") || "[]");
}

// Fetch User Registrations
function getUserRegistrations(rollNo) {
    const regs = getRegistrations();
    return regs.filter(r => r.rollNo.toLowerCase() === rollNo.toLowerCase());
}

// Render Event Cards Grid with Side-by-Side Layout and Psychological Badges
function renderEvents() {
    const events = getEvents();
    const sessionRaw = localStorage.getItem("sfs_session");
    const session = sessionRaw ? JSON.parse(sessionRaw) : null;
    const userRollNo = session && session.role === "STUDENT" ? session.user.rollNo : null;
    
    const userRegs = userRollNo ? getUserRegistrations(userRollNo) : [];
    const registeredEventIds = userRegs.map(r => r.eventId);

    const eventsGrid = document.getElementById("eventsGrid");
    if (!eventsGrid) return;
    
    eventsGrid.innerHTML = "";

    events.forEach(event => {
        const remainingSeats = event.capacity - event.registeredCount;
        const isRegistered = registeredEventIds.includes(event.id);
        const isLowSeats = remainingSeats <= 20;

        const cardHTML = `
            <div class="event-card" style="background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); display: flex; flex-direction: column;">
                <div style="position: relative;">
                    <img src="${event.image}" alt="${event.title}" style="width: 100%; height: 160px; object-fit: cover;">
                    
                    <!-- Category Tag -->
                    <span style="position: absolute; top: 0.75rem; left: 0.75rem; background: rgba(15, 23, 42, 0.85); color: #ffffff; padding: 0.25rem 0.6rem; border-radius: 4px; font-size: 0.75rem; font-weight: 700; backdrop-filter: blur(4px);">
                        ${event.category}
                    </span>

                    <!-- Psychological Academic Marks Badge -->
                    ${event.isMandatory ? `
                        <span style="position: absolute; top: 0.75rem; right: 0.75rem; background: #e11d48; color: #ffffff; padding: 0.25rem 0.6rem; border-radius: 4px; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.03em; text-transform: uppercase;">
                            MANDATORY (10 MARKS)
                        </span>
                    ` : ''}
                </div>

                <div style="padding: 1.25rem; display: flex; flex-direction: column; flex-grow: 1;">
                    <h3 style="font-size: 1.1rem; font-weight: 700; color: #0f172a; margin-bottom: 0.75rem; line-height: 1.3;">${event.title}</h3>
                    
                    <div style="display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.85rem; color: #64748b; margin-bottom: 1rem;">
                        <div><i class="fa-regular fa-calendar" style="width: 18px;"></i> ${event.date} @ ${event.time}</div>
                        <div><i class="fa-solid fa-location-dot" style="width: 18px;"></i> ${event.venue}</div>
                    </div>

                    <!-- Dynamic Psychological Urgency / Scarcity Badge -->
                    <div style="margin-top: auto; margin-bottom: 1rem;">
                        ${isLowSeats ? `
                            <span style="color: #dc2626; font-size: 0.85rem; font-weight: 700; display: flex; align-items: center; gap: 0.4rem;">
                                <i class="fa-solid fa-chair"></i> ${remainingSeats} Seats Left
                            </span>
                        ` : `
                            <span style="color: #059669; font-size: 0.85rem; font-weight: 700; display: flex; align-items: center; gap: 0.4rem;">
                                <i class="fa-solid fa-chair"></i> ${remainingSeats} Seats Left
                            </span>
                        `}
                    </div>

                    <div>
                        ${
                            isRegistered
                            ? `<button disabled style="width: 100%; padding: 0.6rem; background: #ecfdf5; color: #059669; border: 1px solid #a7f3d0; border-radius: 8px; font-weight: 700; cursor: not-allowed; display: flex; align-items: center; justify-content: center; gap: 0.4rem;"><i class="fa-solid fa-check"></i> Registered</button>`
                            : `<button style="width: 100%; padding: 0.6rem; background: #4f46e5; color: #ffffff; border: none; border-radius: 8px; font-weight: 700; cursor: pointer;" onclick="handleRegister('${event.id}')">Register Pass</button>`
                        }
                    </div>
                </div>
            </div>
        `;
        eventsGrid.innerHTML += cardHTML;
    });
}

// Event Registration Action
function handleRegister(eventId) {
    const sessionRaw = localStorage.getItem("sfs_session");
    if (!sessionRaw) {
        alert("Please login first to register for events!");
        window.location.href = "login.html";
        return;
    }

    const session = JSON.parse(sessionRaw);
    if (session.role !== "STUDENT") {
        alert("Only students can register for event passes!");
        return;
    }

    const events = getEvents();
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    if (event.registeredCount >= event.capacity) {
        alert("Sorry, this event is fully booked!");
        return;
    }

    // Process Registration
    const regs = getRegistrations();
    const newReg = {
        registrationId: "REG-" + Date.now(),
        eventId: event.id,
        eventTitle: event.title,
        studentName: session.user.name,
        rollNo: session.user.rollNo,
        department: session.user.department,
        registrationTime: new Date().toLocaleString()
    };

    regs.push(newReg);
    localStorage.setItem("sfs_registrations", JSON.stringify(regs));

    // Increment registered count
    event.registeredCount += 1;
    saveEvents(events);

    alert(`Successfully registered for ${event.title}! Your QR ticket pass is ready in 'My Tickets'.`);
    renderEvents();
}