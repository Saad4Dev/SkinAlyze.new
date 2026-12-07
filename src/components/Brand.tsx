import { Leaf } from "lucide-react";
import { Link } from "react-router-dom";
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="SkinAlyze home">
      <span className="brand-mark">
        <Leaf size={22} />
      </span>
      Skin<span>Alyze</span>
    </Link>
  );
}
