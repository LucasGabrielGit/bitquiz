import {
  Atom,
  Binary,
  Braces,
  Code2,
  Database,
  GitBranch,
  Layers,
  Server,
  ShieldCheck,
  Terminal,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TrackVisual {
  Icon: LucideIcon;
  accentColor: string;
}

const EXACT_SLUG_MAP: Record<string, TrackVisual> = {
  "fundamentos-web": { Icon: Code2, accentColor: "#818CF8" },
  "sql-banco-de-dados": { Icon: Database, accentColor: "#38BDF8" },
  "javascript-typescript": { Icon: Braces, accentColor: "#D9F99D" },
  "git-http": { Icon: GitBranch, accentColor: "#F472B6" },
  "git-linux-docker": { Icon: Terminal, accentColor: "#F472B6" },
  "react-nextjs": { Icon: Atom, accentColor: "#22D3EE" },
  "nodejs-apis": { Icon: Server, accentColor: "#4ADE80" },
  "python-algoritmos": { Icon: Binary, accentColor: "#FACC15" },
  "seguranca-arquitetura": { Icon: ShieldCheck, accentColor: "#FB923C" },
  relampago: { Icon: Zap, accentColor: "#D9F99D" },
};

export function resolveTrackVisual(slug: string): TrackVisual {
  const normalized = slug.trim().toLowerCase();

  if (EXACT_SLUG_MAP[normalized]) {
    return EXACT_SLUG_MAP[normalized];
  }

  // Keyword fallback for future tracks created dynamically in PostgreSQL
  if (/(sql|db|database|postgres|banco|mongo|redis)/.test(normalized)) {
    return { Icon: Database, accentColor: "#38BDF8" };
  }
  if (/(react|next|vue|svelte|angular)/.test(normalized)) {
    return { Icon: Atom, accentColor: "#22D3EE" };
  }
  if (/(node|api|rest|graphql|backend|express|nest)/.test(normalized)) {
    return { Icon: Server, accentColor: "#4ADE80" };
  }
  if (/(python|algo|estrutura|data-struct|java|go|rust)/.test(normalized)) {
    return { Icon: Binary, accentColor: "#FACC15" };
  }
  if (/(linux|docker|k8s|devops|shell|bash)/.test(normalized)) {
    return { Icon: Terminal, accentColor: "#F472B6" };
  }
  if (/(git|http|version)/.test(normalized)) {
    return { Icon: GitBranch, accentColor: "#F472B6" };
  }
  if (/(segur|sec|auth|arquitetura|arch|cloud)/.test(normalized)) {
    return { Icon: ShieldCheck, accentColor: "#FB923C" };
  }
  if (/(js|ts|javascript|typescript)/.test(normalized)) {
    return { Icon: Braces, accentColor: "#D9F99D" };
  }
  if (/(web|css|html|browser|dom|ui)/.test(normalized)) {
    return { Icon: Code2, accentColor: "#818CF8" };
  }

  return { Icon: Layers, accentColor: "#D9F99D" };
}

interface TrackIconBadgeProps {
  slug: string;
  size?: "xs" | "sm" | "md";
  className?: string;
}

export function TrackIconBadge({
  slug,
  size = "md",
  className,
}: TrackIconBadgeProps) {
  const { Icon, accentColor } = resolveTrackVisual(slug);

  const sizeClasses =
    size === "xs"
      ? "w-5 h-5 rounded-md"
      : size === "sm"
        ? "w-8 h-8 rounded-lg"
        : "w-10 h-10 rounded-xl";

  const iconClasses =
    size === "xs" ? "h-3 w-3" : size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center border transition-transform duration-200 group-hover:scale-105",
        sizeClasses,
        className
      )}
      style={{
        backgroundColor: `${accentColor}1A`,
        borderColor: `${accentColor}40`,
        color: accentColor,
      }}
    >
      <Icon className={iconClasses} />
    </div>
  );
}
