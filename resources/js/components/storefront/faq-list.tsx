import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

type FaqListProps = {
    items: { question: string; answer: string }[];
};

export function FaqList({ items }: FaqListProps) {
    return (
        <Accordion type="single" collapsible className="rounded-2xl border px-4">
            {items.map((item, i) => (
                <AccordionItem key={item.question} value={`faq-${i}`} className="last:border-b-0">
                    <AccordionTrigger className="text-left text-sm font-medium">{item.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground text-sm leading-relaxed">
                        {item.answer}
                    </AccordionContent>
                </AccordionItem>
            ))}
        </Accordion>
    );
}