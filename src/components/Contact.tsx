import { Link } from "react-router-dom";
import { Magnetic, RollText } from "../design-system";

export default function Contact() {
  return (
    <Link to="/contact" className="closing">
      <span className="closing-label">Hiring for a senior product designer or product manager?</span>
      <span className="closing-title">
        <RollText stagger={22}>Let's talk</RollText>
        <Magnetic strength={0.45}>
          <span className="closing-arrow" aria-hidden="true">→</span>
        </Magnetic>
      </span>
    </Link>
  );
}
