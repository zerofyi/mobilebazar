import type { LucideIcon } from 'lucide-react';

import { Switch } from '@/components/ui/switch';

import { SettingRow } from './settings-section';

type PreferenceToggleRowProps = {
    icon: LucideIcon;
    title: string;
    description?: string;
    id: string;
    checked: boolean;
    onChange: (value: boolean) => void;
};

/** A SettingRow with a Switch on the right (notification preferences...). */
export function PreferenceToggleRow({ icon, title, description, id, checked, onChange }: PreferenceToggleRowProps) {
    return (
        <SettingRow icon={icon} title={title} description={description} htmlFor={id}>
            <Switch id={id} checked={checked} onCheckedChange={onChange} />
        </SettingRow>
    );
}
