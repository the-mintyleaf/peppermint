"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { useFormControls, useFormInstance } from "@peppermint/admin";
import type {
  ApplicantFormValues,
  ServerErrorBridge,
} from "./ApplicantForm.types";
import { applyServerErrors, stepsWithErrors } from "./ApplicantForm.utils";

/**
 * Hands the live form + step navigation to `ApplicantForm`'s submit handler,
 * which runs outside `FormWrapper`'s context, so a refused save can be laid
 * onto the fields that caused it and the user taken to that step.
 */
export function useServerErrorBridge(
  bridgeRef: RefObject<ServerErrorBridge | null>,
  stepFields: string[][],
) {
  const { form } = useFormInstance<ApplicantFormValues>();
  const { handleStepGo } = useFormControls();
  useEffect(() => {
    bridgeRef.current = {
      show: (error) => {
        const step = applyServerErrors(form, error, form.values, stepFields);
        if (step !== null) handleStepGo(step);
      },
    };
  }, [bridgeRef, form, handleStepGo, stepFields]);
}

/**
 * Takes the user to the step holding the errors a Submit just raised.
 *
 * With step jumping on, Submit can be pressed on the last step while a step
 * the user jumped past still fails its schema. `FormWrapper`'s Submit
 * validates the whole form and stops silently, so without this the button
 * would simply do nothing, with the reason on a step out of sight.
 *
 * Reacts only to a change in the error set that is not a pure clearing (a
 * blur or keystroke that fixed a field must never move anyone), and stays put
 * while the step on screen holds an error of its own: that one is in view.
 */
export function useRevealStepErrors(stepFields: string[][]) {
  const { form } = useFormInstance<ApplicantFormValues>();
  const { current, handleStepGo } = useFormControls();
  const previous = useRef(form.errors);
  const errors = form.errors;

  useEffect(() => {
    const before = previous.current;
    if (errors === before) return;
    previous.current = errors;

    const paths = Object.keys(errors);
    const beforeCount = Object.keys(before).length;
    const onlyCleared =
      paths.length < beforeCount && paths.every((path) => path in before);
    if (paths.length === 0 || onlyCleared) return;

    const steps = stepsWithErrors(paths, stepFields);
    if (steps.length === 0 || steps.includes(current)) return;
    handleStepGo(steps[0]);
  }, [errors, current, handleStepGo, stepFields]);
}
