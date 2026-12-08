import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { COMMERCE_ENDPOINTS } from '@/config/commerce';

import { AuthForm } from '@/components/storefront/auth-form';
import { PasswordField } from '@/components/storefront/password-field';
import { StaggerItem } from '@/components/storefront/stagger';
import { SubmitButton } from '@/components/storefront/submit-button';
import { TextField } from '@/components/storefront/text-field';

type LoginPageProps = {
    status?: string;
    canResetPassword?: boolean;
};

export default function LoginPage({ status, canResetPassword = true }: LoginPageProps) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post(COMMERCE_ENDPOINTS.login, { onFinish: () => reset('password') });
    };

    return (
        <>
            <Head title="Log in - Mobile Bazar" />

            <AuthForm
                title="Welcome back"
                subtitle="Log in to track orders and checkout faster."
                status={status}
                onSubmit={submit}
                footer={
                    <>
                        New to Mobile Bazar?{' '}
                        <Link href={COMMERCE_ENDPOINTS.register} className="text-primary font-medium">
                            Create an account
                        </Link>
                    </>
                }
            >
                <StaggerItem>
                    <TextField
                        id="email"
                        label="Email or mobile number"
                        type="text"
                        inputMode="email"
                        autoComplete="username"
                        autoFocus
                        required
                        placeholder="you@example.com or 98765 43210"
                        value={data.email}
                        error={errors.email}
                        onChange={(e) => setData('email', e.target.value)}
                    />
                </StaggerItem>

                <StaggerItem>
                    <PasswordField
                        id="password"
                        label="Password"
                        autoComplete="current-password"
                        required
                        placeholder="Enter your password"
                        value={data.password}
                        error={errors.password}
                        onChange={(e) => setData('password', e.target.value)}
                        labelAction={
                            canResetPassword ? (
                                <Link href={COMMERCE_ENDPOINTS.forgotPassword} className="text-primary text-xs font-medium">
                                    Forgot password?
                                </Link>
                            ) : undefined
                        }
                    />
                </StaggerItem>

                <StaggerItem className="flex items-center gap-2">
                    <Checkbox
                        id="remember"
                        checked={data.remember}
                        onCheckedChange={(checked) => setData('remember', checked === true)}
                    />
                    <Label htmlFor="remember" className="font-normal">
                        Keep me logged in
                    </Label>
                </StaggerItem>

                <StaggerItem>
                    <SubmitButton processing={processing}>Log in</SubmitButton>
                </StaggerItem>
            </AuthForm>
        </>
    );
}
