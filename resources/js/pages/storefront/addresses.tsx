import { Head } from '@inertiajs/react';
import { MapPin, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useAccountActions } from '@/hooks/use-account-actions';
import type { Address } from '@/types/commerce';

import { AddressCard } from '@/components/storefront/address-card';
import { AddressFormSheet } from '@/components/storefront/address-form-sheet';
import { AnimatedItem, AnimatedList } from '@/components/storefront/animated-list';
import { ConfirmDialog } from '@/components/storefront/confirm-dialog';
import { EmptyState } from '@/components/storefront/empty-state';
import { FocusPageShell } from '@/components/storefront/focus-page-shell';
import { PageAction } from '@/components/storefront/page-action';
import { PageHeading } from '@/components/storefront/page-heading';

type AddressesPageProps = { addresses?: Address[] };

export default function AddressesPage({ addresses = [] }: AddressesPageProps) {
    const { deleteAddress, setDefaultAddress } = useAccountActions();

    const [list, setList] = useState<Address[]>(addresses);
    const [editing, setEditing] = useState<Address | null>(null);
    const [sheetOpen, setSheetOpen] = useState(false);
    const [deleting, setDeleting] = useState<Address | null>(null);

    useEffect(() => setList(addresses), [addresses]);

    const openAdd = () => {
        setEditing(null);
        setSheetOpen(true);
    };

    const openEdit = (address: Address) => {
        setEditing(address);
        setSheetOpen(true);
    };

    const makeDefault = (address: Address) => {
        setList((prev) => prev.map((a) => ({ ...a, isDefault: a.id === address.id })));
        setDefaultAddress(address.id);
    };

    const confirmDelete = () => {
        if (!deleting) return;
        setList((prev) => prev.filter((a) => a.id !== deleting.id));
        deleteAddress(deleting.id);
        setDeleting(null);
    };

    return (
        <FocusPageShell
            title="Saved addresses"
            backHref="/account"
            actions={<PageAction mode="icon" label="Add new address" ariaLabel="Add new address" icon={Plus} onClick={openAdd} />}
        >
            <Head title="Saved addresses - Mobile Bazar" />

            <div className="flex flex-col gap-5">
                <PageHeading
                    title="Saved addresses"
                    desktopOnly
                    actions={<PageAction label="Add new" icon={Plus} onClick={openAdd} />}
                />

                {list.length > 0 ? (
                    // a new address fades in, a deleted one fades out and the rest slide up
                    <AnimatedList className="grid gap-3 md:grid-cols-2 md:gap-4">
                        {list.map((address) => (
                            <AnimatedItem key={address.id}>
                                <AddressCard
                                    address={address}
                                    onEdit={openEdit}
                                    onDelete={setDeleting}
                                    onSetDefault={makeDefault}
                                />
                            </AnimatedItem>
                        ))}
                    </AnimatedList>
                ) : (
                    <EmptyState
                        icon={MapPin}
                        title="No saved addresses"
                        description="Add an address so checkout is faster next time."
                        action={{ label: 'Add address', onAction: () => setSheetOpen(true) }}
                    />
                )}
            </div>

            <AddressFormSheet open={sheetOpen} onOpenChange={setSheetOpen} address={editing} />

            <ConfirmDialog
                open={!!deleting}
                onOpenChange={(open) => !open && setDeleting(null)}
                title="Delete this address?"
                description={
                    deleting ? `${deleting.line1}, ${deleting.city} will be removed from your saved addresses.` : ''
                }
                confirmLabel="Delete"
                cancelLabel="Keep it"
                onConfirm={confirmDelete}
                destructive
            />
        </FocusPageShell>
    );
}
