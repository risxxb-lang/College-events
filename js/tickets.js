/* SFS EVENTS - Student Ticket & QR Pass Generator */

document.addEventListener("DOMContentLoaded", () => {
    // Check permission - Only Students can view their tickets
    const session = checkPagePermissions(["STUDENT"]);
    if (!session) return;

    renderStudentTickets(session.user);
});

function renderStudentTickets(user) {
    const container = document.getElementById("ticketsContainer");
    const userRegs = getUserRegistrations(user.rollNo);

    if (userRegs.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-ticket-simple" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                <h2>No Active Tickets Found</h2>
                <p>You haven't registered for any upcoming events yet.</p>
                <a href="index.html" class="btn btn-primary" style="margin-top: 1rem;">Browse Campus Events</a>
            </div>
        `;
        return;
    }

    container.innerHTML = "";

    userRegs.forEach((reg, index) => {
        const ticketId = `qr-${reg.registrationId}`;
        const payload = JSON.stringify({
            rollNo: reg.rollNo,
            eventId: reg.eventId,
            regId: reg.registrationId,
            name: reg.studentName
        });

        const cardHTML = `
            <div class="ticket-card" id="card-${reg.registrationId}">
                <div class="ticket-header">
                    <div>
                        <span class="ticket-badge">OFFICIAL ENTRY PASS</span>
                        <h3 class="ticket-event-title">${reg.eventTitle}</h3>
                    </div>
                    <i class="fa-solid fa-shield-halved" style="color: var(--secondary); font-size: 1.5rem;"></i>
                </div>
                
                <div class="ticket-body">
                    <div class="ticket-info">
                        <div class="info-group">
                            <span class="info-label">Student Name</span>
                            <span class="info-value">${reg.studentName}</span>
                        </div>
                        <div class="info-group">
                            <span class="info-label">Roll Number</span>
                            <span class="info-value">${reg.rollNo}</span>
                        </div>
                        <div class="info-group">
                            <span class="info-label">Department</span>
                            <span class="info-value">${reg.department}</span>
                        </div>
                        <div class="info-group">
                            <span class="info-label">Date & Time</span>
                            <span class="info-value">${reg.eventDate} @ ${reg.eventTime}</span>
                        </div>
                        <div class="info-group">
                            <span class="info-label">Venue</span>
                            <span class="info-value">${reg.eventVenue}</span>
                        </div>
                    </div>

                    <div class="qr-wrapper">
                        <div id="${ticketId}" class="qr-code"></div>
                        <span class="qr-subtext">Show at gate entrance</span>
                    </div>
                </div>

                <div class="ticket-footer">
                    <button class="btn btn-outline" onclick="downloadPass('${reg.registrationId}', '${reg.eventTitle}')">
                        <i class="fa-solid fa-download"></i> Save Ticket Offline
                    </button>
                    <span style="font-size: 0.75rem; color: var(--text-muted);">Pass ID: ${reg.registrationId}</span>
                </div>
            </div>
        `;

        container.innerHTML += cardHTML;

        // Generate QR code dynamically after element is added to DOM
        setTimeout(() => {
            const qrElement = document.getElementById(ticketId);
            if (qrElement) {
                qrElement.innerHTML = ""; // Clear existing
                new QRCode(qrElement, {
                    text: payload,
                    width: 130,
                    height: 130,
                    colorDark: "#0f172a",
                    colorLight: "#ffffff",
                    correctLevel: QRCode.CorrectLevel.H
                });
            }
        }, 50);
    });
}

// Function to download or print individual pass
function downloadPass(regId, title) {
    const cardElement = document.getElementById(`card-${regId}`);
    
    // Open a print window formatted for saving offline
    const printWindow = window.open('', '_blank', 'width=600,height=700');
    printWindow.document.write(`
        <html>
            <head>
                <title>Entry Pass - ${title}</title>
                <style>
                    body { font-family: sans-serif; padding: 20px; background: #fff; color: #000; text-align: center; }
                    .pass-box { border: 2px dashed #333; padding: 20px; border-radius: 12px; max-width: 450px; margin: auto; }
                    h2 { margin-bottom: 5px; }
                    .info { text-align: left; margin: 15px 0; font-size: 14px; line-height: 1.6; }
                    .qr { margin: 20px auto; display: inline-block; }
                </style>
            </head>
            <body>
                <div class="pass-box">
                    <h2>SFS EVENTS - ENTRY PASS</h2>
                    <p style="color: #555; font-size: 12px;">St. Francis de Sales College</p>
                    <hr>
                    <div class="info">
                        ${cardElement.querySelector('.ticket-info').innerHTML}
                    </div>
                    <div class="qr">
                        ${cardElement.querySelector('.qr-code').innerHTML}
                    </div>
                    <p><b>Show this pass at the gate for scanning</b></p>
                </div>
                <script>
                    window.onload = function() { window.print(); }
                </script>
            </body>
        </html>
    `);
    printWindow.document.close();
}