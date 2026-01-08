<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyHubSpotWebhook
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $signature = $request->header('X-HubSpot-Signature');
        $webhookSecret = config('services.hubspot.webhook_secret');

        // Skip verification if no secret is configured (for development)
        if (!$webhookSecret) {
            return $next($request);
        }

        if (!$signature) {
            return response()->json(['error' => 'Missing signature'], 400);
        }

        $requestBody = $request->getContent();
        $expectedSignature = hash_hmac('sha256', $requestBody, $webhookSecret);

        if (!hash_equals($expectedSignature, $signature)) {
            return response()->json(['error' => 'Invalid signature'], 400);
        }

        return $next($request);
    }
}
