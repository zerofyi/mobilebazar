import { Pencil, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Address } from '@/types/commerce';

/** Just the address text. Reused in checkout and order details. */
export function AddressDetails({ address }: { address: Address }) {
    const line = [address.line1, address.line2, address.landmark].filter(Boolean).join(', ');

    return (
        <div className="min-w-0 text-sm">
            <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{address.name}</span>
                <Badge variant="secondary" className="rounded-full text-[10px] capitalize">
                    {address.type}
                </Badge>
                {address.isDefault && <Badge className="rounded-full text-[10px]">Default</Badge>}
            </div>
            <p className="text-muted-foreground mt-1 leading-snug">
                {line}, {address.city}, {address.state} - {address.pincode}
            </p>
            <p className="text-muted-foreground mt-1">Phone: {address.phone}</p>
        </div>
    );
}

type AddressCardProps = {
    address: Address;
    onEdit: (address: Address) => void;
    onDelete: (address: Address) => void;
    onSetDefault: (address: Address) => void;
};

/** Address with Edit / Delete / Set default buttons (account addresses page). */
export function AddressCard({ address, onEdit, onDelete, onSetDefault }: AddressCardProps) {
    return (
        <Card className="gap-3 rounded-2xl p-4 shadow-none">
            <AddressDetails address={address} />
            <div className="flex flex-wrap items-center gap-2 border-t pt-3">
                <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => onEdit(address)}>
                    <Pencil className="size-3.5" />
                    Edit
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive rounded-full"
                    onClick={() => onDelete(address)}
                >
                    <Trash2 className="size-3.5" />
                    Delete
                </Button>
                {!address.isDefault && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-primary ml-auto rounded-full"
                        onClick={() => onSetDefault(address)}
                    >
                        Make default
                    </Button>
                )}
            </div>
        </Card>
    );
}