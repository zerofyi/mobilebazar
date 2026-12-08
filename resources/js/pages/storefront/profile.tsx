import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { ACCOUNT_ENDPOINTS } from '@/config/account';
import { useFlash } from '@/hooks/use-flash';
import type { Shopper } from '@/types/storefront';

import { FocusPageShell } from '@/components/storefront/focus-page-shell';
import { FormCard } from '@/components/storefront/form-card';
import { PageHeading } from '@/components/storefront/page-heading';
import { PasswordField } from '@/components/storefront/password-field';
import { Saved } from '@/components/storefront/saved-feedback';
import { SubmitButton } from '@/components/storefront/submit-button';
import { TextField } from '@/components/storefront/text-field';

type ProfilePageProps = { shopper?: Shopper | null };

export default function ProfilePage({ shopper }: ProfilePageProps) {
    const profile = useForm<{ name: string; phone: string; email: string }>({
        name: shopper?.name ?? '',
        phone: (shopper?.phone ?? '').replace(/\D/g, '').slice(-10),
        email: shopper?.email ?? '',
    });

    const password = useForm<{ current_password: string; password: string; password_confirmation: string }>({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const [profileSaved, flashProfile] = useFlash();
    const [passwordSaved, flashPassword] = useFlash();

    const saveProfile = (e: FormEvent) => {
        e.preventDefault();
        profile.patch(ACCOUNT_ENDPOINTS.profile, { preserveScroll: true, onSuccess: flashProfile });
    };

    const savePassword = (e: FormEvent) => {
        e.preventDefault();
        password.put(ACCOUNT_ENDPOINTS.password, {
            preserveScroll: true,
            onSuccess: () => {
                password.reset();
                flashPassword();
            },
        });
    };

    return (
        <FocusPageShell title="Edit profile" backHref="/account">
            <Head title="Edit profile - Mobile Bazar" />

            <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
                <PageHeading title="Edit profile" desktopOnly />

                <FormCard title="Personal details">
                    <form onSubmit={saveProfile} className="space-y-4">
                        <TextField
                            id="name"
                            label="Full name"
                            autoComplete="name"
                            required
                            value={profile.data.name}
                            error={profile.errors.name}
                            onChange={(e) => profile.setData('name', e.target.value)}
                        />
                        <TextField
                            id="phone"
                            label="Mobile number"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel-national"
                            maxLength={10}
                            pattern="[0-9]{10}"
                            required
                            value={profile.data.phone}
                            error={profile.errors.phone}
                            onChange={(e) => profile.setData('phone', e.target.value.replace(/\D/g, ''))}
                        />
                        <TextField
                            id="email"
                            label="Email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            required
                            value={profile.data.email}
                            error={profile.errors.email}
                            onChange={(e) => profile.setData('email', e.target.value)}
                        />

                        <SubmitButton processing={profile.processing}>Save changes</SubmitButton>
                        <Saved show={profileSaved} />
                    </form>
                </FormCard>

                <FormCard title="Change password">
                    <form onSubmit={savePassword} className="space-y-4">
                        <PasswordField
                            id="current_password"
                            label="Current password"
                            autoComplete="current-password"
                            required
                            value={password.data.current_password}
                            error={password.errors.current_password}
                            onChange={(e) => password.setData('current_password', e.target.value)}
                        />
                        <PasswordField
                            id="password"
                            label="New password"
                            autoComplete="new-password"
                            required
                            hint="At least 8 characters"
                            value={password.data.password}
                            error={password.errors.password}
                            onChange={(e) => password.setData('password', e.target.value)}
                        />
                        <PasswordField
                            id="password_confirmation"
                            label="Confirm new password"
                            autoComplete="new-password"
                            required
                            value={password.data.password_confirmation}
                            error={password.errors.password_confirmation}
                            onChange={(e) => password.setData('password_confirmation', e.target.value)}
                        />

                        <SubmitButton processing={password.processing} variant="outline">
                            Update password
                        </SubmitButton>
                        <Saved show={passwordSaved} />
                    </form>
                </FormCard>
            </div>
        </FocusPageShell>
    );
}
