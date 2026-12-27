$(function () {
    const form = document.getElementById("registration");
    // JavaScript: disallow a future date of birth.
    const now = new Date();
    const today = now.getFullYear() + "-" + String(now.getMonth()+1).padStart(2,"0") + "-" + String(now.getDate()).padStart(2,"0");
    document.getElementById("dob").max = today;
    // jQuery: format phone and USN while the user types.
    $("#phone").on("input", function () { this.value = this.value.replace(/[^0-9]/g, "").slice(0, 10); });
    $("#usn").on("input", function () { this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,10); });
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
