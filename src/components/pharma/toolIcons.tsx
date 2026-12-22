import {
  Atom,
  Beaker,
  Calculator,
  Clock,
  Droplets,
  FlaskConical,
  Gauge,
  Layers,
  Percent,
  Scale,
  Shuffle,
  Syringe,
  Triangle,
} from "lucide-react";

interface ToolIconProps {
  icon: string;
  size?: number;
}

export default function ToolIcon({ icon, size = 22 }: ToolIconProps) {
  switch (icon) {
    case "density":
      return <Scale size={size} />;
    case "bulk":
      return <Layers size={size} />;
    case "carr":
      return <Gauge size={size} />;
    case "hausner":
      return <Gauge size={size} />;
    case "percent":
      return <Percent size={size} />;
    case "molarity":
      return <FlaskConical size={size} />;
    case "dilution":
      return <Droplets size={size} />;
    case "alligation":
      return <Shuffle size={size} />;
    case "dose":
      return <Syringe size={size} />;
    case "ph":
      return <Beaker size={size} />;
    case "molecular":
      return <Atom size={size} />;
    case "half-life":
      return <Clock size={size} />;
    case "cone":
      return <Triangle size={size} />;
    default:
      return <Calculator size={size} />;
  }
}
