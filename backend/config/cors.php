<?php

return [

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    // ตอน dev ใช้ Vite proxy จึงไม่ติด CORS; ตอน deploy แยกโดเมนให้ตั้ง FRONTEND_URL
    'allowed_origins' => array_filter(explode(',', env('FRONTEND_URL', 'http://localhost:5173'))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    // ใช้ Bearer token ไม่ใช้ cookie
    'supports_credentials' => false,

];
