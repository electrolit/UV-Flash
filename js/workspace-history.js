/** In-memory list navigation. Each entry owns its editable data and radio snapshot. */
export class WorkspaceHistory {
  constructor(limit = 8) { this.limit=limit; this.previous=[]; this.next=[]; }
  copy(value) { return value === null ? null : structuredClone(value); }
  push(stack,value) { if(value){stack.push(this.copy(value));if(stack.length>this.limit)stack.shift();} }
  visit(current) { this.push(this.previous,current);this.next=[]; }
  back(current) { if(!this.previous.length)return null;this.push(this.next,current);return this.copy(this.previous.pop()); }
  forward(current) { if(!this.next.length)return null;this.push(this.previous,current);return this.copy(this.next.pop()); }
  hasUnsaved() { return [...this.previous,...this.next].some(state=>state.dirty); }
}
