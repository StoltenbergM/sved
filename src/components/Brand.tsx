export const CARRY_QUOTE = "I can't carry it for you, but I can carry you";

export function Brand({ withQuote = true }: { withQuote?: boolean }) {
  return (
    <div className="text-center">
      <h1 className="font-display text-5xl font-bold tracking-[0.12em] text-gold drop-shadow-[0_2px_12px_rgba(216,173,87,0.25)]">
        Sved
      </h1>
      {withQuote && <p className="mt-2 text-sm italic text-mute">“{CARRY_QUOTE}”</p>}
    </div>
  );
}
