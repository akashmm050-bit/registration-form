document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("registration");
    if (!form) return;

    const dob = document.getElementById("dob");
    const phone = document.getElementById("phone");
    const usn = document.getElementById("usn");
    const progressText = document.getElementById("progressText");
    const progressBar = document.getElementById("progressBar");
    const progress = document.querySelector(".progress");
    const today = new Date();
    dob.max = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");

    phone.addEventListener("input", function () {
        phone.value = phone.value.replace(/[^0-9]/g, "").slice(0, 10);
    });
    usn.addEventListener("input", function () {
        usn.value = usn.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
    });

    function updateProgress() {
        const fields = Array.from(form.querySelectorAll("[required]"));
        const complete = fields.filter(function (field) {
            return field.value.trim() !== "" && field.checkValidity();
        }).length;
        const percent = Math.round((complete / fields.length) * 100);
        progressText.textContent = percent + "%";
        progressBar.style.width = percent + "%";
        progress.setAttribute("aria-valuenow", String(percent));
    }

    form.addEventListener("input", updateProgress);
    form.addEventListener("change", updateProgress);
    form.addEventListener("reset", function () {
        window.setTimeout(updateProgress, 0);
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        event.stopPropagation();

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
        const fields = Object.entries(labels).map(function ([name, label]) {
            return { label: label, value: form.elements[name].value.trim() };
        });
        showSuccess(fields);
    });

    updateProgress();

    function pdfText(value) {
        return String(value)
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
        ].concat(fields.map(function (field) {
            return field.label + ": " + field.value;
        }));

        const content = [
            "BT",
            "/F1 12 Tf",
            "50 790 Td",
            "16 TL"
        ].concat(lines.map(function (line, index) {
            return (index === 0 ? "" : "T* ") + "(" + pdfText(line) + ") Tj";
        })).concat(["ET"]).join("\n");

        const objects = [
            "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
            "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
            "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
            "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
            "5 0 obj\n<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream\nendobj\n"
        ];

        let pdf = "%PDF-1.4\n";
        const offsets = [0];
        objects.forEach(function (object) {
            offsets.push(pdf.length);
            pdf += object;
        });
        const xrefOffset = pdf.length;
        pdf += "xref\n0 6\n0000000000 65535 f \n";
        offsets.slice(1).forEach(function (offset) {
            pdf += String(offset).padStart(10, "0") + " 00000 n \n";
        });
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
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    function showSuccess(fields) {
        const panel = form.closest(".panel");
        const panelHead = panel.querySelector(".panel-head");
        panelHead.hidden = true;
        form.hidden = true;

        let success = panel.querySelector(".success-result");
        if (!success) {
            success = document.createElement("section");
            success.className = "success-result";
            panel.appendChild(success);
        }

        success.innerHTML = [
            '<div class="status" role="status" aria-live="polite">',
            '<div class="check" aria-hidden="true">&#10003;</div>',
            '<div><h2>Your registration is filled successfully.</h2>',
            '<p>Your registration report is ready.</p></div></div>',
            '<dl class="summary"></dl>',
            '<div class="actions">',
            '<button type="button" class="primary" id="downloadPdf">Download Registration PDF</button>',
            '<button type="button" class="secondary" id="newRegistration">New registration</button>',
            '</div>'
        ].join("");

        const summary = success.querySelector(".summary");
        fields.forEach(function (field) {
            const row = document.createElement("div");
            row.innerHTML = "<dt></dt><dd></dd>";
            row.querySelector("dt").textContent = field.label;
            row.querySelector("dd").textContent = field.value;
            summary.appendChild(row);
        });

        document.getElementById("downloadPdf").addEventListener("click", function () {
            downloadPdf(fields);
        });
        document.getElementById("newRegistration").addEventListener("click", function () {
            window.location.reload();
        });
        success.scrollIntoView({ behavior: "smooth", block: "start" });
    }
});
