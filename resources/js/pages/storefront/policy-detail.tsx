import { Head } from '@inertiajs/react';
import { FileQuestion } from 'lucide-react';

import { POLICIES, findPolicy } from '@/config/policies';
import { formatDate } from '@/lib/date';

import { Breadcrumbs } from '@/components/storefront/breadcrumbs';
import { EmptyState } from '@/components/storefront/empty-state';
import { FocusPageShell } from '@/components/storefront/focus-page-shell';
import { LinkList } from '@/components/storefront/link-list';
import { PageHeading } from '@/components/storefront/page-heading';

type PolicyDetailPageProps = {
    /** terms | privacy | returns | warranty | shipping */
    slug?: string;
};

export default function PolicyDetailPage({ slug }: PolicyDetailPageProps) {
    const policy = findPolicy(slug);

    if (!policy) {
        return (
            <FocusPageShell title="Policy" backHref="/policies">
                <Head title="Policy not found - Mobile Bazar" />
                <EmptyState
                    icon={FileQuestion}
                    title="We could not find that page"
                    action={{ label: 'See all policies', href: '/policies' }}
                />
            </FocusPageShell>
        );
    }

    const others = POLICIES.filter((p) => p.slug !== policy.slug);
    const updated = `Last updated ${formatDate(policy.updated)}`;

    return (
        <FocusPageShell title={policy.title} backHref="/policies">
            <Head title={`${policy.title} - Mobile Bazar`} />

            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
                <Breadcrumbs
                    items={[
                        { label: 'Home', href: '/' },
                        { label: 'Policies', href: '/policies' },
                        { label: policy.title },
                    ]}
                />

                <PageHeading title={policy.title} description={updated} mobileDescription={updated} desktopOnly />

                <article className="flex flex-col gap-6">
                    {policy.sections.map((section) => (
                        <section key={section.heading}>
                            <h2 className="text-base font-semibold md:text-lg">{section.heading}</h2>
                            {section.paragraphs.map((text) => (
                                <p key={text} className="text-muted-foreground mt-2 text-sm leading-relaxed md:text-base">
                                    {text}
                                </p>
                            ))}
                        </section>
                    ))}
                </article>

                <div className="mt-2">
                    <LinkList
                        title="Other policies"
                        items={others.map((p) => ({
                            label: p.title,
                            href: `/policies/${p.slug}`,
                            icon: p.icon,
                        }))}
                    />
                </div>
            </div>
        </FocusPageShell>
    );
}
