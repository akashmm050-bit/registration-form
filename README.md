# Assignment 2 — Student Registration Portal
BCS504L | HTML, CSS, JavaScript, jQuery and PHP

## Run using XAMPP (Windows)
1. Extract Assignment2 into C:/xampp/htdocs/.
2. Start Apache in the XAMPP Control Panel.
3. Open http://localhost/Assignment2/.
4. Enter sample details and click Register student.
5. Complete every required field and click Submit registration. The form prevents invalid submissions.
6. After a valid submission, a success message appears with all submitted details. Click Download Registration PDF to save the report directly on GitHub Pages or another static host.

Alternatively, if PHP is installed, run php -S localhost:8000 from this folder, then visit http://localhost:8000.
Opening index.html directly cannot process PHP submissions.

## Host on Render
Create a GitHub repository and upload the CONTENTS of Assignment2 (Dockerfile must be at the repository root). In Render, create a Web Service, connect the repository, choose Docker runtime and deploy. Use the service URL after a successful deployment. No database or environment variables are needed.

## Files
index.html: form; css/style.css: layout; js/app.js: input formatting and progress; js/jquery.min.js: bundled jQuery; submit.php: server validation and escaped summary; Dockerfile: PHP + Apache runtime.

## Sample fields
Name: Test Student; DOB: 2005-06-15; Email: student@example.com; Phone: 9876543210; Gender: Prefer not to say; City: Mysuru; USN: 4PM24CD001; College: Sample College; Department: CSDS; Semester: 5; Address: Sample address.

Use the sample data only. No database stores submissions and the result has a no-store cache header. This is an academic demonstration, not a production admissions service.
