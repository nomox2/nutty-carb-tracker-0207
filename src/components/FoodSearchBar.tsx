import { useState, useRef, useEffect } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FOOD_LIST } from "@/data/foodList";

interface FoodSearchBarProps {
  onSearch: (foodName: string) => void;
  isSearching: boolean;
}

export function FoodSearchBar({ onSearch, isSearching }: FoodSearchBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChange = (value: string) => {
    setQuery(value);
    if (value.trim().length > 0) {
      const filtered = FOOD_LIST.filter((food) =>
        food.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 6);
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelect = (food: string) => {
    setQuery(food);
    setShowSuggestions(false);
    onSearch(food);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      setShowSuggestions(false);
      onSearch(trimmed);
    }
  };

  return (
    <div ref={wrapperRef} className="pt-2 relative">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleChange(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            placeholder="음식 이름으로 검색 (예: 비빔밥)"
            disabled={isSearching}
            className="w-full pl-9 pr-4 py-3 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-50"
          />
          {showSuggestions && (
            <ul className="absolute bottom-full mb-1 left-0 right-0 bg-background border border-input rounded-xl shadow-lg overflow-hidden z-50">
              {suggestions.map((food) => (
                <li
                  key={food}
                  onMouseDown={() => handleSelect(food)}
                  className="px-4 py-2.5 text-sm text-foreground hover:bg-accent cursor-pointer"
                >
                  {food}
                </li>
              ))}
            </ul>
          )}
        </div>
        <Button
          type="submit"
          disabled={isSearching || !query.trim()}
          className="rounded-xl h-12 px-4 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold shrink-0"
        >
          {isSearching ? (
            <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
          ) : (
            <Search className="w-4 h-4" />
          )}
        </Button>
      </form>
    </div>
  );
}
