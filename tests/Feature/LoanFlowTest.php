<?php

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Loan;
use App\Models\LoanRepayment;
use App\Models\LoanSchedule;
use App\Models\Store;
use App\Models\User;
use App\Services\LoanService;
use Database\Seeders\AccountSeeder;
use Database\Seeders\LoanSettingsSeeder;
use Illuminate\Support\Facades\DB;

function loanFixtures(string $code = 'TST'): array
{
    $user = User::factory()->create();
    $store = Store::create(['code' => $code, 'name' => 'Test Store ' . $code, 'user_id' => $user->id]);
    $customer = Customer::create(['name' => 'Loan Customer', 'phone_primary' => '90000' . random_int(10000, 99999)]);
    $financer = \App\Models\Financer::create([
        'store_id'  => $store->id,
        'name'      => 'Test Financer ' . $code,
        'mobile'    => '98000' . random_int(10000, 99999),
        'is_active' => true,
    ]);
    $invoice = Invoice::create([
        'store_id'       => $store->id,
        'party_type'     => Customer::class,
        'party_id'       => $customer->id,
        'identity'       => 'INV' . $code . random_int(1000, 9999),
        'invoice_number' => 'INV-' . $code . '-' . random_int(1000, 9999),
        'invoice_date'   => today()->toDateString(),
        'grand_total'    => 10000.00,
        'paid_amount'    => 0.00,
        'due_amount'     => 10000.00,
    ]);

    return [$user, $store, $customer, $invoice, $financer];
}

function loanPayload(Customer $customer, Invoice $invoice, \App\Models\Financer $financer, array $over = []): array
{
    return array_merge([
        'borrower_type'     => Customer::class,
        'borrower_id'       => $customer->id,
        'invoice_id'        => $invoice->id,
        'financer_id'       => $financer->id,
        'principal_amount'  => 10000.00,
        'down_payment'      => 1000.00,
        'down_payment_mode' => 'cash',
        'interest_rate'     => null, // → store default 4%
        'tenure_months'     => 7,
        'processing_fee'    => null, // → store default 0
        'file_charge_mode'  => 'spread',
        'collection_slab'   => null,
        'disbursed_date'    => today()->toDateString(),
        'first_emi_date'    => null,
        'assigned_agent_id' => null,
        'notes'             => null,
        'guarantors'        => [],
        'customer'          => ['name' => $customer->name, 'phone_primary' => $customer->phone_primary],
        'address'           => [
            'village_or_area' => 'Test Village',
            'post_office'     => 'Test PO',
            'police_station'  => 'Test PS',
            'district'        => 'Test District',
            'state'           => 'West Bengal',
            'postal_code'     => '742123',
        ],
    ], $over);
}

beforeEach(function () {
    (new AccountSeeder)->run();
    (new LoanSettingsSeeder)->run();
});

it('disburses a loan with ssm-exact flat-interest math', function () {
    [$user, $store, $customer, $invoice, $financer] = loanFixtures('TST');

    $loan = app(LoanService::class)->createLoan($store, $user, loanPayload($customer, $invoice, $financer));

    // net 9000 → monthly interest 360 → total interest 2520 → payable 11520.
    expect($loan->loan_number)->toBe('LN-TST-000001')
        ->and((float) $loan->total_interest)->toBe(2520.00)
        ->and((float) $loan->total_payable)->toBe(11520.00)
        ->and((float) $loan->paid_amount)->toBe(0.00)
        ->and((float) $loan->balance_amount)->toBe(11520.00)
        ->and($loan->status)->toBe('active');

    // 11520 / 7 = 1645.714… → base EMI 1645.71, final absorbs remainder.
    $schedules = LoanSchedule::where('loan_id', $loan->id)->orderBy('installment_no')->get();
    expect($schedules)->toHaveCount(7)
        ->and((float) $schedules->sum('total_due'))->toBe(11520.00)
        ->and((float) $schedules->first()->total_due)->toBe(1645.71)
        ->and((float) $schedules->last()->total_due)->toBe(1645.74)
        ->and((float) $schedules->first()->interest_amount)->toBe(360.00);

    // The invoice itself is never mutated (decision D).
    expect((float) $invoice->fresh()->due_amount)->toBe(10000.00);

    // Disbursal journal is balanced: Dr 1060 9000 + Dr cash 1000 | Cr 1030 10000.
    $entryId = DB::table('journal_entries')->where('entry_number', 'JE-LN-' . $loan->loan_number)->value('id');
    expect($entryId)->not->toBeNull();
    $lines = DB::table('journal_lines')->where('journal_entry_id', $entryId)->get();
    expect((float) $lines->sum('debit_amount'))->toBe(10000.00)
        ->and((float) $lines->sum('credit_amount'))->toBe(10000.00);

    // Summary: loan given = 9000 financed; down payment hit cash_collected.
    $daily = DB::table('daily_summaries')->where('store_id', $store->id)->first();
    expect((float) $daily->total_loan_given)->toBe(9000.00)
        ->and((float) $daily->cash_collected)->toBe(1000.00)
        ->and((int) $daily->loans_count)->toBe(1);
});

it('is replay-safe: one active loan per invoice', function () {
    [$user, $store, $customer, $invoice, $financer] = loanFixtures('TS2');

    $svc = app(LoanService::class);
    $first = $svc->createLoan($store, $user, loanPayload($customer, $invoice, $financer));
    $second = $svc->createLoan($store, $user, loanPayload($customer, $invoice, $financer));

    expect($second->id)->toBe($first->id)
        ->and(Loan::where('invoice_id', $invoice->id)->count())->toBe(1);
});

it('collects EMIs interest-first and closes the loan naturally when paid in full', function () {
    [$user, $store, $customer, $invoice, $financer] = loanFixtures('TS3');

    $svc = app(LoanService::class);
    $loan = $svc->createLoan($store, $user, loanPayload($customer, $invoice, $financer));

    $first = LoanSchedule::where('loan_id', $loan->id)->orderBy('installment_no')->first();

    // Partial pay: 1000 against schedule (interest 360) → 360 interest, 640 principal.
    $rep = $svc->collectInstallment($store, $user, $first, [
        'amount' => 1000.00, 'payment_mode' => 'upi', 'txn_reference' => null, 'notes' => null,
    ]);
    expect((float) $rep->interest_component)->toBe(360.00)
        ->and((float) $rep->principal_component)->toBe(640.00)
        ->and($first->fresh()->status)->toBe('partial');

    // Repayment journal is balanced and receipt numbering is sequential.
    expect($rep->receipt_number)->toBe('LR-TS3-000002'); // 000001 was the down payment
    $entryId = DB::table('journal_entries')->where('entry_number', 'JE-LR-' . $rep->receipt_number)->value('id');
    $lines = DB::table('journal_lines')->where('journal_entry_id', $entryId)->get();
    expect((float) $lines->sum('debit_amount'))->toBe((float) $lines->sum('credit_amount'));

    // Pay everything off via settlement; loan closes with settled_at.
    $settle = $svc->settleLoan($store, $user, $loan->fresh(), 'cash', 'test settle');
    $loan = $loan->fresh();
    expect($loan->status)->toBe('closed')
        ->and($loan->settled_at)->not->toBeNull()
        ->and((float) $loan->balance_amount)->toBe(0.00)
        ->and(LoanSchedule::where('loan_id', $loan->id)->where('status', '!=', 'paid')->count())->toBe(0);
    expect(LoanRepayment::where('loan_id', $loan->id)->count())->toBe(3); // down + emi + settle
});

it('marks a loan defaulted with an outstanding snapshot', function () {
    [$user, $store, $customer, $invoice, $financer] = loanFixtures('TS4');

    $loan = app(LoanService::class)->createLoan($store, $user, loanPayload($customer, $invoice, $financer));

    $defaulted = app(LoanService::class)->markDefaulted($loan, $user);

    expect($defaulted->status)->toBe('defaulted')
        ->and($defaulted->defaulted_at)->not->toBeNull()
        ->and((float) $defaulted->outstanding_balance_at_default)->toBe(11520.00);

    // Distinct from settled / natural close.
    expect($defaulted->settled_at)->toBeNull()
        ->and(Loan::defaulted()->whereKey($loan->id)->exists())->toBeTrue()
        ->and(Loan::closedNaturally()->whereKey($loan->id)->exists())->toBeFalse();
});

it('books an upfront processing fee to cash and fee income', function () {
    [$user, $store, $customer, $invoice, $financer] = loanFixtures('TS5');

    $loan = app(LoanService::class)->createLoan($store, $user, loanPayload($customer, $invoice, $financer, [
        'processing_fee'   => 300.00,
        'file_charge_mode' => 'upfront',
    ]));

    // Fee is NOT financed: loan book = net 9000 only.
    $entryId = DB::table('journal_entries')->where('entry_number', 'JE-LN-' . $loan->loan_number)->value('id');
    $lines = DB::table('journal_lines')->where('journal_entry_id', $entryId)->get();
    expect((float) $lines->sum('debit_amount'))->toBe(10300.00)   // 9000 loan book + 1000 down + 300 fee
        ->and((float) $lines->sum('credit_amount'))->toBe(10300.00); // 10000 receivable + 300 fee income

    $daily = DB::table('daily_summaries')->where('store_id', $store->id)->first();
    expect((float) $daily->total_loan_given)->toBe(9000.00)
        ->and((float) $daily->cash_collected)->toBe(1300.00);
});

it('edits a pristine loan: reverses and reposts with the new terms', function () {
    [$user, $store, $customer, $invoice, $financer] = loanFixtures('TS6');

    $svc = app(LoanService::class);
    $loan = $svc->createLoan($store, $user, loanPayload($customer, $invoice, $financer, ['down_payment' => 0]));
    // 10000 net → 400/mo interest → 7 months → 2800 interest → 12800 payable.

    $updated = $svc->updateLoan($store, $user, $loan, array_merge(
        loanPayload($customer, $invoice, $financer, ['down_payment' => 0]),
        ['principal_amount' => 8000.00, 'tenure_months' => 5, 'notes' => 'corrected principal']
    ));
    // 8000 net → 320/mo → 5 months → 1600 interest → 9600 payable.

    expect($updated->loan_number)->toBe($loan->loan_number)
        ->and((float) $updated->total_interest)->toBe(1600.00)
        ->and((float) $updated->total_payable)->toBe(9600.00)
        ->and((float) $updated->balance_amount)->toBe(9600.00)
        ->and($updated->notes)->toBe('corrected principal');

    // Schedule regenerated from the new terms.
    $schedules = LoanSchedule::where('loan_id', $loan->id)->orderBy('installment_no')->get();
    expect($schedules)->toHaveCount(5)
        ->and((float) $schedules->sum('total_due'))->toBe(9600.00);

    // Original disbursal reversed; the repost carries a -E timestamp suffix.
    expect(DB::table('journal_entries')->where('entry_number', 'REV-JE-LN-' . $loan->loan_number)->exists())->toBeTrue();
    $repost = DB::table('journal_entries')
        ->where('entry_number', 'like', 'JE-LN-' . $loan->loan_number . '-E%')
        ->value('entry_number');
    expect($repost)->not->toBeNull();

    // Net ledger effect across the whole chain = the NEW terms (Dr 1060 8000).
    $loanBookId = DB::table('accounts')->where('code', '1060')->value('id');
    $entryIds = DB::table('journal_entries')->where('store_id', $store->id)->select('id');
    $net = DB::table('journal_lines')->where('account_id', $loanBookId)
        ->whereIn('journal_entry_id', $entryIds)
        ->selectRaw('COALESCE(SUM(debit_amount), 0) - COALESCE(SUM(credit_amount), 0) as net')
        ->value('net');
    expect((float) $net)->toBe(8000.00);

    // Summary nets to the new terms but still counts exactly one loan.
    $given = DB::table('daily_summaries')->where('store_id', $store->id)->sum('total_loan_given');
    $count = DB::table('daily_summaries')->where('store_id', $store->id)->sum('loans_count');
    expect((float) $given)->toBe(8000.00)
        ->and((int) $count)->toBe(1);

    // The invoice itself is never mutated.
    expect((float) $invoice->fresh()->due_amount)->toBe(10000.00);
});

it('deletes a pristine loan: reverses postings and removes all traces', function () {
    [$user, $store, $customer, $invoice, $financer] = loanFixtures('TS7');

    $svc = app(LoanService::class);
    $loan = $svc->createLoan($store, $user, loanPayload($customer, $invoice, $financer, ['down_payment' => 0]));

    $svc->deleteLoan($store, $user, $loan);

    expect(Loan::whereKey($loan->id)->exists())->toBeFalse()
        ->and(LoanSchedule::where('loan_id', $loan->id)->count())->toBe(0)
        ->and(DB::table('kyc_documents')->where('loan_id', $loan->id)->count())->toBe(0)
        ->and(DB::table('agreements')->where('loan_id', $loan->id)->count())->toBe(0);

    // Reversal posted; the net ledger effect of the whole chain is zero.
    expect(DB::table('journal_entries')->where('entry_number', 'REV-JE-LN-' . $loan->loan_number)->exists())->toBeTrue();
    $loanBookId = DB::table('accounts')->where('code', '1060')->value('id');
    $entryIds = DB::table('journal_entries')->where('store_id', $store->id)->select('id');
    $net = DB::table('journal_lines')->where('account_id', $loanBookId)
        ->whereIn('journal_entry_id', $entryIds)
        ->selectRaw('COALESCE(SUM(debit_amount), 0) - COALESCE(SUM(credit_amount), 0) as net')
        ->value('net');
    expect((float) $net)->toBe(0.00);

    // Summary nets back to zero.
    $given = DB::table('daily_summaries')->where('store_id', $store->id)->sum('total_loan_given');
    $count = DB::table('daily_summaries')->where('store_id', $store->id)->sum('loans_count');
    expect((float) $given)->toBe(0.00)
        ->and((int) $count)->toBe(0);

    // Invoice untouched; the customer profile (and its assets) survive.
    expect((float) $invoice->fresh()->due_amount)->toBe(10000.00)
        ->and(Customer::whereKey($customer->id)->exists())->toBeTrue();
});

it('refuses to edit or delete a loan once money has moved', function () {
    [$user, $store, $customer, $invoice, $financer] = loanFixtures('TS9');

    $svc = app(LoanService::class);
    // Default payload carries a 1000 down payment → a repayment row exists.
    $loan = $svc->createLoan($store, $user, loanPayload($customer, $invoice, $financer));

    expect(fn () => $svc->updateLoan($store, $user, $loan, ['principal_amount' => 9000.00]))
        ->toThrow(\Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException::class);
    expect(fn () => $svc->deleteLoan($store, $user, $loan))
        ->toThrow(\Symfony\Component\HttpKernel\Exception\UnprocessableEntityHttpException::class);

    // Nothing was half-applied.
    expect(Loan::whereKey($loan->id)->exists())->toBeTrue()
        ->and(LoanSchedule::where('loan_id', $loan->id)->count())->toBe(7);
});

it('rejects loan deletion with a wrong PIN and deletes with the right one', function () {
    [$user, $store, $customer, $invoice, $financer] = loanFixtures('TS8');
    $user->update(['mobile_verified_at' => now()]);
    config(['loans.delete_pin' => '1234']);

    $loan = app(LoanService::class)->createLoan($store, $user, loanPayload($customer, $invoice, $financer, ['down_payment' => 0]));

    // Wrong PIN → 422, loan survives.
    $this->actingAs($user)
        ->deleteJson(route('app.loans.destroy', $loan), ['delete_pin' => '0000'])
        ->assertStatus(422)
        ->assertJsonValidationErrors('delete_pin');
    expect(Loan::whereKey($loan->id)->exists())->toBeTrue();

    // Right PIN → redirect to index, loan gone.
    $this->actingAs($user)
        ->delete(route('app.loans.destroy', $loan), ['delete_pin' => '1234'])
        ->assertRedirect(route('app.loans.index'));
    expect(Loan::whereKey($loan->id)->exists())->toBeFalse();
});

it('fails closed when no delete PIN is configured', function () {
    [$user, $store, $customer, $invoice, $financer] = loanFixtures('TSA');
    $user->update(['mobile_verified_at' => now()]);
    config(['loans.delete_pin' => '']);

    $loan = app(LoanService::class)->createLoan($store, $user, loanPayload($customer, $invoice, $financer, ['down_payment' => 0]));

    $this->actingAs($user)
        ->deleteJson(route('app.loans.destroy', $loan), ['delete_pin' => '1234'])
        ->assertStatus(422)
        ->assertJsonValidationErrors('delete_pin');
    expect(Loan::whereKey($loan->id)->exists())->toBeTrue();
});
