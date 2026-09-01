/**
 * Monaco Editor Singleton
 * Provides global access to the active Monaco editor instance
 * so commands (Undo, Find, Comment, etc.) can trigger editor actions.
 */

let _editorInstance: any = null;

export function setEditorInstance(editor: any) {
  _editorInstance = editor;
}

export function getEditorInstance(): any {
  return _editorInstance;
}

/** Trigger a Monaco editor action by its action ID */
export function triggerEditorAction(actionId: string, args?: any) {
  if (_editorInstance) {
    _editorInstance.trigger('menu', actionId, args ?? null);
  }
}
