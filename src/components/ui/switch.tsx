interface Props {
  checked: boolean;
  onChange: (value: boolean) => void;
}

export function Switch({ checked, onChange }: Props) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`w-10 h-5 rounded-full p-1 transition ${
        checked ? "bg-black" : "bg-gray-300"
      }`}
    >
      <div
        className={`h-3 w-3 bg-white rounded-full transition ${
          checked ? "translate-x-5" : ""
        }`}
      />
    </button>
  );
}
