import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';

type FormCardProps = {
    title: string;
    children: ReactNode;
};

/** Titled card that holds one form (profile details, change password...). */
export function FormCard({ title, children }: FormCardProps) {
    return (
        <Card className="gap-5 rounded-2xl p-4 shadow-none md:p-6">
            <h2 className="text-base font-semibold">{title}</h2>
            {children}
        </Card>
    );
}
