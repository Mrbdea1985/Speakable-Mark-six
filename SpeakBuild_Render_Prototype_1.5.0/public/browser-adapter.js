/* SpeakBuild iPad browser adapter.
   Browser-only workspace. Does not request a local pairing code or claim hosted AI access. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const gate = $('accountGate'); if (gate) gate.hidden = true;
  const manager = document.querySelector('.projectManager'); if (manager) manager.hidden = true;
  for (const id of ['newNativeProject','refreshProjects','openProjectsFolder','installDependencies','runLocal','stopLocal','sendRuntimeRepair']) {
    const el = $(id); if (el) el.disabled = true;
  }
  const execution = document.querySelector('.execution');
  if (execution) {
    const note = document.createElement('p');
    note.className = 'small browser-runtime-note';
    note.textContent = 'iPad limitation: this browser workspace cannot run Node.js packages or desktop processes. Use the source editor, preview, project save, and ZIP export here.';
    execution.prepend(note);
  }
  const title = $('connectionTitle');
  const status = $('connectionStatus');
  if (title) title.textContent = 'iPad browser workspace ready';
  if (status) status.textContent = 'No pairing code or computer required. For AI generation, use the manual ChatGPT handoff below. Direct hosted subscription integration is not connected.';
  for (const id of ['build','runWorkflow','repair','test','runQA','runIntelligentDiagnostics','runWorkflowTests','applyAIResult']) {
    const el = $(id); if (el) el.disabled = false;
  }
  const model = $('modelSelect');
  if (model) {
    model.replaceChildren(new Option('Manual ChatGPT handoff','manual-chatgpt'));
    model.disabled = true;
  }
  const usage = $('manageUsage'); if (usage) usage.hidden = true;
  const disconnect = $('disconnectChatGPT'); if (disconnect) disconnect.hidden = true;
  const statusLabel = $('status'); if (statusLabel) statusLabel.textContent = 'Free iPad browser workspace';
  const note = document.createElement('p');
  note.className = 'small browser-runtime-note';
  note.setAttribute('role','note');
  note.textContent = 'Projects are saved in this browser on this iPad. Use Export project data or Download source ZIP for backups. AI requests are copied to your own ChatGPT session and results are imported manually. No API key is used.';
  document.querySelector('main')?.prepend(note);
})();