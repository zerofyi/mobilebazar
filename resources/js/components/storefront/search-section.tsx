import { PillList, type PillItem } from './pill-list';

type SearchSectionProps = {
    title: string;
    items: PillItem[];
    variant: 'outline' | 'secondary';
    /** Called with the pill's label when a pill without an href is tapped. */
    onSelect?: (label: string) => void;
};

/** One titled pill section on the search page (trending searches, browse categories). */
export function SearchSection({ title, items, variant, onSelect }: SearchSectionProps) {
    return (
        <section aria-label={title} className="flex flex-col gap-3">
            <h2 className="text-base font-semibold">{title}</h2>
            <PillList items={items} variant={variant} onSelect={onSelect} />
        </section>
    );
}
