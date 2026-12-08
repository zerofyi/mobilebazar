import { Link, usePage } from '@inertiajs/react';
import { Mail, MessageCircle, Phone, Store, type LucideIcon } from 'lucide-react';

import { SUPPORT } from '@/config/commerce';

type Option = { icon: LucideIcon; title: string; text: string; href: string; internal?: boolean };

type SupportContact = {
    phone?: string | null;
    phoneDisplay?: string | null;
    whatsapp?: string | null;
    email?: string | null;
};

const tileClass =
    'hover:bg-muted/60 active:bg-muted flex items-center gap-3 rounded-2xl border p-3.5 transition-colors';

export function ContactOptions() {
    // Real contact details arrive as the shared `support` prop (the first
    // public store's phone/email). Tiles without a real value are hidden.
    const { support } = usePage<{ support?: SupportContact }>().props;
    const contact: SupportContact = support ?? SUPPORT;

    const options: Option[] = [
        contact.phone
            ? { icon: Phone, title: 'Call us', text: contact.phoneDisplay ?? contact.phone, href: `tel:${contact.phone}` }
            : null,
        contact.whatsapp
            ? { icon: MessageCircle, title: 'WhatsApp', text: 'Chat with us', href: `https://wa.me/${contact.whatsapp}` }
            : null,
        contact.email
            ? { icon: Mail, title: 'Email', text: contact.email, href: `mailto:${contact.email}` }
            : null,
        { icon: Store, title: 'Visit a store', text: 'Find a store near you', href: '/stores', internal: true },
    ].filter((o): o is Option => o !== null);

    return (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {options.map(({ icon: Icon, title, text, href, internal }) => {
                const content = (
                    <>
                        <span className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full">
                            <Icon className="size-5" />
                        </span>
                        <span className="min-w-0">
                            <span className="block text-sm font-semibold">{title}</span>
                            <span className="text-muted-foreground block truncate text-xs">{text}</span>
                        </span>
                    </>
                );

                return internal ? (
                    <Link key={title} href={href} className={tileClass}>
                        {content}
                    </Link>
                ) : (
                    <a key={title} href={href} className={tileClass} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                        {content}
                    </a>
                );
            })}
        </div>
    );
}