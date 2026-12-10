"use client";

/**
 * The search bar.
 *
 * Bug variant ("no-enter-submit" flag on): the input is NOT wrapped in a
 * <form> and the button is wired with onclick only, so pressing Enter does
 * nothing — mirroring the legacy implementation.
 */

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  /** Planted bug: render the variant without form/Enter support. */
  noEnterSubmit: boolean;
}

function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="currentColor"
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
      <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z" />
    </svg>
  );
}

export default function SearchBar({
  value,
  onChange,
  onSearch,
  noEnterSubmit,
}: SearchBarProps) {
  const input = (
    <input
      id="keywords"
      type="search"
      name="keywords"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Search for articles"
      aria-label="Search for articles"
      autoComplete="off"
      className="w-full rounded-none border-0 border-b border-neutral-400 px-4 py-2 text-lg placeholder:text-neutral-400 focus:border-black focus:outline-none"
    />
  );

  const button = (
    <button
      type={noEnterSubmit ? "button" : "submit"}
      onClick={noEnterSubmit ? onSearch : undefined}
      aria-label="Search"
      className="px-2 py-2 text-neutral-500 hover:text-black focus-visible:outline-2 focus-visible:outline-black"
    >
      <SearchIcon />
    </button>
  );

  if (noEnterSubmit) {
    return (
      <div className="mb-10 flex items-center gap-2">
        {input}
        {button}
      </div>
    );
  }

  return (
    <form
      role="search"
      className="mb-10 flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      {input}
      {button}
    </form>
  );
}
