import { StateGraph, START, END } from '@langchain/langgraph';
import { MasterState, type MasterStateType } from './state';
import { engineRegistry } from '../engines/_base/engine-registry';
import { ENGINE_NAMES } from '../shared/constants/engine-names';
import { logger } from '../shared/utils/logger';
import { getTimeOfDay, getDayType } from '../shared/utils/time';
import {
  recordFailure,
  recordSuccess,
  shouldSkip,
} from '../engines/global-control-plane/global-control-plane.engine';
import type {
  IntentUnderstandingInput,
  IntentUnderstandingOutput,
} from '../engines/intent-understanding/intent-understanding.engine';
import type {
  ContextAwarenessInput,
  ContextAwarenessOutput,
} from '../engines/context-awareness/context-awareness.engine';
import type {
  EmotionToneInput,
  EmotionToneOutput,
} from '../engines/emotion-tone/emotion-tone.engine';

// ─── Nodes ─────────────────────────────────────────────────────

async function enrichContextNode(
  state: MasterStateType
): Promise<Partial<MasterStateType>> {
  const engineName = ENGINE_NAMES.CONTEXT_AWARENESS;

  if (shouldSkip(engineName)) {
    logger.warn('Context engine skipped (circuit open)', { engineName });
    return {
      context: {
        locale: state.detectedLanguage || 'en-IN',
        timeOfDay: getTimeOfDay() as 'morning' | 'afternoon' | 'evening' | 'night',
        dayType: getDayType() as 'weekday' | 'weekend' | 'holiday',
      },
    };
  }

  try {
    const engine = engineRegistry.getOrThrow<ContextAwarenessInput, ContextAwarenessOutput>(engineName);
    const result = await engine.process({
      requestId: state.requestId,
      userId: state.userId,
      sessionId: state.sessionId,
      data: {
        userId: state.userId || 'anonymous',
        sessionId: state.sessionId || state.requestId,
        detectedLanguage: state.detectedLanguage || 'en',
        text: state.text,
      },
    });

    if (result.success && result.data) {
      recordSuccess(engineName);
      return {
        context: {
          locale: result.data.requestContext.locale,
          timezone: result.data.requestContext.timezone,
          city: result.data.requestContext.city,
          timeOfDay: result.data.requestContext.timeOfDay as 'morning' | 'afternoon' | 'evening' | 'night',
          dayType: result.data.requestContext.dayType as 'weekday' | 'weekend' | 'holiday',
        },
        conversationHistory: result.data.conversationSummary,
      };
    }

    recordFailure(engineName);
  } catch (err) {
    recordFailure(engineName);
    logger.error('enrichContextNode failed', { error: err });
  }

  // Fallback
  return {
    context: {
      locale: state.detectedLanguage || 'en-IN',
      timeOfDay: getTimeOfDay() as 'morning' | 'afternoon' | 'evening' | 'night',
      dayType: getDayType() as 'weekday' | 'weekend' | 'holiday',
    },
  };
}

async function classifyIntentNode(
  state: MasterStateType
): Promise<Partial<MasterStateType>> {
  const intentEngineName = ENGINE_NAMES.INTENT_UNDERSTANDING;
  const emotionEngineName = ENGINE_NAMES.EMOTION_TONE;

  // Run Intent + Emotion engines in parallel
  const [intentResult, emotionResult] = await Promise.allSettled([
    (async () => {
      if (shouldSkip(intentEngineName)) return null;
      const engine = engineRegistry.getOrThrow<IntentUnderstandingInput, IntentUnderstandingOutput>(intentEngineName);
      return engine.process({
        requestId: state.requestId,
        userId: state.userId,
        data: {
          text: state.text,
          detectedLanguage: state.detectedLanguage || 'en',
          contextHints: state.context ? {
            timeOfDay: state.context.timeOfDay,
            dayType: state.context.dayType,
            city: state.context.city,
            locale: state.context.locale,
          } : undefined,
        },
      });
    })(),
    (async () => {
      if (shouldSkip(emotionEngineName)) return null;
      const engine = engineRegistry.getOrThrow<EmotionToneInput, EmotionToneOutput>(emotionEngineName);
      return engine.process({
        requestId: state.requestId,
        userId: state.userId,
        data: {
          text: state.text,
          detectedLanguage: state.detectedLanguage || 'en',
        },
      });
    })(),
  ]);

  const updates: Partial<MasterStateType> = {};

  // Process intent result
  if (intentResult.status === 'fulfilled' && intentResult.value?.success && intentResult.value.data) {
    recordSuccess(intentEngineName);
    const pi = intentResult.value.data.primaryIntent;
    updates.classifiedIntent = {
      intentId: pi.intentId,
      category: pi.category,
      confidence: pi.confidence,
      requiresToolUse: pi.requiresToolUse,
      isEmergency: pi.isEmergency,
      entities: pi.entities,
    };
    updates.confidenceLevel = pi.confidence;
  } else {
    if (intentResult.status === 'rejected' || (intentResult.status === 'fulfilled' && intentResult.value && !intentResult.value.success)) {
      recordFailure(intentEngineName);
    }
    updates.classifiedIntent = {
      intentId: 'unknown',
      category: 'general_query',
      confidence: 0.3,
      requiresToolUse: true,
      isEmergency: false,
      entities: {},
    };
    updates.confidenceLevel = 0.3;
  }

  // Process emotion result
  if (emotionResult.status === 'fulfilled' && emotionResult.value?.success && emotionResult.value.data) {
    recordSuccess(emotionEngineName);
    updates.emotionalState = {
      detected: emotionResult.value.data.emotionalState.detected,
      confidence: emotionResult.value.data.emotionalState.confidence,
      signals: emotionResult.value.data.emotionalState.signals,
    };
  } else {
    if (emotionResult.status === 'rejected' || (emotionResult.status === 'fulfilled' && emotionResult.value && !emotionResult.value.success)) {
      recordFailure(emotionEngineName);
    }
    updates.emotionalState = {
      detected: 'neutral',
      confidence: 0.3,
      signals: [],
    };
  }

  return updates;
}

async function agentReasonNode(
  _state: MasterStateType
): Promise<Partial<MasterStateType>> {
  // TODO: Call Agent Orchestration Engine (LangGraph sub-graph)
  return {
    agentResponse: {
      text: 'Agent reasoning not yet implemented.',
      toolsUsed: [],
      iterationCount: 0,
    },
  };
}

async function decideActionNode(
  _state: MasterStateType
): Promise<Partial<MasterStateType>> {
  // TODO: Call Automation & Decision Engine
  return {};
}

async function formatResponseNode(
  state: MasterStateType
): Promise<Partial<MasterStateType>> {
  // TODO: Call Voice Feedback Engine for tone adaptation
  const responseText =
    state.agentResponse?.text || 'I was unable to process your request.';

  return {
    agentResponse: {
      text: responseText,
      toolsUsed: state.agentResponse?.toolsUsed || [],
      iterationCount: state.agentResponse?.iterationCount || 0,
    },
  };
}

// ─── Routing Functions ───────────────────────────────────────

function routeAfterClassification(state: MasterStateType): string {
  if (state.classifiedIntent?.isEmergency) {
    return 'format_response';
  }
  if (
    (state.classifiedIntent?.confidence ?? 0) >= 0.7 &&
    !state.classifiedIntent?.requiresToolUse
  ) {
    return 'decide_action';
  }
  return 'agent_reason';
}

function routeAfterAgentReason(_state: MasterStateType): string {
  return 'decide_action';
}

// ─── Build Graph ─────────────────────────────────────────────

const graph = new StateGraph(MasterState)
  .addNode('enrich_context', enrichContextNode)
  .addNode('classify_intent', classifyIntentNode)
  .addNode('agent_reason', agentReasonNode)
  .addNode('decide_action', decideActionNode)
  .addNode('format_response', formatResponseNode)
  // Edges
  .addEdge(START, 'enrich_context')
  .addEdge('enrich_context', 'classify_intent')
  .addConditionalEdges('classify_intent', routeAfterClassification, {
    format_response: 'format_response',
    decide_action: 'decide_action',
    agent_reason: 'agent_reason',
  })
  .addConditionalEdges('agent_reason', routeAfterAgentReason, {
    decide_action: 'decide_action',
  })
  .addEdge('decide_action', 'format_response')
  .addEdge('format_response', END)
  .compile();

export { graph as masterGraph };
