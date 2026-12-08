<?php

declare(strict_types=1);

namespace App\Http\Requests\Storefront;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'delivery_method' => ['required', Rule::in(['delivery', 'pickup'])],
            'address_id' => ['nullable', 'integer', Rule::requiredIf($this->input('delivery_method') === 'delivery')],
            'store_id' => ['nullable', 'integer', Rule::requiredIf($this->input('delivery_method') === 'pickup')],
            // No payment gateway is connected, so every method settles
            // offline (on delivery / at the store). 'card' is deliberately
            // not accepted until a gateway exists.
            'payment_method' => ['required', Rule::in(['upi', 'cod', 'pay_at_store'])],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            $method = $this->input('delivery_method');
            $payment = $this->input('payment_method');
            if ($method === 'delivery' && $payment === 'pay_at_store') {
                $validator->errors()->add('payment_method', 'Pay at store is only available for store pickup.');
            }
            if ($method === 'pickup' && $payment === 'cod') {
                $validator->errors()->add('payment_method', 'Cash on delivery is only available for home delivery.');
            }
        });
    }
}
