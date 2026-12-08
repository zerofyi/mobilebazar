import { BatteryCharging, Fingerprint, ShieldCheck, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { maskImei } from '@/lib/format';
import { cn } from '@/lib/utils';

type DeviceHealthProps = {
    batteryHealth?: number | null;
    imei?: string | null;
    grade?: string | null;
    className?: string;
};

const barColor = (health: number) =>
    health >= 85 ? '[&>*]:bg-green-500' : health >= 70 ? '[&>*]:bg-amber-500' : '[&>*]:bg-red-500';

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
    return (
        <div className="flex items-center gap-3 px-4 py-3">
            <span className="text-muted-foreground">{icon}</span>
            <span className="text-muted-foreground w-28 shrink-0 text-sm">{label}</span>
            <div className="min-w-0 flex-1 text-sm font-medium">{children}</div>
        </div>
    );
}

/** "Device health report" for used phones. Renders nothing if there is no data. */
export function DeviceHealth({ batteryHealth, imei, grade, className }: DeviceHealthProps) {
    if (batteryHealth == null && !imei && !grade) return null;

    return (
        <Card className={cn('gap-0 overflow-hidden rounded-2xl py-0 shadow-none', className)}>
            <div className="bg-muted/60 flex items-center gap-2 border-b px-4 py-2.5">
                <ShieldCheck className="text-primary size-4" />
                <h3 className="text-sm font-semibold">Device health report</h3>
            </div>
            <div className="divide-y">
                {batteryHealth != null && (
                    <Row icon={<BatteryCharging className="size-4" />} label="Battery health">
                        <div className="flex items-center gap-3">
                            <Progress value={batteryHealth} className={cn('h-2 flex-1', barColor(batteryHealth))} />
                            <span className="tabular-nums">{batteryHealth}%</span>
                        </div>
                    </Row>
                )}
                {grade && (
                    <Row icon={<Sparkles className="size-4" />} label="Condition">
                        {grade}
                    </Row>
                )}
                {imei && (
                    <Row icon={<Fingerprint className="size-4" />} label="IMEI">
                        <span className="font-mono text-xs tracking-wider">{maskImei(imei)}</span>
                    </Row>
                )}
            </div>
        </Card>
    );
}