<?php
// Accept submissions only through POST. Never store submitted data.
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.html', true, 303);
    exit;
}
header('Cache-Control: no-store');
header('Content-Type: text/html; charset=UTF-8');

$labels = [
    'name'=>'Full name', 'dob'=>'Date of birth', 'email'=>'Email address',
    'phone'=>'Mobile number', 'gender'=>'Gender', 'city'=>'City', 'usn'=>'USN',
    'college'=>'College name', 'department'=>'Department', 'semester'=>'Semester',
    'address'=>'Address'
];
$data = [];
$errors = [];
foreach ($labels as $key => $label) {
    $raw = $_POST[$key] ?? '';
    $data[$key] = is_string($raw) ? trim($raw) : '';
    if ($data[$key] === '') $errors[] = "$label is required.";
}
$limits = ['name'=>100,'email'=>254,'city'=>100,'college'=>150,'address'=>500];
foreach ($limits as $key=>$max) {
    if (strlen($data[$key]) > $max) $errors[] = $labels[$key].' is too long.';
}
if (strlen($data['name']) < 2) $errors[] = 'Enter a name of at least two characters.';
if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) $errors[] = 'Enter a valid email address.';
if (!preg_match('/^[0-9]{10}$/D', $data['phone'])) $errors[] = 'Phone must contain ten digits.';
$data['usn'] = strtoupper($data['usn']);
if (!preg_match('/^[0-9][A-Z]{2}[0-9]{2}[A-Z]{2}[0-9]{3}$/D', $data['usn'])) $errors[] = 'Enter a valid VTU USN.';
$date = DateTimeImmutable::createFromFormat('!Y-m-d', $data['dob']);
if (!$date || $date->format('Y-m-d') !== $data['dob'] || $date > new DateTimeImmutable('today')) $errors[] = 'Enter a valid date of birth.';
$allowed = [
    'gender'=>['Male','Female','Other','Prefer not to say'],
    'department'=>['CSE','CSDS','ISE','ECE','EEE','ME','CE','Other'],
    'semester'=>['1','2','3','4','5','6','7','8']
];
foreach ($allowed as $key=>$options) {
    if (!in_array($data[$key], $options, true)) $errors[] = 'Choose a valid '.$labels[$key].'.';
}
if ($errors) http_response_code(422);
function e($value) { return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
?>
<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Registration summary</title><link rel="stylesheet" href="css/style.css"><script defer src="js/app.js"></script></head>
<body><header><div class="brand"><span class="mark">S</span> Student Portal</div><a href="index.html" class="button secondary">New form</a></header>
<main class="result"><div class="panel">
<?php if ($errors): ?>
<h2>Check your information</h2>
<div class="error" role="alert"><ul><?php foreach ($errors as $error): ?><li><?= e($error) ?></li><?php endforeach; ?></ul></div>
<a class="button primary" href="index.html">Return to form</a>
<?php else: ?>
<div class="status" role="status" aria-live="polite"><div class="check" aria-hidden="true">✓</div><div><h2>Your registration is filled successfully.</h2><p>Your submitted information is shown below.</p></div></div>
<dl class="summary">
<?php foreach ($labels as $key=>$label): ?>
<div><dt><?= e($label) ?></dt><dd><?= e($data[$key]) ?></dd></div>
<?php endforeach; ?>
</dl>
<div class="actions"><a class="button secondary" href="index.html">New registration</a><button type="button" id="printRegistration" class="primary">Print / Save PDF</button></div>
<?php endif; ?>
</div></main><footer>Web Technology Lab · BCS504L</footer></body></html>
