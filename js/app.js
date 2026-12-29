$(function () {
    function pdfText(value) {
        return String(value || "")
            .replace(/[^\x20-\x7E]/g, "-")
            .replace(/\\/g, "\\\\")
            .replace(/\(/g, "\\(")
            .replace(/\)/g, "\\)");
    }

    function downloadPdf(fields) {
        const lines = [
            "Student Registration Report",
            "",
            "Status: Registration filled successfully",
            ""
        ];
        fields.forEach(field => lines.push(field.label + ": " + field.value));

        const streamLines = [
            "BT",
            "/F1 12 Tf",
            "50 790 Td",
            "16 TL"
        ];
        lines.forEach((line, index) => {
            streamLines.push(index === 0 ? "(" + pdfText(line) + ") Tj" : "T* (" + pdfText(line) + ") Tj");
        });
        streamLines.push("ET");
        const stream = streamLines.join("\n");

        const objects = [
            "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
            "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
            "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
            "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
            "5 0 obj\n<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream\nendobj\n"
        ];

        let pdf = "%PDF-1.4\n";
        const offsets = [0];
        objects.forEach(object => {
            offsets.push(pdf.length);
            pdf += object;
        });
        const xrefOffset = pdf.length;
        pdf += "xref\n0 6\n";
        pdf += "0000000000 65535 f \n";
        for (let i = 1; i < offsets.length; i++) {
            pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
        }
        pdf += "trailer\n<< /Size 6 /Root 1 0 R >>\n";
        pdf += "startxref\n" + xrefOffset + "\n%%EOF";

        const blob = new Blob([pdf], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "student-registration.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function showSuccess(fields) {
        const form = document.getElementById("registration");
        const panel = form.closest(".panel");
        const panelHead = panel.querySelector(".panel-head");
        if (panelHead) panelHead.hidden = true;
        form.hidden = true;

        let success = panel.querySelector(".success-result");
        if (!success) {
            success = document.createElement("section");
            success.className = "success-result";
            panel.appendChild(success);
        }

        const status = document.createElement("div");
        status.className = "status";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");

        const check = document.createElement("div");
        check.className = "check";
        check.setAttribute("aria-hidden", "true");
        check.textContent = "\u2713";

        const heading = document.createElement("div");
        const title = document.createElement("h2");
        title.textContent = "Your registration is filled successfully.";
        const message = document.createElement("p");
        message.textContent = "Your registration report is ready.";
        heading.append(title, message);
        status.append(check, heading);

        const summary = document.createElement("dl");
        summary.className = "summary";
        fields.forEach(field => {
            const row = document.createElement("div");
            const term = document.createElement("dt");
            const description = document.createElement("dd");
            term.textContent = field.label;
            description.textContent = field.value;
            row.append(term, description);
            summary.appendChild(row);
        });

        const actions = document.createElement("div");
        actions.className = "actions";
        const download = document.createElement("button");
        download.type = "button";
        download.className = "primary";
        download.textContent = "Download Registration PDF";
        download.addEventListener("click", () => downloadPdf(fields));
        const newForm = document.createElement("button");
        newForm.type = "button";
        newForm.className = "secondary";
        newForm.textContent = "New registration";
        newForm.addEventListener("click", () => window.location.reload());
        actions.append(download, newForm);

        success.replaceChildren(status, summary, actions);
        success.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    const printButton = document.getElementById("printRegistration");
    if (printButton) {
        printButton.addEventListener("click", function () {
            window.print();
        });
    }

    const form = document.getElementById("registration");
    if (!form) return;

    // JavaScript: disallow a future date of birth.
    const now = new Date();
    const today = now.getFullYear() + "-" + String(now.getMonth()+1).padStart(2,"0") + "-" + String(now.getDate()).padStart(2,"0");
    document.getElementById("dob").max = today;
    // jQuery: format phone and USN while the user types.
    $("#phone").on("input", function () { this.value = this.value.replace(/[^0-9]/g, "").slice(0, 10); });
    $("#usn").on("input", function () { this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,10); });

    $(form).on("submit", function (event) {
        event.preventDefault();
        if (!form.checkValidity()) {
            form.reportValidity();
            const invalidField = form.querySelector(":invalid");
            if (invalidField) invalidField.focus();
            return;
        }
        const labels = {
            name: "Full name",
            dob: "Date of birth",
            email: "Email address",
            phone: "Mobile number",
            gender: "Gender",
            city: "City",
            usn: "USN",
            college: "College name",
            department: "Department",
            semester: "Semester",
            address: "Address"
        };
        const fields = Object.entries(labels).map(([name, label]) => ({
            label: label,
            value: form.elements[name] ? form.elements[name].value.trim() : ""
        }));
        showSuccess(fields);
    });

    function updateProgress() {
        const fields = form.querySelectorAll("[required]");
        const done = Array.from(fields).filter(field => field.value.trim() && field.checkValidity()).length;
        const percent = Math.round(done / fields.length * 100);
        $("#progressText").text(percent + "%");
        $("#progressBar").css("width", percent + "%");
        $(".progress").attr("aria-valuenow", percent);
    }
    $(form).on("input change", updateProgress);
    $(form).on("reset", function () { setTimeout(updateProgress, 0); });
    updateProgress();
});
