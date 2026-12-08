import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { COMMERCE_ENDPOINTS } from '@/config/commerce';

import { AuthForm } from '@/components/storefront/auth-form';
import { PasswordField } from '@/components/storefront/password-field';
import { StaggerItem } from '@/components/storefront/stagger';
import { SubmitButton } from '@/components/storefront/submit-button';
import { TextField } from '@/components/storefront/text-field';

type ResetPasswordPageProps = {
    token?: string;
    email?: string;
};

export default function ResetPasswordPage({ token = '', email = '' }: ResetPasswordPageProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(COMMERCE_ENDPOINTS.resetPassword, {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Reset password - Mobile Bazar" />

            <AuthForm title="Set a new password" subtitle="Choose a password you have not used before." onSubmit={submit}>
                <StaggerItem>
                    <TextField
                        id="email"
                        label="Email"
                        type="email"
                        autoComplete="email"
                        readOnly
                        value={data.email}
                        error={errors.email}
                        onChange={(e) => setData('email', e.target.value)}
                    />
                </StaggerItem>
                <StaggerItem>
                    <PasswordField
                        id="password"
                        label="New password"
                        autoComplete="new-password"
                        autoFocus
                        required
                        hint="At least 8 characters"
                        value={data.password}
                        error={errors.password}
                        onChange={(e) => setData('password', e.target.value)}
                    />
                </StaggerItem>
                <StaggerItem>
                    <PasswordField
                        id="password_confirmation"
                        label="Confirm new password"
                        autoComplete="new-password"
                        required
                        value={data.password_confirmation}
                        error={errors.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                    />
                </StaggerItem>

                <StaggerItem>
                    <SubmitButton processing={processing}>Reset password</SubmitButton>
                </StaggerItem>
            </AuthForm>
        </>
    );
}
