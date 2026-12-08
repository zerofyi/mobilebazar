import { useForm } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { EXTRAS_ENDPOINTS, REVIEW_LIMITS } from '@/config/extras';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn } from '@/lib/utils';
import type { Review } from '@/types/reviews';

import { FormField } from './form-field';
import { StarRating } from './star-rating';
import { TextField } from './text-field';

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

type ReviewFormSheetProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    productId: number;
    productName: string;
    onSubmitted?: (review: Review) => void;
};

/** Write a review. Slides up on phones, in from the right on desktop. */
export function ReviewFormSheet({ open, onOpenChange, productId, productName, onSubmitted }: ReviewFormSheetProps) {
    const isDesktop = useMediaQuery('(min-width: 1024px)');
    const form = useForm({ rating: 0, title: '', body: '' });
    const { data, setData, errors, processing } = form;

    const valid = data.rating > 0 && data.body.trim().length >= REVIEW_LIMITS.bodyMin;

    const finish = () => {
        form.reset();
        onOpenChange(false);
        toast.success('Review submitted', {
            description: 'It will appear here after a quick check by our team.',
        });
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!valid) return;

        form.post(EXTRAS_ENDPOINTS.productReviews(productId), { preserveScroll: true, onSuccess: finish });
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side={isDesktop ? 'right' : 'bottom'}
                className={cn('flex flex-col gap-0 p-0', isDesktop ? 'w-full sm:max-w-md' : 'max-h-[92svh] rounded-t-3xl')}
            >
                {!isDesktop && <div className="bg-muted-foreground/30 mx-auto mt-2.5 h-1 w-10 rounded-full" />}

                <SheetHeader className="border-b p-4 text-left">
                    <SheetTitle>Write a review</SheetTitle>
                    <SheetDescription className="line-clamp-1">{productName}</SheetDescription>
                </SheetHeader>

                <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
                    <div className="flex-1 space-y-5 overflow-y-auto px-4 py-5">
                        <div className="flex flex-col items-center gap-2 text-center">
                            <StarRating value={data.rating} onChange={(v) => setData('rating', v)} size="lg" />
                            <p className="text-muted-foreground h-5 text-sm">
                                {data.rating > 0 ? RATING_LABELS[data.rating] : 'Tap a star to rate'}
                            </p>
                            {errors.rating && <p className="text-destructive text-xs">{errors.rating}</p>}
                        </div>

                        <TextField
                            id="review-title"
                            label="Title (optional)"
                            maxLength={REVIEW_LIMITS.titleMax}
                            placeholder="Sum it up in a few words"
                            value={data.title}
                            error={errors.title}
                            onChange={(e) => setData('title', e.target.value)}
                        />

                        <FormField
                            id="review-body"
                            label="Your review"
                            error={errors.body}
                            hint={`At least ${REVIEW_LIMITS.bodyMin} characters`}
                        >
                            <Textarea
                                id="review-body"
                                rows={5}
                                maxLength={REVIEW_LIMITS.bodyMax}
                                placeholder="What did you like or dislike? How is the condition and battery?"
                                value={data.body}
                                aria-invalid={!!errors.body}
                                onChange={(e) => setData('body', e.target.value)}
                                className="text-base md:text-sm"
                            />
                        </FormField>
                    </div>

                    <div className="border-t p-4">
                        <Button type="submit" disabled={!valid || processing} className="h-12 w-full rounded-full text-base">
                            {processing && <Loader2 className="size-4 animate-spin" />}
                            Submit review
                        </Button>
                    </div>
                </form>
            </SheetContent>
        </Sheet>
    );
}