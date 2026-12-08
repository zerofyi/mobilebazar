import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { COMMERCE_ENDPOINTS } from '@/config/commerce';

import { AuthForm } from '@/components/storefront/auth-form';
import { StaggerItem } from '@/components/storefront/stagger';
import { SubmitButton } from '@/components/storefront/submit-button';
import { TextField } from '@/components/storefront/text-field';

type ForgotPasswordPageProps = { status?: string };

export default function ForgotPasswordPage({ status }: ForgotPasswordPageProps) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(COMMERCE_ENDPOINTS.forgotPassword);
    };

    return (
        <>
            <Head title="Forgot password - Mobile Bazar" />

            <AuthForm
                title="Forgot your password?"
                subtitle="Enter your email and we will send you a link to set a new one."
                status={status}
                onSubmit={submit}
                footer={
                    <Link href={COMMERCE_ENDPOINTS.login} className="text-primary font-medium">
                        Back to log in
                    </Link>
                }
            >
                <StaggerItem>
                    <TextField
                        id="email"
                        label="Email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        autoFocus
                        required
                        placeholder="you@example.com"
                        value={data.email}
                        error={errors.email}
                        onChange={(e) => setData('email', e.target.value)}
                    />
                </StaggerItem>

                <StaggerItem>
                    <SubmitButton processing={processing}>Send reset link</SubmitButton>
                </StaggerItem>
            </AuthForm>
        </>
    );
}
