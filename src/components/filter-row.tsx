type FilterRowProps<Value extends string> = {
  label: string;
  options: { value: Value; label: string }[];
  chosen: Value;
  onChoose: (value: Value) => void;
};

/** One row of filters. The chosen one has a red underline. */
export function FilterRow<Value extends string>({
  label,
  options,
  chosen,
  onChoose,
}: FilterRowProps<Value>) {
  return (
    <div className="filter-row" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="filter"
          aria-pressed={option.value === chosen}
          onClick={() => onChoose(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
