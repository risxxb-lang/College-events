/* SFS EVENTS - Gate Scanner & Check-in Logic */

let html5QrCode = null;

document.addEventListener("DOMContentLoaded", () => {
    // 1. Role Security Guard: Only Volunteers or Faculty can access scanner
    const session = checkPagePermissions(["VOLUNTEER", "FACULTY"]);
    if (!session) return;

    // Display volunteer badge
    document.getElementById("staffNameDisplay").innerText = session.user.name;

    // Populate event selector dropdown
    populateEventSelect();

    // Setup manual verification form
    document.getElementById("manualForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const rollNo = document.getElementById("manualRollNo").value.trim();
        const eventId = document.getElementById("eventSelect").value;
        if (!rollNo) return;
        processCheckIn(rollNo, eventId, "Manual Search");
        document.getElementById("manualRollNo").value = "";
    });
});

function populateEventSelect() {
    const events = getEvents();
    const select = document.getElementById("eventSelect");
    select.innerHTML = "";
    events.forEach(evt => {
        select.innerHTML += `<option value="${evt.id}">${evt.title} (${evt.date})</option>`;
    });
}

// Start Camera Scanner
function startCameraScanner() {
    const startBtn = document.getElementById("startCameraBtn");
    const stopBtn = document.getElementById("stopCameraBtn");

    html5QrCode = new Html5Qrcode("reader");

    const config = { fps: 10, qrbox: { width: 220, height: 220 } };

    html5QrCode.start(
        { facingMode: "environment" }, // Prefer back camera
        config,
        (decodedText) => {
            // Success QR read
            try {
                const data = JSON.parse(decodedText);
                const currentEventId = document.getElementById("eventSelect").value;
                processCheckIn(data.rollNo, currentEventId, "QR Scan");
            } catch (err) {
                // If QR payload isn't JSON, attempt raw text roll number match
                const currentEventId = document.getElementById("eventSelect").value;
                processCheckIn(decodedText, currentEventId, "QR Scan Raw");
            }
        },
        (errorMessage) => {
            // Frame parse noise — safe to ignore
        }
    ).then(() => {
        startBtn.style.display = "none";
        stopBtn.style.display = "inline-flex";
    }).catch(err => {
        alert("Unable to access camera. Please allow camera permissions or use Manual Search.");
    });
}

function stopCameraScanner() {
    if (html5QrCode) {
        html5QrCode.stop().then(() => {
            document.getElementById("startCameraBtn").style.display = "inline-flex";
            document.getElementById("stopCameraBtn").style.display = "none";
            document.getElementById("reader").innerHTML = "";
        });
    }
}

// Central Check-in & Anti-Duplicate Processing
function processCheckIn(rollNo, eventId, method) {
    const attendanceRaw = localStorage.getItem("sfs_attendance") || "[]";
    const attendance = JSON.parse(attendanceRaw);

    const resultCard = document.getElementById("scanResultCard");
    const statusTitle = document.getElementById("statusTitle");
    const statusDetails = document.getElementById("statusDetails");

    resultCard.className = "result-card"; // Reset classes

    // Check 1: Has this student already checked in for this event?
    const existingCheckIn = attendance.find(a => a.rollNo.toLowerCase() === rollNo.toLowerCase() && a.eventId === eventId);

    if (existingCheckIn) {
        // DUPLICATE DETECTED!
        playAudioChime('duplicate');
        resultCard.classList.add("result-duplicate");
        statusTitle.innerText = "⚠️ DUPLICATE ENTRY!";
        statusDetails.innerHTML = `Student <b>${existingCheckIn.studentName || rollNo}</b> (${existingCheckIn.rollNo}) was ALREADY checked in at <b>${existingCheckIn.checkInTime}</b>.`;
        addLogEntry(rollNo, "BLOCKED (Duplicate)", "danger");
        return;
    }

    // Check 2: Verify registration record
    const registrations = JSON.parse(localStorage.getItem("sfs_registrations") || "[]");
    const regRecord = registrations.find(r => r.rollNo.toLowerCase() === rollNo.toLowerCase() && r.eventId === eventId);

    const studentName = regRecord ? regRecord.studentName : "Student " + rollNo;
    const department = regRecord ? regRecord.department : "Verified Attendee";

    // Save Attendance Entry
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const newAttendance = {
        attendanceId: "ATT-" + Date.now(),
        eventId: eventId,
        rollNo: rollNo,
        studentName: studentName,
        department: department,
        checkInTime: timeString,
        method: method
    };

    attendance.push(newAttendance);
    localStorage.setItem("sfs_attendance", JSON.stringify(attendance));

    // SUCCESS CHECK-IN!
    playAudioChime('success');
    resultCard.classList.add("result-success");
    statusTitle.innerText = "✓ ATTENDANCE VERIFIED";
    statusDetails.innerHTML = `<b>${studentName}</b> (${rollNo})<br><small>${department} • Checked in via ${method} at ${timeString}</small>`;
    addLogEntry(rollNo, `VERIFIED (${timeString})`, "success");
}

// Web Audio API chimes for sound feedback (No external audio files needed)
function playAudioChime(type) {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'success') {
            osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
            osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            osc.start();
            osc.stop(ctx.currentTime + 0.25);
        } else {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, ctx.currentTime);
            gain.gain.setValueAtTime(0.4, ctx.currentTime);
            osc.start();
            osc.stop(ctx.currentTime + 0.35);
        }
    } catch(e) {
        // AudioContext disabled or unsupported
    }
}

function addLogEntry(rollNo, status, type) {
    const logList = document.getElementById("scanLogsList");
    const li = document.createElement("li");
    li.style.padding = "0.5rem 0";
    li.style.borderBottom = "1px solid var(--border)";
    li.style.fontSize = "0.85rem";
    li.style.display = "flex";
    li.style.justifySpaceBetween = "space-between";
    
    const time = new Date().toLocaleTimeString();
    li.innerHTML = `
        <span><b>${rollNo}</b></span>
        <span style="color: var(--${type}); font-weight: 600;">${status}</span>
        <span style="color: var(--text-muted); font-size: 0.75rem;">${time}</span>
    `;
    logList.prepend(li);
}