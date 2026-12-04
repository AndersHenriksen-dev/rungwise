import { drawValues, evaluate, renderText } from "@rungwise/engine";
import type { TemplateTools } from "./present";

/** The engine's template evaluator, as the presenter takes it. */
export const TEMPLATE_TOOLS: TemplateTools = { drawValues, renderText, evaluate };
