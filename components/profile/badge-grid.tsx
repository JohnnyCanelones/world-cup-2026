import { Award, Flame, Target, Trophy } from "lucide-react";
import { Card } from "@/components/ui/card";

const badges = [
  { name: "Oráculo exacto", description: "Acierta cinco marcadores exactos.", icon: Target },
  { name: "Racha caliente", description: "Puntúa en cuatro partidos seguidos.", icon: Flame },
  { name: "Top del ranking", description: "Llega al top diez semanal.", icon: Trophy },
  { name: "Hincha fundador", description: "Únete antes del pitazo inicial.", icon: Award }
];

export function BadgeGrid() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {badges.map((badge) => {
        const Icon = badge.icon;
        return (
          <Card key={badge.name} className="p-4">
            <Icon aria-hidden className="mb-3 h-6 w-6 text-neon-400" />
            <h2 className="font-black text-white">{badge.name}</h2>
            <p className="mt-1 text-sm text-zinc-400">{badge.description}</p>
          </Card>
        );
      })}
    </div>
  );
}
