import { Breadcrumbs, type Crumb } from './breadcrumbs';

type HomeBreadcrumbsProps = {
    /** Crumbs after Home. */
    items: Crumb[];
    className?: string;
};

/** Breadcrumbs pre-seeded with Home. */
export function HomeBreadcrumbs({ items, className }: HomeBreadcrumbsProps) {
    return <Breadcrumbs className={className} items={[{ label: 'Home', href: '/' }, ...items]} />;
}
