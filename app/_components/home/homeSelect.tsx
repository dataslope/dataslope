import { BorderBeam } from "@/components/ui/border-beam";
import styles from "./homeSelect.module.css";

/**
 * Shared chrome for the home page's Base UI Select triggers so they read as
 * one component. Callers add their own `min-w-*` and drop a
 * <HomeSelectBeam /> inside the trigger.
 */
export const HOME_SELECT_TRIGGER = styles.trigger;

/** Shared popup surface (page-body background + hairline border/shadow).
 *  Callers add their own `min-w-*`. */
export const HOME_SELECT_POPUP = styles.popup;

/** Shared option row (Base UI Select.Item) styling. */
export const HOME_SELECT_ITEM = styles.item;

/** The travelling blue beam that rides the trigger's border. */
export function HomeSelectBeam() {
  return (
    <BorderBeam
      size={40}
      duration={6}
      colorFrom="var(--ds-blue-400)"
      colorTo="var(--ds-blue-600)"
    />
  );
}
