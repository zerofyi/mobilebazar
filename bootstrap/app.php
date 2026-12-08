<?php

use App\Http\Middleware\AuthCheckMiddleware;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RoleRedirect;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            // AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'check'            => AuthCheckMiddleware::class,
            'role.redirect'    => RoleRedirect::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Storefront error page (ported design): shoppers and auth
        // screens get the designed error page in production. The ERP
        // surfaces (/app, /store, /admin, dashboard, settings) keep
        // their existing error behaviour.
        $exceptions->respond(function (\Symfony\Component\HttpFoundation\Response $response, Throwable $exception, Request $request) {
            $status = $response->getStatusCode();

            $isErpSurface = $request->is('app/*')
                || $request->is('store/*')
                || $request->is('admin/*')
                || $request->is('dashboard')
                || $request->is('settings/*');

            if (! app()->environment(['local', 'testing'])
                && ! $isErpSurface
                && ! $request->expectsJson()
                && in_array($status, [403, 404, 419, 500, 503], true)) {
                return \Inertia\Inertia::render('storefront/error', ['status' => $status])
                    ->toResponse($request)
                    ->setStatusCode($status);
            }

            return $response;
        });
    })->create();
