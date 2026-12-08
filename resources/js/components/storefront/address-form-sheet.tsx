import { useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import type { FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { COMMERCE_ENDPOINTS } from '@/config/commerce';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import type { Address, AddressType } from '@/types/commerce';

import { TextField } from './text-field';

type AddressFormData = {
    name: string;
    phone: string;
    line1: string;
    line2: string;
    landmark: string;
    city: string;
    state: string;
    pincode: string;
    type: AddressType;
    is_default: boolean;
};

type AddressFormProps = {
    address?: Address | null;
    onDone: () => void;
};

const digits = (value: string) => value.replace(/\D/g, '');

function AddressForm({ address, onDone }: AddressFormProps) {
    const form = useForm<AddressFormData>({
        name: address?.name ?? '',
        phone: address?.phone ?? '',
        line1: address?.line1 ?? '',
        line2: address?.line2 ?? '',
        landmark: address?.landmark ?? '',
        city: address?.city ?? '',
        state: address?.state ?? 'West Bengal',
        pincode: address?.pincode ?? '',
        type: address?.type ?? 'home',
        is_default: address?.isDefault ?? false,
    });
    const { data, setData, errors, processing } = form;

    const submit = (e: FormEvent) => {
        e.preventDefault();

        const options = { preserveScroll: true, onSuccess: onDone };
        if (address) form.put(`${COMMERCE_ENDPOINTS.addresses}/${address.id}`, options);
        else form.post(COMMERCE_ENDPOINTS.addresses, options);
    };

    return (
        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
                <TextField id="addr-name" label="Full name" autoComplete="name" required value={data.name} error={errors.name} onChange={(e) => setData('name', e.target.value)} />
                <TextField
                    id="addr-phone"
                    label="Mobile number"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    required
                    value={data.phone}
                    error={errors.phone}
                    onChange={(e) => setData('phone', digits(e.target.value))}
                />
                <TextField id="addr-line1" label="House / flat / building" autoComplete="address-line1" required value={data.line1} error={errors.line1} onChange={(e) => setData('line1', e.target.value)} />
                <TextField id="addr-line2" label="Street / area (optional)" autoComplete="address-line2" value={data.line2} error={errors.line2} onChange={(e) => setData('line2', e.target.value)} />
                <TextField id="addr-landmark" label="Landmark (optional)" value={data.landmark} error={errors.landmark} onChange={(e) => setData('landmark', e.target.value)} />

                <div className="grid grid-cols-2 gap-3">
                    <TextField id="addr-pincode" label="Pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} pattern="[0-9]{6}" required value={data.pincode} error={errors.pincode} onChange={(e) => setData('pincode', digits(e.target.value))} />
                    <TextField id="addr-city" label="City" autoComplete="address-level2" required value={data.city} error={errors.city} onChange={(e) => setData('city', e.target.value)} />
                </div>
                <TextField id="addr-state" label="State" autoComplete="address-level1" required value={data.state} error={errors.state} onChange={(e) => setData('state', e.target.value)} />

                <div>
                    <p className="mb-2 text-sm font-medium">Address type</p>
                    <div className="flex gap-2">
                        {(['home', 'work', 'other'] as AddressType[]).map((type) => (
                            <Button
                                key={type}
                                type="button"
                                size="sm"
                                variant={data.type === type ? 'default' : 'outline'}
                                aria-pressed={data.type === type}
                                onClick={() => setData('type', type)}
                                className="rounded-full capitalize"
                            >
                                {type}
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Checkbox
                        id="addr-default"
                        checked={data.is_default}
                        onCheckedChange={(checked) => setData('is_default', checked === true)}
                    />
                    <Label htmlFor="addr-default" className="font-normal">
                        Make this my default address
                    </Label>
                </div>
            </div>

            <div className="border-t p-4">
                <Button type="submit" disabled={processing} className="h-12 w-full rounded-full text-base">
                    {processing && <Loader2 className="size-4 animate-spin" />}
                    Save address
                </Button>
            </div>
        </form>
    );
}

type AddressFormSheetProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Pass an address to edit it, leave empty to add a new one. */
    address?: Address | null;
};

/** Add / edit address. Slides up on phones, in from the right on desktop. */
export function AddressFormSheet({ open, onOpenChange, address }: AddressFormSheetProps) {
    const isDesktop = useMediaQuery('(min-width: 1024px)');

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side={isDesktop ? 'right' : 'bottom'}
                className={cn('flex flex-col gap-0 p-0', isDesktop ? 'w-full sm:max-w-md' : 'max-h-[92svh] rounded-t-3xl')}
            >
                {!isDesktop && <div className="bg-muted-foreground/30 mx-auto mt-2.5 h-1 w-10 rounded-full" />}
                <SheetHeader className="border-b p-4 text-left">
                    <SheetTitle>{address ? 'Edit address' : 'Add new address'}</SheetTitle>
                    <SheetDescription>Where should we deliver your order?</SheetDescription>
                </SheetHeader>
                <AddressForm address={address} onDone={() => onOpenChange(false)} />
            </SheetContent>
        </Sheet>
    );
}