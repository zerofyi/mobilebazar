import { Head, router, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import { INFO_ENDPOINTS } from '@/config/info';
import { ENDPOINTS } from '@/config/storefront';

import { AuthForm } from '@/components/storefront/auth-form';
import { StaggerItem } from '@/components/storefront/stagger';
import { SubmitButton } from '@/components/storefront/submit-button';

type VerifyEmailPageProps = {
    /** Laravel sends "verification-link-sent" after a resend. */
    status?: string;
    email?: string | null;
};

export default function VerifyEmailPage({ status, email }: VerifyEmailPageProps) {
    const { post, processing } = useForm({});

    const resend = (e: FormEvent) => {
        e.preventDefault();
        post(INFO_ENDPOINTS.resendVerification);
    };

    return (
        <>
            <Head title="Verify email - Mobile Bazar" />

            <AuthForm
                title="Verify your email"
                subtitle={
                    email
                        ? `We sent a verification link to ${email}. Open it to finish setting up your account.`
                        : 'We sent you a verification link. Open it to finish setting up your account.'
                }
                status={status === 'verification-link-sent' ? 'A new verification link has been sent to your email.' : undefined}
                onSubmit={resend}
                footer={
                    <Button
                        type="button"
                        variant="link"
                        className="text-primary h-auto p-0 font-medium"
                        onClick={() => router.post(ENDPOINTS.logout)}
                    >
                        Log out
                    </Button>
                }
            >
                <StaggerItem>
                    <SubmitButton processing={processing}>Resend verification email</SubmitButton>
                </StaggerItem>
                <StaggerItem>
                    <p className="text-muted-foreground text-center text-xs">Cannot find it? Check your spam folder.</p>
                </StaggerItem>
            </AuthForm>
        </>
    );
}
