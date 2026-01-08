<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'app' => 'ShopyFlow Marketing Automation',
        'version' => '1.0.0',
        'status' => 'running',
    ]);
});
