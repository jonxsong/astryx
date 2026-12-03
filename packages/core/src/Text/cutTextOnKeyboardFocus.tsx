// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

/**
 * @file cutTextOnKeyboardFocus.tsx
 * @input An anchor that keyboard focus reaches and the element whose text a
 *   box may cut short
 * @output Exports `useCutTextOnKeyboardFocus`, which shows that text in full
 *   in an undescribed tooltip while keyboard focus is inside the anchor and
 *   the text is cut
 * @position Used by Button (a cut label) and TableHeaderCell (a cut heading).
 *   The measurement and the tooltip are in cutText.tsx.
 */

import {
  useCallback,
  useState,
  type FocusEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import {useInteractionModalityTrackingFor} from '../utils/interactionModality';
import {isElement} from '../utils/nodeType';
import {cutTextFor, UndescribedTooltip} from './cutText';

export interface CutTextOnKeyboardFocus {
  /** The tooltip to render beside the anchor; `null` while none can show. */
  readonly tooltip: ReactNode;
  readonly onFocus: (event: FocusEvent<HTMLElement>) => void;
  readonly onBlur: (event: FocusEvent<HTMLElement>) => void;
  /** A press closes it, as a press closes a tooltip. */
  readonly onPointerDown: () => void;
}

/**
 * Shows a component's cut text in an undescribed tooltip on keyboard focus:
 * a Button's cut label, a table header cell's cut heading. When keyboard focus
 * reaches the anchor or an element inside it, the loaded module measures
 * `measureRef`'s text; if a box cuts it short, it shows until focus leaves the
 * anchor, Escape, or a press. With `yieldsToCallerTooltip`, a caller's own
 * tooltip on the anchor wins. A hover and a touch tap show nothing, and
 * nothing is measured at rest.
 * Internal: the package does not export it.
 */
export function useCutTextOnKeyboardFocus({
  anchorRef,
  measureRef,
  isEnabled,
  yieldsToCallerTooltip = false,
}: {
  /** The element focus reaches and the tooltip attaches to. */
  anchorRef: RefObject<HTMLElement | null>;
  /** The element whose text is cut; the anchor itself when omitted. */
  measureRef?: RefObject<HTMLElement | null>;
  isEnabled: boolean;
  /** Shows nothing while a caller's tooltip describes the anchor (Button). */
  yieldsToCallerTooltip?: boolean;
}): CutTextOnKeyboardFocus {
  const [cutText, setCutText] = useState<string | null>(null);
  const readModality = useInteractionModalityTrackingFor(anchorRef, isEnabled);
  // The open tooltip takes this as `onHide`, so it keeps one identity.
  const hide = useCallback(() => {
    setCutText(null);
  }, []);
  const onFocus = (event: FocusEvent<HTMLElement>) => {
    const target = event.target;
    // `:focus-visible` also matches a text field a pointer focused, so the
    // modality reader decides: only keyboard focus counts.
    if (
      !isEnabled ||
      !isElement(target) ||
      !target.matches(':focus-visible') ||
      readModality() !== 'keyboard'
    ) {
      return;
    }
    setCutText(
      cutTextFor(anchorRef, measureRef, target, yieldsToCallerTooltip),
    );
  };
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (!(isElement(next) && anchorRef.current?.contains(next))) {
      hide();
    }
  };
  return {
    tooltip:
      isEnabled && cutText != null ? (
        <UndescribedTooltip
          anchorRef={anchorRef}
          content={cutText}
          isOpen
          onHide={hide}
        />
      ) : null,
    onFocus,
    onBlur,
    onPointerDown: hide,
  };
}
