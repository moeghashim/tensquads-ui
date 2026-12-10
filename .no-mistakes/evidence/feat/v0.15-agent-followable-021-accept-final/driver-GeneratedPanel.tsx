import { TensquadsRenderer } from "@tensquads/ui/openui";

export function GeneratedPanel({ stream }: { stream: string | null }) {
  return (
    <TensquadsRenderer
      stream={stream}
      locale="en"
      onError={(errors) => {
        if (errors.length > 0) console.error(errors);
      }}
    />
  );
}