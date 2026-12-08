import type { FormEvent, ReactNode } from 'react';

import { AuthShell } from './auth-shell';
import { AuthStatusBanner } from './auth-status-banner';
import { Stagger } from './stagger';

type AuthFormProps = {
    title: string;
    subtitle?: string;
    /** Flash message shown in the green status banner above the form. */
    status?: string;
    onSubmit: (e: FormEvent) => void;
    children: ReactNode;
    /** Below the form: e.g. "New here? Create account". */
    footer?: ReactNode;
};

/** AuthShell + status banner + form with staggered fields. Wrap each field in <StaggerItem>. */
export function AuthForm({ title, subtitle, status, onSubmit, children, footer }: AuthFormProps) {
    return (
        <AuthShell title={title} subtitle={subtitle} footer={footer}>
            <AuthStatusBanner status={status} />
            <form onSubmit={onSubmit}>
                <Stagger gap={0.06} delay={0.1} className="space-y-4">
                    {children}
                </Stagger>
            </form>
        </AuthShell>
    );
}
