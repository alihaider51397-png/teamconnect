"use client";

import * as React from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type Filters = {
  query: string;
  skills: string[];
  roles: string[];
  availability: string[];
};

const ROLE_OPTIONS = [
  "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "AI/ML Engineer", "Mobile Developer", "Designer", "Product Builder", "Student",
];
const AVAIL_OPTIONS = ["Available now", "Weekends", "Evenings", "Limited"];
const SKILL_OPTIONS = [
  "React", "TypeScript", "Python", "Node.js", "Next.js", "PostgreSQL",
  "TensorFlow", "PyTorch", "Rust", "Go", "Java", "C++", "Docker", "AWS",
  "Figma", "Flutter", "FastAPI", "GraphQL",
];

export function DiscoverFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
}) {
  const [showFilters, setShowFilters] = React.useState(false);

  const toggle = (key: "skills" | "roles" | "availability", value: string) => {
    const list = filters[key];
    onChange({
      ...filters,
      [key]: list.includes(value) ? list.filter((x) => x !== value) : [...list, value],
    });
  };

  const activeCount =
    filters.skills.length + filters.roles.length + filters.availability.length;

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search developers, teams, skills..."
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            className="pl-9"
          />
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setShowFilters((s) => !s)}
          className={cn(activeCount > 0 && "border-brand-500 text-brand-400")}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
      </div>

      {showFilters && (
        <div className="rounded-lg border border-border bg-card p-4 space-y-4 animate-fade-in">
          <FilterGroup label="Skills">
            {SKILL_OPTIONS.map((s) => (
              <FilterChip key={s} active={filters.skills.includes(s)} onClick={() => toggle("skills", s)}>
                {s}
              </FilterChip>
            ))}
          </FilterGroup>
          <FilterGroup label="Role">
            {ROLE_OPTIONS.map((r) => (
              <FilterChip key={r} active={filters.roles.includes(r)} onClick={() => toggle("roles", r)}>
                {r}
              </FilterChip>
            ))}
          </FilterGroup>
          <FilterGroup label="Availability">
            {AVAIL_OPTIONS.map((a) => (
              <FilterChip key={a} active={filters.availability.includes(a)} onClick={() => toggle("availability", a)}>
                {a}
              </FilterChip>
            ))}
          </FilterGroup>
          {activeCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onChange({ ...filters, skills: [], roles: [], availability: [] })}
            >
              <X className="h-3 w-3" /> Clear Filters ({activeCount})
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground mb-2">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-xs transition-all",
        active
          ? "border-brand-500 bg-brand-500/15 text-brand-300"
          : "border-border hover:border-brand-500/40"
      )}
    >
      {children}
    </button>
  );
}
