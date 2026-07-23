/* SFS EVENTS - Faculty Portal & Analytics Engine */

document.addEventListener("DOMContentLoaded", () => {
    // 1. Role Guard: Only FACULTY / ADMIN allowed
    const session = checkPagePermissions(["FACULTY", "ADMIN"]);
    if (!session) return;

    document.getElementById("adminNameDisplay").innerText = session.user.name;

    // Render initial views
    renderMetricsOverview();
    renderEventsTable();
    populateEventFilterDropdown();
    renderAttendanceAnalytics();

    // Event Creation Form Handler
    document.getElementById("createEventForm").addEventListener("submit", handleCreateEvent);
});

// Render Key System Metrics
function renderMetricsOverview() {
    const events = getEvents();
    const regs = JSON.parse(localStorage.getItem("sfs_registrations") || "[]");
    const att = JSON.parse(localStorage.getItem("sfs_attendance") || "[]");

    document.getElementById("totalEventsCount").innerText = events.length;
    document.getElementById("totalRegsCount").innerText = regs.length;
    document.getElementById("totalAttCount").innerText = att.length;

    // Overall Turnout Rate
    const turnoutRate = regs.length > 0 ? Math.round((att.length / regs.length) * 100) : 0;
    document.getElementById("overallTurnoutRate").innerText = `${turnoutRate}%`;
}

// Handle New Event Creation
function handleCreateEvent(e) {
    e.preventDefault();

    const title = document.getElementById("evtTitle").value.trim();
    const category = document.getElementById("evtCategory").value;
    const date = document.getElementById("evtDate").value;
    const time = document.getElementById("evtTime").value;
    const venue = document.getElementById("evtVenue").value.trim();
    const capacity = parseInt(document.getElementById("evtCapacity").value, 10);
    const description = document.getElementById("evtDesc").value.trim();

    const events = getEvents();
    const newEvent = {
        id: "EVT-" + Date.now(),
        title: title,
        category: category,
        date: date,
        time: time,
        venue: venue,
        capacity: capacity,
        registeredCount: 0,
        description: description,
        image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80"
    };

    events.unshift(newEvent);
    saveEvents(events);

    // Reset Form & Refresh UI
    e.target.reset();
    renderMetricsOverview();
    renderEventsTable();
    populateEventFilterDropdown();
    alert("Event created successfully!");
}

// Render Events Management Table
function renderEventsTable() {
    const events = getEvents();
    const tableBody = document.getElementById("eventsTableBody");

    if (events.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">No events found. Create one above.</td></tr>`;
        return;
    }

    tableBody.innerHTML = "";
    events.forEach(evt => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td><b>${evt.title}</b><br><small style="color:var(--text-muted);">${evt.category}</small></td>
            <td>${evt.date}<br><small>${evt.time}</small></td>
            <td>${evt.venue}</td>
            <td>${evt.registeredCount} / ${evt.capacity}</td>
            <td><span class="status-badge active">Active</span></td>
            <td>
                <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.75rem; color: var(--danger);" onclick="deleteEvent('${evt.id}')">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function deleteEvent(eventId) {
    if (!confirm("Are you sure you want to delete this event? This will not erase existing logs.")) return;
    let events = getEvents();
    events = events.filter(e => e.id !== eventId);
    saveEvents(events);
    renderMetricsOverview();
    renderEventsTable();
    populateEventFilterDropdown();
}

function populateEventFilterDropdown() {
    const events = getEvents();
    const select = document.getElementById("analyticsEventSelect");
    select.innerHTML = `<option value="ALL">All Events (Combined Report)</option>`;
    events.forEach(evt => {
        select.innerHTML += `<option value="${evt.id}">${evt.title}</option>`;
    });
}

// Render Detailed Attendance Analytics
function renderAttendanceAnalytics() {
    const selectedEventId = document.getElementById("analyticsEventSelect").value;
    const allRegs = JSON.parse(localStorage.getItem("sfs_registrations") || "[]");
    const allAtt = JSON.parse(localStorage.getItem("sfs_attendance") || "[]");

    let filteredRegs = allRegs;
    let filteredAtt = allAtt;

    if (selectedEventId !== "ALL") {
        filteredRegs = allRegs.filter(r => r.eventId === selectedEventId);
        filteredAtt = allAtt.filter(a => a.eventId === selectedEventId);
    }

    // Identify Defaulters (Registered but NO attendance record)
    const presentRolls = new Set(filteredAtt.map(a => a.rollNo.toLowerCase()));
    const defaulters = filteredRegs.filter(r => !presentRolls.has(r.rollNo.toLowerCase()));

    // Update Analytics UI Numbers
    document.getElementById("selectedRegs").innerText = filteredRegs.length;
    document.getElementById("selectedPresent").innerText = filteredAtt.length;
    document.getElementById("selectedDefaulters").innerText = defaulters.length;

    // Render Defaulters Table
    const defaultersBody = document.getElementById("defaultersTableBody");
    if (defaulters.length === 0) {
        defaultersBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color: var(--success); font-weight:600;">Perfect Attendance! No defaulters found.</td></tr>`;
        return;
    }

    defaultersBody.innerHTML = "";
    defaulters.forEach(d => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td><b>${d.rollNo}</b></td>
            <td>${d.studentName}</td>
            <td>${d.department}</td>
            <td><span class="status-badge absent">Absent</span></td>
        `;
        defaultersBody.appendChild(row);
    });
}

// 1-Click Excel Defaulter & Attendance Report Exporter using SheetJS
function exportDefaultersExcel() {
    const selectedEventId = document.getElementById("analyticsEventSelect").value;
    const allRegs = JSON.parse(localStorage.getItem("sfs_registrations") || "[]");
    const allAtt = JSON.parse(localStorage.getItem("sfs_attendance") || "[]");

    let filteredRegs = allRegs;
    let filteredAtt = allAtt;

    if (selectedEventId !== "ALL") {
        filteredRegs = allRegs.filter(r => r.eventId === selectedEventId);
        filteredAtt = allAtt.filter(a => a.eventId === selectedEventId);
    }

    const presentRolls = new Set(filteredAtt.map(a => a.rollNo.toLowerCase()));

    // Prepare Sheet 1: Defaulters List
    const defaultersData = filteredRegs
        .filter(r => !presentRolls.has(r.rollNo.toLowerCase()))
        .map((d, index) => ({
            "S.No": index + 1,
            "Roll Number": d.rollNo,
            "Student Name": d.studentName,
            "Department": d.department,
            "Event Title": d.eventTitle,
            "Status": "ABSENT"
        }));

    // Prepare Sheet 2: Present Attendees List
    const presentData = filteredAtt.map((a, index) => ({
        "S.No": index + 1,
        "Roll Number": a.rollNo,
        "Student Name": a.studentName,
        "Department": a.department,
        "Check-In Time": a.checkInTime,
        "Verification Method": a.method,
        "Status": "PRESENT"
    }));

    if (defaultersData.length === 0 && presentData.length === 0) {
        alert("No registration or attendance records available to export.");
        return;
    }

    // Create Excel Workbook
    const wb = XLSX.utils.book_new();

    const wsDefaulters = XLSX.utils.json_to_sheet(defaultersData.length ? defaultersData : [{"Info": "No Absentees"}]);
    const wsPresent = XLSX.utils.json_to_sheet(presentData.length ? presentData : [{"Info": "No Attendees"}]);

    XLSX.utils.book_append_sheet(wb, wsDefaulters, "Absentees (Defaulters)");
    XLSX.utils.book_append_sheet(wb, wsPresent, "Verified Attendees");

    // File Naming
    const fileName = `SFS_Attendance_Report_${selectedEventId}_${new Date().toISOString().slice(0,10)}.xlsx`;
    XLSX.writeFile(wb, fileName);
}