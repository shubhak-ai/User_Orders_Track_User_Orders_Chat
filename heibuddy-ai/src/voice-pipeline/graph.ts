import { StateGraph, START, END } from '@langchain/langgraph';
import { VoiceState, type VoiceStateType } from './state';
import {
  wakewordNode,
  understandNode,
  respondNode,
  confirmYesNoNode,
  confirmRespondNode,
  clarifyNode,
  followupUnderstandNode,
} from './nodes';

function routeByType(state: VoiceStateType): string {
  return state.requestType;
}

function routeAfterUnderstand(state: VoiceStateType): string {
  if (state.error) return 'respond';
  if (state.needsClarification) return 'clarify';
  return 'respond';
}

const graph = new StateGraph(VoiceState)
  .addNode('wakeword', wakewordNode)
  .addNode('understand', understandNode)
  .addNode('respond', respondNode)
  .addNode('confirmYesNo', confirmYesNoNode)
  .addNode('confirmRespond', confirmRespondNode)
  .addNode('clarify', clarifyNode)
  .addNode('followupUnderstand', followupUnderstandNode)
  .addConditionalEdges(START, routeByType, {
    wakeword: 'wakeword',
    command: 'understand',
    confirmation: 'confirmYesNo',
    followup: 'followupUnderstand',
  })
  .addEdge('wakeword', END)
  .addConditionalEdges('understand', routeAfterUnderstand, {
    clarify: 'clarify',
    respond: 'respond',
  })
  .addEdge('respond', END)
  .addEdge('confirmYesNo', 'confirmRespond')
  .addEdge('confirmRespond', END)
  .addEdge('clarify', END)
  .addConditionalEdges('followupUnderstand', routeAfterUnderstand, {
    clarify: 'clarify',
    respond: 'respond',
  })
  .compile();

export { graph as voicePipeline };
