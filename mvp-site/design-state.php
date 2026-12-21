<?php
declare(strict_types=1);
header('Cache-Control: no-store');
header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
if(($_SERVER['REQUEST_METHOD']??'GET')!=='GET'){http_response_code(405);echo '{"ok":false}';exit;}
try{
    require_once '/var/www/u3728035/data/wedding-private/backend/src/live-design.php';
    \Wedding\json(['ok'=>true,'state'=>\Wedding\designRead(\Wedding\db())]);
}catch(Throwable $e){http_response_code(503);echo '{"ok":false}';}
