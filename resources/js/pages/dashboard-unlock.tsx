import { Head, Link, useForm } from '@inertiajs/react';
import { Lock, ShieldAlert } from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import store from '@/routes/store';

type DashboardUnlockProps = {
    store: { name: string; code: string };
};

/**
 * Gate for the secure profit dashboard. The server renders this page
 * (with NO numbers) until the user enters the 4-digit profit PIN;
 * the grant lasts 30 minutes.
 */
export default function DashboardUnlock({ store: storeInfo }: DashboardUnlockProps) {
    const { data, setData, post, processing, errors } = useForm({ pin: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/store/dashboard/profits/unlock');
    };

    return (
        <>
            <Head title="Profit dashboard locked" />
            <div className="flex flex-1 items-center justify-center p-4">
                <Card className="w-full max-w-sm shadow-sm">
                    <CardHeader className="items-center text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <Lock className="size-6" />
                        </span>
                        <CardTitle className="mt-2 text-lg">Profit dashboard is locked</CardTitle>
                        <CardDescription>
                            Margins for {storeInfo.name} are private. Enter the 4-digit PIN to view
                            them — the unlock lasts 30 minutes.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="pin">4-digit PIN</Label>
                                <Input
                                    id="pin"
                                    type="password"
                                    inputMode="numeric"
                                    autoComplete="off"
                                    autoFocus
                                    required
                                    maxLength={4}
                                    pattern="[0-9]{4}"
                                    className="text-center text-lg tracking-[0.5em]"
                                    value={data.pin}
                                    onChange={(e) =>
                                        setData('pin', e.target.value.replace(/[^0-9]/g, ''))
                                    }
                                />
                                <InputError message={errors.pin} />
                            </div>

                            <Button type="submit" className="w-full" disabled={processing}>
                                <ShieldAlert className="size-4" />
                                Unlock profit dashboard
                            </Button>

                            <p className="text-center text-sm">
                                <Link href="/store/dashboard" className="text-primary font-medium">
                                    Back to the regular dashboard
                                </Link>
                            </p>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

DashboardUnlock.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: store.dashboard.url() }],
};
