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

export function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="currentColor"
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={className}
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
      className="w-full rounded-none border-0 border-b-2 border-zinc-300 bg-transparent px-1 py-3 text-lg text-zinc-900 transition-colors placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none"
    />
  );

  const button = (
    <button
      type={noEnterSubmit ? "button" : "submit"}
      onClick={noEnterSubmit ? onSearch : undefined}
      aria-label="Search"
      className="group/btn shrink-0 rounded-full p-3 text-zinc-400 transition-all duration-200 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
    >
      <SearchIcon className="transition-transform duration-200 group-hover/btn:scale-110" />
    </button>
  );

  // Animated underline that grows under the search bar on focus.
  const underline = (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-0.5 origin-left scale-x-0 bg-blue-600 transition-transform duration-300 ease-out group-focus-within:scale-x-100"
    />
  );

  const classes = "group relative mb-12 flex items-center gap-3";

  if (noEnterSubmit) {
    return (
      <div className={classes}>
        {input}
        {button}
        {underline}
      </div>
    );
  }

  return (
    <form
      role="search"
      className={classes}
      onSubmit={(event) => {
        event.preventDefault();
        onSearch();
      }}
    >
      {input}
      {button}
      {underline}
    </form>
  );
}
