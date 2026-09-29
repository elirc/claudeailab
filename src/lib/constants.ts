export const DEFAULT_DIMENSIONS = [
  'code_quality', 'speed', 'correctness', 'autonomy', 'architecture', 'learning_value'
] as const;

export const DIMENSION_LABELS: Record<string, string> = {
  code_quality: 'Code Quality',
  speed: 'Speed',
  correctness: 'Correctness',
  autonomy: 'Autonomy',
  architecture: 'Architecture',
  learning_value: 'Learning Value',
};

export const STATUS_OPTIONS = ['planned', 'active', 'completed', 'archived'] as const;
export const LOG_TYPES = ['observation', 'insight', 'problem', 'breakthrough', 'decision'] as const;
export const SKILL_CATEGORIES = ['tools', 'techniques', 'patterns'] as const;

export const STATUS_COLORS: Record<string, string> = {
  planned: 'bg-slate-600 text-slate-100',
  active: 'bg-blue-600 text-blue-100',
  completed: 'bg-green-600 text-green-100',
  archived: 'bg-gray-600 text-gray-100',
};

export const LOG_TYPE_COLORS: Record<string, string> = {
  observation: 'bg-gray-600 text-gray-100',
  insight: 'bg-blue-600 text-blue-100',
  problem: 'bg-red-600 text-red-100',
  breakthrough: 'bg-green-600 text-green-100',
  decision: 'bg-purple-600 text-purple-100',
};

export const TOOL_COLORS: Record<string, string> = {
  'Claude Code': 'bg-orange-600/20 text-orange-300 border-orange-600/50',
  'Cursor': 'bg-purple-600/20 text-purple-300 border-purple-600/50',
  'Copilot': 'bg-sky-600/20 text-sky-300 border-sky-600/50',
  'Aider': 'bg-emerald-600/20 text-emerald-300 border-emerald-600/50',
  'ChatGPT': 'bg-teal-600/20 text-teal-300 border-teal-600/50',
};
