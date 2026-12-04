import type { TestimonialItem } from "../data/landing-content";
import { StarFilledIcon } from "../ui/LandingIcons";
import "./TestimonialCard.css";

interface TestimonialCardProps {
  item: TestimonialItem;
}

export function TestimonialCard({ item }: TestimonialCardProps) {
  const starIndexes = Array.from({ length: item.rating }, (_, index) => index);

  return (
    <article className="lp-testimonial-card">
      <div className="lp-testimonial-card__top">
        <div
          className="lp-testimonial-card__stars"
          aria-label={`${item.rating} étoiles sur 5`}
        >
          {starIndexes.map((starIndex) => (
            <StarFilledIcon
              key={starIndex}
              className="lp-testimonial-card__star-svg"
            />
          ))}
        </div>
        <blockquote className="lp-testimonial-card__quote">
          « {item.quote} »
        </blockquote>
      </div>

      <div className="lp-testimonial-card__author-row">
        <div className="lp-testimonial-card__avatar" aria-hidden="true">
          {item.initials}
        </div>
        <div>
          <h4 className="lp-testimonial-card__name">{item.author}</h4>
          <p className="lp-testimonial-card__role">{item.role}</p>
        </div>
      </div>
    </article>
  );
}
