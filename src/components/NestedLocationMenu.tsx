import React, { useState, useMemo, useRef } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { MapPin, ChevronRight, Check, Search, X, ChevronDown } from "lucide-react";
import { cn, computeDropdownAlign, DropdownAlign } from "../lib/utils";
import {
  LocationSelection,
  formatSingleLocation,
  getLocationSelectionKey,
} from "../lib/marketPreferences";

interface NestedLocationMenuProps {
  locationTree: Map<string, Map<string, Set<string>>>;
  continentFilter: string;
  countryFilter: string;
  cityFilter: string;
  onSelectContinent: (continent: string) => void;
  onSelectCountry: (country: string) => void;
  onSelectCity: (city: string) => void;
  onSelectLocation?: (location: LocationSelection) => void;
  multiSelect?: boolean;
  selectedLocations?: LocationSelection[];
  onToggleMultiLocation?: (location: LocationSelection) => void;
  onClearAllLocations?: () => void;
  className?: string;
  compactToolbar?: boolean;
  hideIcon?: boolean;
  emptyLabel?: string;
  hasSelection?: boolean;
}

export function NestedLocationMenu({
  locationTree,
  continentFilter,
  countryFilter,
  cityFilter,
  onSelectContinent,
  onSelectCountry,
  onSelectCity,
  onSelectLocation,
  multiSelect = false,
  selectedLocations = [],
  onToggleMultiLocation,
  onClearAllLocations,
  className,
  compactToolbar = false,
  hideIcon = false,
  emptyLabel = "Location",
  hasSelection = true,
}: NestedLocationMenuProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [menuAlign, setMenuAlign] = useState<DropdownAlign>("start");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isExcluded = (val?: string) => {
    if (!val) return true;
    const lower = val.trim().toLowerCase();
    return lower === 'other' || lower === 'remote' || lower === 'remote / global' || lower.includes('remote') || lower.includes('other');
  };

  const continents = useMemo(() => {
    return Array.from(locationTree.keys())
      .filter(c => !isExcluded(c))
      .sort();
  }, [locationTree]);

  // Flattened locations for real-time search & letter jump
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const startsWith: Array<{ continent: string; country: string; city: string; label: string }> = [];
    const contains: Array<{ continent: string; country: string; city: string; label: string }> = [];

    for (const [continent, countriesMap] of locationTree.entries()) {
      if (isExcluded(continent)) continue;
      for (const [country, citiesSet] of countriesMap.entries()) {
        if (isExcluded(country)) continue;

        const countryLower = country.toLowerCase();
        if (countryLower.startsWith(q)) {
          startsWith.push({ continent, country, city: "", label: country });
        } else if (countryLower.includes(q)) {
          contains.push({ continent, country, city: "", label: country });
        }

        for (const city of citiesSet) {
          if (isExcluded(city)) continue;
          const cityLower = city.toLowerCase();
          const displayCity = `${city}, ${country}`;
          if (cityLower.startsWith(q)) {
            startsWith.push({ continent, country, city, label: displayCity });
          } else if (cityLower.includes(q) && !countryLower.startsWith(q)) {
            contains.push({ continent, country, city, label: displayCity });
          }
        }
      }
    }

    return [...startsWith, ...contains].slice(0, 40);
  }, [locationTree, searchQuery]);

  const activeLocations: LocationSelection[] = useMemo(() => {
    if (multiSelect) return selectedLocations;
    if (continentFilter || countryFilter || cityFilter) {
      return [{ continent: continentFilter, country: countryFilter, city: cityFilter }];
    }
    return [];
  }, [multiSelect, selectedLocations, continentFilter, countryFilter, cityFilter]);

  const activeLocationKeys = useMemo(
    () => new Set(activeLocations.map((loc) => getLocationSelectionKey(loc))),
    [activeLocations]
  );

  const isLocSelected = (loc: LocationSelection) =>
    activeLocationKeys.has(getLocationSelectionKey(loc));

  const getDisplayText = () => {
    if (multiSelect && activeLocations.length > 1) {
      return `${activeLocations.length} locations selected`;
    }
    if (activeLocations.length === 1) {
      return formatSingleLocation(activeLocations[0]);
    }
    return emptyLabel;
  };

  const isActive = activeLocations.length > 0;

  const handleClear = () => {
    if (multiSelect) {
      onClearAllLocations?.();
      return;
    }
    if (onSelectLocation) {
      onSelectLocation({ continent: "", country: "", city: "" });
      return;
    }
    onSelectContinent("");
    onSelectCountry("");
    onSelectCity("");
  };

  const handleSelectLocation = (loc: LocationSelection, event?: Event) => {
    if (multiSelect) {
      event?.preventDefault();
      onToggleMultiLocation?.(loc);
      return;
    }
    if (onSelectLocation) {
      onSelectLocation(loc);
      return;
    }
    onSelectContinent(loc.continent);
    onSelectCountry(loc.country);
    onSelectCity(loc.city);
  };

  return (
    <DropdownMenu.Root
      modal={false}
      onOpenChange={(open) => {
        if (open) {
          setMenuAlign(computeDropdownAlign(triggerRef.current, 260));
          setSearchQuery("");
          setTimeout(() => searchInputRef.current?.focus(), 50);
        }
      }}
    >
      <DropdownMenu.Trigger asChild>
        <button
          ref={triggerRef}
          type="button"
          className={cn(
            "flex items-center rounded-lg shadow-2xs transition-colors h-[38px] w-full max-w-full min-w-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0068f9]",
            compactToolbar
              ? "gap-2 @[680px]:gap-1.5 @[860px]:gap-2 px-3.5 @[680px]:px-2.5 @[860px]:px-3 @[1020px]:px-3.5 text-[13px] @[680px]:text-[12px] @[860px]:text-[13px] @[680px]:max-w-[104px] @[860px]:max-w-[132px] @[1020px]:max-w-[165px] @[1180px]:max-w-[195px]"
              : "gap-2 px-4 text-[13px] sm:w-auto sm:max-w-[180px] xl:max-w-[210px]",
            isActive
              ? "bg-[#e8f1ff] text-[#0068f9] border border-[#0068f9]/30"
              : "bg-white border border-[#efefef] hover:bg-[#faf9f7]",
            className
          )}
        >
          {!hideIcon && (
            <span className={cn("shrink-0", isActive ? "" : "text-[#777c86]")}>
              <MapPin size={14} />
            </span>
          )}
          <span className={cn("font-medium whitespace-nowrap truncate flex-1 text-left min-w-0", isActive ? "" : "text-[#121722]")}>
            {getDisplayText()}
          </span>
          {isActive ? (
            <div
              role="button"
              aria-label="Clear location filter"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
              className="hover:bg-black/10 rounded-[4px] p-0.5 -mr-1 transition-colors shrink-0 cursor-pointer"
            >
              <X size={14} />
            </div>
          ) : (
            <ChevronDown size={14} className="shrink-0 text-[#777c86]" />
          )}
        </button>
      </DropdownMenu.Trigger>
      
      <DropdownMenu.Portal>
        <DropdownMenu.Content 
          align={menuAlign}
          collisionPadding={16}
          className="z-[100] min-w-[230px] max-w-[290px] max-h-[60vh] overflow-hidden bg-white rounded-2xl border border-[#efefef] shadow-xl p-1.5 origin-[var(--radix-dropdown-menu-content-transform-origin)] animate-in fade-in-80 zoom-in-95 duration-150 flex flex-col"
          sideOffset={8}
        >
          {/* Quick Search Header */}
          <div className="pb-1.5 mb-1 border-b border-[#f1f3f5] bg-white shrink-0">
            <div className="relative flex items-center">
              <Search size={13} className="absolute left-2.5 text-[#a5a5a5] pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country or city..."
                className="w-full pl-7 pr-6 py-1.5 text-[13px] bg-[#faf9f7] border border-[#efefef] rounded-[10px] focus:border-[#0068f9] focus:ring-1 focus:ring-[#0068f9] outline-none text-[#121722] placeholder:text-[#a5a5a5]"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setSearchQuery("");
                  }
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 p-0.5 text-[#a5a5a5] hover:text-[#121722] rounded-[4px] cursor-pointer"
                >
                  <X size={11} />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable list with 1/3 viewport height guardrail */}
          <div className="flex-1 overflow-y-auto space-y-0.5 custom-scrollbar">
            {searchQuery.trim() ? (
              searchResults.length === 0 ? (
                <div className="py-3 text-center text-[13px] text-[#a5a5a5]">
                  No matching locations
                </div>
              ) : (
                searchResults.map((item, idx) => {
                  const loc: LocationSelection = {
                    continent: item.continent,
                    country: item.country,
                    city: item.city,
                  };
                  const isItemSelected = isLocSelected(loc);
                  return (
                    <DropdownMenu.Item
                      key={`${item.country}-${item.city}-${idx}`}
                      className={cn(
                        "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                        isItemSelected
                          ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                          : "text-[#121722] hover:bg-[#faf9f7]"
                      )}
                      onSelect={(e) => {
                        handleSelectLocation(loc, e);
                        if (!multiSelect) {
                          setSearchQuery("");
                        }
                      }}
                    >
                      <span className="truncate pr-2">{item.label}</span>
                      {isItemSelected && (
                        <Check size={14} className="text-[#0068f9] shrink-0" />
                      )}
                    </DropdownMenu.Item>
                  );
                })
              )
            ) : (
              <>
                <DropdownMenu.Item 
                  className={cn(
                    "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                    hasSelection && activeLocations.length === 0
                      ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                      : "text-[#121722] hover:bg-[#faf9f7]"
                  )}
                  onSelect={() => {
                    handleClear();
                  }}
                >
                  <span className="truncate pr-2">All Locations</span>
                  {hasSelection && activeLocations.length === 0 && <Check size={14} className="text-[#0068f9] shrink-0" />}
                </DropdownMenu.Item>

                <DropdownMenu.Item 
                  className={cn(
                    "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                    isLocSelected({ continent: "Remote", country: "", city: "" })
                      ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                      : "text-[#121722] hover:bg-[#faf9f7]"
                  )}
                  onSelect={(e) => {
                    handleSelectLocation({ continent: "Remote", country: "", city: "" }, e);
                  }}
                >
                  <span className="truncate pr-2">Remote</span>
                  {isLocSelected({ continent: "Remote", country: "", city: "" }) && <Check size={14} className="text-[#0068f9] shrink-0" />}
                </DropdownMenu.Item>
                
                <DropdownMenu.Separator className="h-px bg-[#efefef] my-1 mx-2" />

                {continents.map((continent) => {
                  const countriesMap = locationTree.get(continent) || new Map<string, Set<string>>();
                  const countries = Array.from(countriesMap.keys())
                    .filter(country => !isExcluded(country))
                    .sort();
                  
                  if (countries.length === 0) {
                    const isContinentSelected = isLocSelected({ continent, country: "", city: "" });
                    return (
                      <DropdownMenu.Item 
                        key={continent}
                        className={cn(
                          "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                          isContinentSelected
                            ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                            : "text-[#121722] hover:bg-[#faf9f7]"
                        )}
                        onSelect={(e) => {
                          handleSelectLocation({ continent, country: "", city: "" }, e);
                        }}
                      >
                        <span className="truncate pr-2">{continent}</span>
                        {isContinentSelected && <Check size={14} className="text-[#0068f9] shrink-0" />}
                      </DropdownMenu.Item>
                    );
                  }

                  const hasActiveInContinent = multiSelect
                    ? activeLocations.some((l) => l.continent === continent)
                    : continentFilter === continent && !countryFilter;

                  return (
                    <DropdownMenu.Sub key={continent}>
                      <DropdownMenu.SubTrigger className="flex items-center px-3 py-1.5 text-[13px] text-[#121722] rounded-[10px] cursor-pointer hover:bg-[#faf9f7] outline-none select-none data-[state=open]:bg-[#faf9f7]">
                        <span>{continent}</span>
                        {hasActiveInContinent && <Check size={14} className="ml-auto text-[#0068f9] mr-1.5" />}
                        <ChevronRight size={13} className="ml-auto text-[#a5a5a5]" />
                      </DropdownMenu.SubTrigger>
                      
                      <DropdownMenu.Portal>
                        <DropdownMenu.SubContent 
                          className="z-[100] min-w-[200px] max-h-[50vh] overflow-y-auto bg-white rounded-2xl border border-[#efefef] shadow-xl p-1.5 origin-[var(--radix-dropdown-menu-content-transform-origin)] animate-in fade-in-80 zoom-in-95 duration-150 custom-scrollbar space-y-0.5"
                          sideOffset={4}
                        >
                          <DropdownMenu.Item 
                            className={cn(
                              "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                              isLocSelected({ continent, country: "", city: "" })
                                ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                                : "text-[#121722] hover:bg-[#faf9f7]"
                            )}
                            onSelect={(e) => {
                              handleSelectLocation({ continent, country: "", city: "" }, e);
                            }}
                          >
                            <span className="truncate pr-2">All {continent}</span>
                            {isLocSelected({ continent, country: "", city: "" }) && <Check size={14} className="text-[#0068f9] shrink-0" />}
                          </DropdownMenu.Item>
                          
                          <DropdownMenu.Separator className="h-px bg-[#efefef] my-1 mx-2" />
                          
                          {countries.map(country => {
                            const cities = Array.from(countriesMap.get(country) || [])
                              .filter(city => !isExcluded(city))
                              .sort();
                            
                            if (cities.length === 0) {
                              const isCountrySelected = isLocSelected({ continent, country, city: "" });
                              return (
                                <DropdownMenu.Item 
                                  key={country}
                                  className={cn(
                                    "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                                    isCountrySelected
                                      ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                                      : "text-[#121722] hover:bg-[#faf9f7]"
                                  )}
                                  onSelect={(e) => {
                                    handleSelectLocation({ continent, country, city: "" }, e);
                                  }}
                                >
                                  <span className="truncate pr-2">{country}</span>
                                  {isCountrySelected && <Check size={14} className="text-[#0068f9] shrink-0" />}
                                </DropdownMenu.Item>
                              );
                            }

                            const hasActiveInCountry = multiSelect
                              ? activeLocations.some((l) => l.continent === continent && l.country === country)
                              : countryFilter === country && !cityFilter;

                            return (
                              <DropdownMenu.Sub key={country}>
                                <DropdownMenu.SubTrigger className="flex items-center px-3 py-1.5 text-[13px] font-medium text-[#121722] rounded-[10px] cursor-pointer hover:bg-[#faf9f7] outline-none select-none data-[state=open]:bg-[#faf9f7]">
                                  <span>{country}</span>
                                  {hasActiveInCountry && <Check size={14} className="ml-auto text-[#0068f9] mr-1.5" />}
                                  <ChevronRight size={13} className="ml-auto text-[#a5a5a5]" />
                                </DropdownMenu.SubTrigger>
                                <DropdownMenu.Portal>
                                  <DropdownMenu.SubContent 
                                    className="z-[100] min-w-[200px] max-h-[50vh] overflow-y-auto bg-white rounded-2xl border border-[#efefef] shadow-xl p-1.5 origin-[var(--radix-dropdown-menu-content-transform-origin)] animate-in fade-in-80 zoom-in-95 duration-150 custom-scrollbar space-y-0.5"
                                    sideOffset={4}
                                  >
                                    <DropdownMenu.Item 
                                      className={cn(
                                        "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                                        isLocSelected({ continent, country, city: "" })
                                          ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                                          : "text-[#121722] hover:bg-[#faf9f7]"
                                      )}
                                      onSelect={(e) => {
                                        handleSelectLocation({ continent, country, city: "" }, e);
                                      }}
                                    >
                                      <span className="truncate pr-2">All {country}</span>
                                      {isLocSelected({ continent, country, city: "" }) && <Check size={14} className="text-[#0068f9] shrink-0" />}
                                    </DropdownMenu.Item>
                                    <DropdownMenu.Separator className="h-px bg-[#efefef] my-1 mx-2" />
                                    {cities.map(city => {
                                      const isCitySelected = isLocSelected({ continent, country, city });
                                      return (
                                        <DropdownMenu.Item 
                                          key={city}
                                          className={cn(
                                            "w-full flex items-center justify-between text-left px-3 py-1.5 rounded-[10px] text-[13px] font-medium transition-colors cursor-pointer outline-none select-none",
                                            isCitySelected
                                              ? "bg-[#e8f1ff] text-[#0068f9] font-semibold"
                                              : "text-[#121722] hover:bg-[#faf9f7]"
                                          )}
                                          onSelect={(e) => {
                                            handleSelectLocation({ continent, country, city }, e);
                                          }}
                                        >
                                          <span className="truncate pr-2">{city}</span>
                                          {isCitySelected && <Check size={14} className="text-[#0068f9] shrink-0" />}
                                        </DropdownMenu.Item>
                                      );
                                    })}
                                  </DropdownMenu.SubContent>
                                </DropdownMenu.Portal>
                              </DropdownMenu.Sub>
                            );
                          })}
                        </DropdownMenu.SubContent>
                      </DropdownMenu.Portal>
                    </DropdownMenu.Sub>
                  );
                })}
              </>
            )}
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
