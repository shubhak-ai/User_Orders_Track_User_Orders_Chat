/**
 * Confidence thresholds that control automation vs. user confirmation.
 *
 * These values are referenced by the Automation & Decision Engine.
 * When an intent's confidence falls below CONFIRM_THRESHOLD, the system
 * downgrades from auto-execution to suggestion mode (user story #70).
 */

/** Above this: auto-execute the intent */
export const AUTO_EXECUTE_THRESHOLD = 0.85;

/** Between CONFIRM and AUTO_EXECUTE: show user for confirmation */
export const CONFIRM_THRESHOLD = 0.6;

/** Below CONFIRM: ask for clarification, don't even suggest */
export const CLARIFY_THRESHOLD = 0.3;

/** Emotion confidence below which we ignore emotion signals */
export const EMOTION_MIN_CONFIDENCE = 0.5;

/** Max iterations for agent reasoning loop before forcing exit */
export const MAX_AGENT_ITERATIONS = 8;

/** Max tools an agent can invoke in a single reasoning session */
export const MAX_TOOL_CALLS_PER_SESSION = 15;
