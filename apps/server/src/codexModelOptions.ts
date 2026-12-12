import type {
  ModelSelection,
  ProviderOptionDescriptor,
  ServerProviderModel,
} from "@t3tools/contracts";
import {
  getModelSelectionBooleanOptionValue,
  getModelSelectionStringOptionValue,
} from "@t3tools/shared/model";

const CONTEXT_WINDOW_OPTION_ID = "contextWindow";

function parseContextWindow(value: string | undefined): number | undefined {
  if (value === undefined || !/^[1-9]\d*$/.test(value)) return undefined;
  const tokens = Number(value);
  return Number.isSafeInteger(tokens) ? tokens : undefined;
}

export function getCodexContextWindowOption(
  descriptors: ReadonlyArray<ProviderOptionDescriptor> | undefined,
) {
  const option = descriptors?.find(
    (descriptor) => descriptor.id === CONTEXT_WINDOW_OPTION_ID && descriptor.type === "select",
  );
  if (
    option?.type !== "select" ||
    option.options.length < 2 ||
    option.options.some((choice) => parseContextWindow(choice.id) === undefined)
  ) {
    return undefined;
  }
  return option;
}

export function getCodexContextWindowOverride(
  models: ReadonlyArray<ServerProviderModel>,
  selection: ModelSelection | undefined,
): number | undefined {
  const model = models.find(({ slug }) => slug === selection?.model);
  const option = getCodexContextWindowOption(model?.capabilities?.optionDescriptors);
  if (option === undefined) return undefined;

  const selected = getModelSelectionStringOptionValue(selection, CONTEXT_WINDOW_OPTION_ID);
  const choice = option.options.find(({ id }) => id === selected);
  const defaultChoice =
    option.options.find(({ id }) => id === option.currentValue) ??
    option.options.find(({ isDefault }) => isDefault);
  return parseContextWindow(choice?.id ?? defaultChoice?.id);
}

export function getCodexServiceTierOptionValue(
  modelSelection: ModelSelection | null | undefined,
): string | undefined {
  return (
    getModelSelectionStringOptionValue(modelSelection, "serviceTier") ??
    (getModelSelectionBooleanOptionValue(modelSelection, "fastMode") === true ? "fast" : undefined)
  );
}
