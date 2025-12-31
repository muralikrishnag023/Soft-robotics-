import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface RobotTypeCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: "teal" | "orange" | "blue" | "purple";
  isActive?: boolean;
  onClick?: () => void;
}

const colorClasses = {
  teal: {
    gradient: "from-cyan-500 to-teal-500",
    glow: "shadow-[0_0_40px_hsl(185,65%,45%,0.4)]",
    border: "border-cyan-500/30",
    text: "text-cyan-400",
  },
  orange: {
    gradient: "from-orange-500 to-amber-500",
    glow: "shadow-[0_0_40px_hsl(25,95%,53%,0.4)]",
    border: "border-orange-500/30",
    text: "text-orange-400",
  },
  blue: {
    gradient: "from-blue-500 to-indigo-500",
    glow: "shadow-[0_0_40px_hsl(217,91%,60%,0.4)]",
    border: "border-blue-500/30",
    text: "text-blue-400",
  },
  purple: {
    gradient: "from-purple-500 to-fuchsia-500",
    glow: "shadow-[0_0_40px_hsl(271,91%,65%,0.4)]",
    border: "border-purple-500/30",
    text: "text-purple-400",
  },
};

const RobotTypeCard = ({
  title,
  description,
  icon,
  color,
  isActive = false,
  onClick,
}: RobotTypeCardProps) => {
  const colors = colorClasses[color];

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        "relative w-full p-6 rounded-2xl text-left transition-all duration-500",
        "glass-card border",
        isActive ? [colors.glow, colors.border] : "border-border/30 hover:border-border/50"
      )}
    >
      {isActive && (
        <motion.div
          layoutId="activeCardBg"
          className={cn(
            "absolute inset-0 rounded-2xl opacity-10 bg-gradient-to-br",
            colors.gradient
          )}
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        />
      )}

      <div className="relative z-10">
        <div
          className={cn(
            "w-14 h-14 rounded-xl flex items-center justify-center mb-4",
            "bg-gradient-to-br",
            colors.gradient
          )}
        >
          {icon}
        </div>

        <h3 className={cn("text-xl font-semibold mb-2", isActive ? colors.text : "text-foreground")}>
          {title}
        </h3>

        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>

        <div
          className={cn(
            "mt-4 inline-flex items-center gap-2 text-sm font-medium transition-colors",
            isActive ? colors.text : "text-muted-foreground"
          )}
        >
          <span>View 3D Model</span>
          <svg
            className={cn("w-4 h-4 transition-transform", isActive && "translate-x-1")}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </motion.button>
  );
};

export default RobotTypeCard;
