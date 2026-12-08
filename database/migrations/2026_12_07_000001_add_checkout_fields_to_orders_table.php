<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Storefront checkout fields on orders.
 *
 * The orders table (2026_09_13_192000) has payment_status but never stored
 * HOW the customer chose to pay or receive the order. The storefront
 * checkout needs both to render order pages and the tracking timeline.
 * Guarded so it is safe on databases that already carry the columns.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('orders')) {
            return;
        }

        Schema::table('orders', function (Blueprint $table) {
            if (! Schema::hasColumn('orders', 'payment_method')) {
                // upi | card | cod | pay_at_store (see resources/js/types/commerce.ts)
                $table->string('payment_method', 30)->nullable()->after('payment_status');
            }
            if (! Schema::hasColumn('orders', 'delivery_method')) {
                // delivery | pickup
                $table->string('delivery_method', 30)->nullable()->after('payment_method');
            }
        });
    }

    public function down(): void
    {
        if (! Schema::hasTable('orders')) {
            return;
        }

        Schema::table('orders', function (Blueprint $table) {
            foreach (['payment_method', 'delivery_method'] as $column) {
                if (Schema::hasColumn('orders', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
