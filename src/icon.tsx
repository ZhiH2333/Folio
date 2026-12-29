export function Icon({
  name,
  fill = false,
}: {
  name: string;
  fill?: boolean;
}) {
  return (
    <span
      className={"material-symbols-rounded" + (fill ? " fill" : "")}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
