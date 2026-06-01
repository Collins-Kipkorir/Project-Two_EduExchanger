<?php
// ============================================================
// CORS Middleware — include at the top of every API entry point
// ============================================================
// Allow requests from the Vite dev server (and production origin later)
header("Access-Control-Allow-Origin: http://localhost:5173");
// Permit cookies / Authorization headers in cross-origin requests
header("Access-Control-Allow-Credentials: true");
// Whitelist HTTP verbs the API accepts
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, PUT, DELETE");
// Whitelist headers the client may send (ngrok-skip-browser-warning
// bypasses the ngrok interstitial page)
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, ngrok-skip-browser-warning");
// Cache preflight response for 1 hour (fewer OPTIONS round-trips)
header("Access-Control-Max-Age: 3600");

// Intercept OPTIONS preflight — return 200 and stop immediately
// so the actual PHP script body never executes for preflights.
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}
