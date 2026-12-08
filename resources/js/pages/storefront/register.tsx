import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { COMMERCE_ENDPOINTS } from '@/config/commerce';

import { AuthForm } from '@/components/storefront/auth-form';
import { PasswordField } from '@/components/storefront/password-field';
import { StaggerItem } from '@/components/storefront/stagger';
import { SubmitButton } from '@/components/storefront/submit-button';
import { TextField } from '@/components/storefront/text-field';

export default function RegisterPage() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        mobile: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(COMMERCE_ENDPOINTS.register, {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Sign up - Mobile Bazar" />

            <AuthForm
                title="Create your account"
                subtitle="Save your wishlist, track orders and get exclusive offers."
                onSubmit={submit}
                footer={
                    <>
                        Already have an account?{' '}
                        <Link href={COMMERCE_ENDPOINTS.login} className="text-primary font-medium">
                            Log in
                        </Link>
                    </>
                }
            >
                <StaggerItem>
                    <TextField
                        id="name"
                        label="Full name"
                        autoComplete="name"
                        autoFocus
                        required
                        value={data.name}
                        error={errors.name}
                        onChange={(e) => setData('name', e.target.value)}
                    />
                </StaggerItem>
                <StaggerItem>
                    <TextField
                        id="mobile"
                        label="Mobile number"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={10}
                        pattern="[0-9]{10}"
                        required
                        value={data.mobile}
                        error={errors.mobile}
                        onChange={(e) => setData('mobile', e.target.value.replace(/\D/g, ''))}
                    />
                </StaggerItem>
                <StaggerItem>
                    <TextField
                        id="email"
                        label="Email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        placeholder="you@example.com"
                        value={data.email}
                        error={errors.email}
                        onChange={(e) => setData('email', e.target.value)}
                    />
                </StaggerItem>
                <StaggerItem>
                    <PasswordField
                        id="password"
                        label="Password"
                        autoComplete="new-password"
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
                        label="Confirm password"
                        autoComplete="new-password"
                        required
                        value={data.password_confirmation}
                        error={errors.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                    />
                </StaggerItem>

                <StaggerItem>
                    <SubmitButton processing={processing}>Create account</SubmitButton>
                </StaggerItem>

                <StaggerItem>
                    <p className="text-muted-foreground text-center text-xs">
                        By signing up you agree to our{' '}
                        <Link href="/policies/terms" className="text-foreground underline underline-offset-2">
                            Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link href="/policies/privacy" className="text-foreground underline underline-offset-2">
                            Privacy Policy
                        </Link>
                        .
                    </p>
                </StaggerItem>
            </AuthForm>
        </>
    );
}
