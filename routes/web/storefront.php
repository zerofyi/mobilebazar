<?php

declare(strict_types=1);

use App\Http\Controllers\Settings\SecurityController;
use App\Http\Controllers\Storefront\AccountController;
use App\Http\Controllers\Storefront\CartController;
use App\Http\Controllers\Storefront\CatalogController;
use App\Http\Controllers\Storefront\CheckoutController;
use App\Http\Controllers\Storefront\HomeController;
use App\Http\Controllers\Storefront\OrderController;
use App\Http\Controllers\Storefront\PageController;
use App\Http\Controllers\Storefront\ReviewController;
use App\Http\Controllers\Storefront\StoreDirectoryController;
use App\Http\Controllers\Storefront\WishlistController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Storefront (public shop)
|--------------------------------------------------------------------------
| The customer-facing shop. Public catalog/cart routes first, then the
| signed-in group (checkout, orders, account). URL shapes follow the
| storefront design; everything else follows this app's conventions.
| Nothing here touches the ERP groups (/app, /store, /admin).
*/

// Catalog + content (public)
Route::get('/products', [CatalogController::class, 'products'])->name('storefront.products');
Route::get('/search', [CatalogController::class, 'search'])->name('storefront.search');
Route::get('/search/suggest', [CatalogController::class, 'suggest'])->name('storefront.suggest');
Route::get('/p/{id}', [CatalogController::class, 'show'])->whereNumber('id')->name('storefront.product');
Route::get('/products/{id}/reviews', [CatalogController::class, 'reviews'])->whereNumber('id')->name('storefront.reviews');
Route::get('/categories', [CatalogController::class, 'categories'])->name('storefront.categories');
Route::get('/brands', [CatalogController::class, 'brands'])->name('storefront.brands');
Route::get('/stores', [StoreDirectoryController::class, 'index'])->name('storefront.stores');
Route::get('/stores/{slug}', [StoreDirectoryController::class, 'show'])->name('storefront.store');
Route::get('/about', [PageController::class, 'about'])->name('storefront.about');
Route::get('/support', [PageController::class, 'support'])->name('storefront.support');
Route::get('/policies', [PageController::class, 'policies'])->name('storefront.policies');
Route::get('/policies/{slug}', [PageController::class, 'policy'])->name('storefront.policy');
Route::get('/payment-failed', [PageController::class, 'paymentFailed'])->name('storefront.payment-failed');
Route::get('/homepage', fn () => redirect('/'));

// Cart (guests welcome — session cart)
Route::get('/cart', [CartController::class, 'show'])->name('storefront.cart');
Route::post('/cart', [CartController::class, 'store'])->middleware('throttle:60,1')->name('storefront.cart.add');
Route::patch('/cart/{item}', [CartController::class, 'update'])->whereNumber('item')->name('storefront.cart.update');
Route::delete('/cart/{item}', [CartController::class, 'destroy'])->whereNumber('item')->name('storefront.cart.remove');

// Track an order without an account (order number + phone on the order)
Route::get('/track-order', [OrderController::class, 'trackForm'])->name('storefront.track');
Route::post('/track-order', [OrderController::class, 'track'])->middleware('throttle:10,1')->name('storefront.track.lookup');

// Signed-in shopper area
Route::middleware(['auth'])->group(function () {
    Route::get('/welcome', [PageController::class, 'welcome'])->name('storefront.welcome');

    // Wishlist
    Route::get('/wishlist', [WishlistController::class, 'show'])->name('storefront.wishlist');
    Route::post('/wishlist', [WishlistController::class, 'store'])->name('storefront.wishlist.add');
    Route::delete('/wishlist/{product}', [WishlistController::class, 'destroy'])->whereNumber('product')->name('storefront.wishlist.remove');

    // Checkout + orders
    Route::post('/checkout/buy-now', [CheckoutController::class, 'buyNow'])->middleware('throttle:30,1')->name('storefront.buy-now');
    Route::get('/checkout', [CheckoutController::class, 'show'])->name('storefront.checkout');
    Route::post('/checkout', [CheckoutController::class, 'place'])->middleware('throttle:10,1')->name('storefront.checkout.place');
    Route::get('/checkout/success', [CheckoutController::class, 'success'])->name('storefront.checkout.success');

    Route::get('/orders', [OrderController::class, 'index'])->name('storefront.orders');
    Route::get('/orders/{id}', [OrderController::class, 'show'])->whereNumber('id')->name('storefront.order');
    Route::post('/orders/{id}/cancel', [OrderController::class, 'cancel'])->whereNumber('id')->name('storefront.order.cancel');
    Route::get('/orders/{id}/return', [OrderController::class, 'returnForm'])->whereNumber('id')->name('storefront.order.return');
    Route::post('/orders/{id}/return', [OrderController::class, 'storeReturn'])->whereNumber('id')->name('storefront.order.return.store');

    Route::post('/products/{id}/reviews', [ReviewController::class, 'store'])->whereNumber('id')->middleware('throttle:5,1')->name('storefront.review.store');

    // Account
    Route::get('/account', [AccountController::class, 'hub'])->name('storefront.account');
    Route::get('/account/profile', [AccountController::class, 'profile'])->name('storefront.profile');
    Route::patch('/account/profile', [AccountController::class, 'updateProfile'])->name('storefront.profile.update');
    // Same handler the ERP settings screen uses — one password flow.
    Route::put('/account/password', [SecurityController::class, 'update'])->name('storefront.password.update');
    Route::get('/account/settings', [AccountController::class, 'settings'])->name('storefront.settings');
    Route::patch('/account/settings', [AccountController::class, 'updateSettings'])->name('storefront.settings.update');
    Route::get('/account/addresses', [AccountController::class, 'addresses'])->name('storefront.addresses');
    Route::post('/account/addresses', [AccountController::class, 'storeAddress'])->name('storefront.addresses.store');
    Route::put('/account/addresses/{id}', [AccountController::class, 'updateAddress'])->whereNumber('id')->name('storefront.addresses.update');
    Route::delete('/account/addresses/{id}', [AccountController::class, 'destroyAddress'])->whereNumber('id')->name('storefront.addresses.destroy');
    Route::patch('/account/addresses/{id}/default', [AccountController::class, 'defaultAddress'])->whereNumber('id')->name('storefront.addresses.default');
    Route::get('/account/notifications', [AccountController::class, 'notifications'])->name('storefront.notifications');
    Route::post('/account/notifications/read-all', [AccountController::class, 'readAllNotifications'])->name('storefront.notifications.read-all');
    Route::post('/account/notifications/{id}/read', [AccountController::class, 'readNotification'])->name('storefront.notifications.read');

    // Top-level aliases the design's menus link to
    Route::get('/profile', fn () => redirect('/account/profile'));
    Route::get('/addresses', fn () => redirect('/account/addresses'));
    Route::get('/notifications', fn () => redirect('/account/notifications'));
});
