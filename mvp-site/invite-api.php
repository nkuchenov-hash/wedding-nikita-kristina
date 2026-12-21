<?php
declare(strict_types=1);
$private='/var/www/u3728035/data/wedding-private/backend/src/';
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header('Content-Type: application/json; charset=UTF-8');
if(!is_file($private.'site-invitation.php')){http_response_code(503);echo '{"ok":false,"error":"not_ready"}';exit;}
require_once $private.'core.php';
require_once $private.'site-invitation.php';
\Wedding\siteHandle();
