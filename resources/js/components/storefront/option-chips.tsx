import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

type OptionChipsProps = {
    label: string;
    options: string[];
    value: string | null;
    onChange: (next: string) => void;
    /** Link at the right of the heading, e.g. "Size chart" */
    action?: ReactNode;
};

/** Pick one option: colour, storage, etc. */
export function OptionChips({ label, options, value, onChange, action }: OptionChipsProps) {
    return (
        <div>
            <div className="mb-3 flex items-center justify-between">
                <h3 className="text-base font-semibold">{label}</h3>
                {action}
            </div>
            <div className="flex flex-wrap gap-2.5">
                {options.map((option) => (
                    <Button
                        key={option}
                        type="button"
                        variant={option === value ? 'default' : 'outline'}
                        aria-pressed={option === value}
                        onClick={() => onChange(option)}
                        className="h-9 rounded-full px-4 shadow-none"
                    >
                        {option}
                    </Button>
                ))}
            </div>
        </div>
    );
}