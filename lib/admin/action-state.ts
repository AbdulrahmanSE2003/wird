export type ActionState = {
  error?: string
  success?: string
  fieldErrors?: Record<string, string>
}

export const INITIAL_ACTION_STATE: ActionState = {}
