<?php

use App\Http\Controllers\Api\V1\AuctionController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\MarketplaceController;
use App\Http\Controllers\Api\V1\OrganisationController;
use App\Http\Controllers\Api\V1\PaymentController;
use App\Http\Controllers\Api\V1\PublicContentController;
use App\Http\Controllers\Api\V1\TournamentController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Auth
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Public Content & Stats
    Route::get('/stats', [PublicContentController::class, 'stats']);
    Route::get('/faqs', [PublicContentController::class, 'faqs']);
    Route::post('/inquiries', [PublicContentController::class, 'submitInquiry']);
    Route::get('/play-sessions', [PublicContentController::class, 'playSessions']);
    Route::get('/academies', [PublicContentController::class, 'academies']);
    Route::get('/venues', [PublicContentController::class, 'venues']);
    Route::post('/venues/{id}/book', [PublicContentController::class, 'bookVenue']);
    Route::get('/certificates/{code}/pdf', [PublicContentController::class, 'certificatePdf']);

    // Organisations
    Route::get('/organisations', [OrganisationController::class, 'index']);
    Route::get('/organisations/{slug}', [OrganisationController::class, 'show']);

    // Tournaments
    Route::get('/tournaments', [TournamentController::class, 'index']);
    Route::get('/tournaments/{slug}', [TournamentController::class, 'show']);
    Route::post('/tournaments/{slug}/register', [TournamentController::class, 'register']);

    // Crew Marketplace
    Route::get('/marketplace/crew', [MarketplaceController::class, 'index']);
    Route::post('/marketplace/join', [MarketplaceController::class, 'join']);

    // Auctions (public read + player registration)
    Route::get('/auctions', [AuctionController::class, 'index']);
    Route::get('/auctions/{slug}', [AuctionController::class, 'show']);
    Route::post('/auctions/{slug}/players/register', [AuctionController::class, 'registerPlayer']);

    // Razorpay Payments & Webhook
    Route::get('/payments/config', [PaymentController::class, 'config']);
    Route::post('/payments/razorpay/order', [PaymentController::class, 'createOrder']);
    Route::post('/payments/razorpay/verify', [PaymentController::class, 'verify']);
    Route::post('/webhooks/razorpay', [PaymentController::class, 'webhook']);

    // Authenticated routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::get('/dashboard', [TournamentController::class, 'myDashboard']);
        Route::post('/organisations', [OrganisationController::class, 'store']);
        Route::post('/organisations/{slug}/follow', [OrganisationController::class, 'follow']);

        Route::post('/tournaments', [TournamentController::class, 'store']);
        Route::post('/tournaments/{slug}/draws', [TournamentController::class, 'generateDraws']);
        Route::patch('/matches/{matchId}/score', [TournamentController::class, 'updateScore']);

        Route::post('/marketplace/crew/{id}/book', [MarketplaceController::class, 'book']);

        // Auctions (organizer, auctioneer, team owner)
        Route::post('/auctions', [AuctionController::class, 'store']);
        Route::post('/auctions/{id}/bid', [AuctionController::class, 'bid']);
        Route::post('/auctions/{id}/next-player', [AuctionController::class, 'nextPlayer']);
        Route::post('/auctions/{id}/sold', [AuctionController::class, 'sold']);
        Route::post('/auctions/{id}/unsold', [AuctionController::class, 'unsold']);
        Route::post('/auctions/{id}/undo', [AuctionController::class, 'undo']);
        Route::post('/auctions/{id}/toggle-pause', [AuctionController::class, 'togglePause']);
        Route::post('/auctions/{id}/import-to-tournament', [AuctionController::class, 'importToTournament']);
    });
});
