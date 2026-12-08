import type { SpecGroup } from '@/types/storefront';

type SpecListProps = { groups: SpecGroup[] };

export function SpecList({ groups }: SpecListProps) {
    return (
        <div className="space-y-5">
            {groups.map((group) => (
                <section key={group.title}>
                    <h4 className="mb-2 text-sm font-semibold">{group.title}</h4>
                    <dl className="divide-y rounded-xl border">
                        {group.items.map((item) => (
                            <div key={item.label} className="grid grid-cols-[9rem_1fr] gap-3 px-3 py-2.5 text-sm">
                                <dt className="text-muted-foreground">{item.label}</dt>
                                <dd className="font-medium">{item.value}</dd>
                            </div>
                        ))}
                    </dl>
                </section>
            ))}
        </div>
    );
}