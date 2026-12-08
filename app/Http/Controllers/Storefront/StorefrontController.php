<?php

declare(strict_types=1);

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Services\Storefront\ShopperContext;
use App\Services\Storefront\StorefrontData;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Base for storefront controllers: every page gets the shared shopper
 * props (cart badge count, signed-in shopper, public support contact)
 * merged under its own props.
 */
abstract class StorefrontController extends Controller
{
    public function __construct(
        protected readonly StorefrontData $data,
        protected readonly ShopperContext $context,
    ) {}

    protected function render(Request $request, string $page, array $props = []): Response
    {
        return Inertia::render($page, array_merge(
            $this->context->commonProps($request),
            $props,
        ));
    }
}
