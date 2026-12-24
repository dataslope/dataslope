import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ArrowRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import styles from "./bento-grid.module.css";

// Vendored Magic UI Bento Grid (https://magicui.design/docs/components/bento-grid).
// Upstream's shadcn <Button> and @radix-ui/react-icons aren't installed here,
// so the CTA is a plain anchor with a lucide-react arrow.

interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode;
  className?: string;
}

interface BentoCardProps extends ComponentPropsWithoutRef<"div"> {
  name: string;
  className: string;
  background: ReactNode;
  Icon: React.ElementType;
  description: string;
  /** Optional always-visible CTA link; omit both `href` and `cta` for a link-less card. */
  href?: string;
  cta?: string;
  /** Overrides the icon's size/spacing classes; merged after the defaults so it wins. */
  iconClassName?: string;
}

const BentoGrid = ({ children, className, ...props }: BentoGridProps) => {
  return (
    <div className={cn(styles.grid, className)} {...props}>
      {children}
    </div>
  );
};

const BentoCard = ({
  name,
  className,
  background,
  Icon,
  description,
  href,
  cta,
  iconClassName,
  ...props
}: BentoCardProps) => {
  const hasCta = Boolean(href && cta);
  return (
    <div
      key={name}
      data-slot="bento-card"
      className={cn(styles.card, className)}
      {...props}
    >
      <div>{background}</div>
      {/* Page-colored scrim to soften the animated background behind the copy. */}
      <div className={styles.fade} />
      <div className={styles.content}>
        <div className={styles.text}>
          {/* The scale pins the icon at one size (no hover resize). */}
          <Icon className={cn(styles.icon, iconClassName)} />
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.description}>{description}</p>
        </div>

        {/* CTA is always shown — no upstream hover reveal. */}
        {hasCta && (
          <a href={href} className={styles.cta}>
            {cta}
            <ArrowRightIcon className={styles.ctaArrow} />
          </a>
        )}
      </div>

      <div className={styles.tint} />
    </div>
  );
};

export { BentoCard, BentoGrid };
