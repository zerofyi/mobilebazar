type ResultsCountProps = {
    from: number | null;
    to: number | null;
    total: number;
};

/** "{from}–{to} of {total} products" / "No results" line above a listing. */
export function ResultsCount({ from, to, total }: ResultsCountProps) {
    return (
        <p className="text-muted-foreground text-sm">
            {from && to ? `${from}-${to} of ${total} products` : 'No results'}
        </p>
    );
}
