/* iPad ChatGPT handoff for SpeakBuild.
   No API keys, local companion, pairing code, or hosted subscription token.
   The user runs the prompt in their own ChatGPT session and imports the JSON result. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const set = message => { const el = $('handoffStatus'); if (el) el.textContent = message; };
  const schema = `Return ONLY one valid JSON object, without Markdown fences or commentary, with this shape:
{"projectName":"...","projectType":"web|api|desktop|mobile|game|library|cli|full-stack|software","summary":"...","requirements":["..."],"plan":["..."],"tests":["..."],"files":[{"name":"relative/path","content":"complete file contents"}]}
Rules: create real working software, not a mockup; implement the requested interactions, validation, loading and error states; web projects must include index.html; Node projects must include a valid package.json; use relative safe file paths; do not include secrets; preserve all existing features when updating; return the COMPLETE final file set.`;
  async function copyPrompt(kind) {
    const prompt = ($('prompt')?.value || '').trim();
    if (prompt.length < 4) { $('message').textContent = 'Describe what you want to build or repair first.'; return; }
    const current = Array.isArray(project.files) ? project.files : [];
    const context = current.length ? `\n\nCURRENT PROJECT FILES:\n${JSON.stringify(current)}` : '';
    const checks = kind === 'repair' ? `\n\nCURRENT CHECK RESULTS:\n${$('checks')?.textContent || 'No checks recorded.'}` : '';
    const action = kind === 'repair'
      ? `Repair the existing project. Find root causes, make the smallest safe corrections, and preserve all working behavior. User's repair direction: ${prompt}`
      : kind === 'workflow'
        ? `Run a careful multi-step software development process: clarify requirements from the request, plan architecture, implement the complete project, review for defects, and return corrected final files. Request: ${prompt}`
        : current.length
          ? `Update this existing project to meet the request while preserving all current functionality. Request: ${prompt}`
          : `Build a complete working software project from this request: ${prompt}`;
    const text = `${schema}\n\nTASK:\n${action}${context}${checks}`;
    try {
      await navigator.clipboard.writeText(text);
      $('message').textContent = 'Request copied. Open ChatGPT, paste it into a chat, and ask it to return the JSON only.';
      set('Request copied to clipboard. Switch to ChatGPT, paste it, then bring the JSON response back here.');
    } catch {
      const temp = document.createElement('textarea');
      temp.value = text; temp.style.position = 'fixed'; temp.style.opacity = '0';
      document.body.append(temp); temp.select();
      const ok = document.execCommand('copy'); temp.remove();
      if (ok) {
        $('message').textContent = 'Request copied. Open ChatGPT and paste it into a chat.';
        set('Request copied. Switch to ChatGPT, paste it, then bring the JSON response back here.');
      } else {
        const box = $('promptCopyOutput'); box.hidden = false; box.value = text; box.focus(); box.select();
        set('Clipboard access was blocked. The request text is displayed and selected above; copy it manually.');
      }
    }
  }
  function parseResponse(raw) {
    let value = String(raw || '').trim();
    const fenced = value.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    if (fenced) value = fenced[1];
    const result = JSON.parse(value);
    if (!result || !Array.isArray(result.files) || !result.files.length || result.files.length > 40) throw new Error('The response must contain a files array with 1–40 files.');
    const seen = new Set(); let total = 0;
    for (const file of result.files) {
      const name = String(file.name || '').replace(/\\/g, '/').replace(/^\/+/, '');
      if (!name || name.split('/').some(part => !part || part === '.' || part === '..') || name.includes(':') || seen.has(name)) throw new Error(`Invalid or duplicate file path: ${name}`);
      if (typeof file.content !== 'string') throw new Error(`File ${name} has no text content.`);
      seen.add(name); total += new TextEncoder().encode(file.content).length;
      if (total > 1_000_000) throw new Error('The imported project exceeds 1 MB.');
    }
    if (!seen.has('index.html') && !seen.has('package.json') && !seen.has('README.md')) throw new Error('The response has no recognizable project entry point.');
    if (seen.has('package.json')) JSON.parse(result.files.find(f => f.name === 'package.json').content);
    return result;
  }
  $('build').onclick = () => copyPrompt('build');
  $('runWorkflow').onclick = () => copyPrompt('workflow');
  $('repair').onclick = () => {
    if (!project.files?.length) { $('message').textContent = 'Create or import a project before preparing an AI repair request.'; return; }
    copyPrompt('repair');
  };
  $('applyAIResult').onclick = async () => {
    try {
      const result = parseResponse($('aiResult').value);
      await applyAIResult(result, project.files?.length ? 'ChatGPT updated project' : 'ChatGPT generated project');
      set(`Imported ${result.files.length} validated files. Review the preview and run SpeakBuild checks.`);
    } catch (error) {
      set(`Could not apply response: ${error.message}`);
    }
  };
  const status = $('status');
  if (status) status.textContent = 'Free iPad browser workspace';
  set('Ready. Copy a request, use ChatGPT in another tab, then paste its JSON response here.');
})();