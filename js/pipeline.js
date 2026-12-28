// pipeline.js — pure pipeline model + YAML export, shared by page and tests.
(function (root) {
  'use strict';

  var DEFAULT_PIPELINE = [
    { name: 'Build', steps: ['npm install', 'npm run build'] },
    { name: 'Test', steps: ['npm test'] },
    { name: 'Deploy', steps: ['docker build', 'docker push'] }
  ];

  function clone(pipeline) {
    return pipeline.map(function (s) {
      return { name: s.name, steps: s.steps.slice() };
    });
  }

  // Returns an error string, or null when the stage name is usable.
  function validateStageName(name, pipeline, ignoreIndex) {
    var trimmed = String(name == null ? '' : name).trim();
    if (!trimmed) return 'Stage name cannot be empty.';
    if (trimmed.length > 60) return 'Stage name is too long (max 60 characters).';
    var duplicate = pipeline.some(function (s, i) {
      return i !== ignoreIndex && s.name.toLowerCase() === trimmed.toLowerCase();
    });
    if (duplicate) return 'A stage with that name already exists.';
    return null;
  }

  function validateStep(step) {
    var trimmed = String(step == null ? '' : step).trim();
    if (!trimmed) return 'Step cannot be empty.';
    if (trimmed.length > 200) return 'Step is too long (max 200 characters).';
    return null;
  }

  // YAML double-quoted scalar: safe for colons, hashes, quotes, leading
  // indicators and anything else a user can type into a stage/step.
  function yamlQuote(value) {
    return '"' + String(value)
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n')
      .replace(/\r/g, '\\r')
      .replace(/\t/g, '\\t') + '"';
  }

  function toYaml(pipeline) {
    if (!pipeline.length) return '# (empty pipeline)\n';
    return pipeline.map(function (stage) {
      var lines = [yamlQuote(stage.name) + ':', '  steps:'];
      if (!stage.steps.length) lines[1] = '  steps: []';
      stage.steps.forEach(function (s) { lines.push('    - ' + yamlQuote(s)); });
      return lines.join('\n');
    }).join('\n\n') + '\n';
  }

  // Parse persisted JSON defensively; anything unexpected -> defaults.
  function parseStored(raw) {
    try {
      var data = JSON.parse(raw);
      if (!Array.isArray(data)) return clone(DEFAULT_PIPELINE);
      var clean = data.filter(function (s) {
        return s && typeof s.name === 'string' && Array.isArray(s.steps);
      }).map(function (s) {
        return {
          name: s.name.slice(0, 60),
          steps: s.steps.filter(function (x) { return typeof x === 'string'; })
            .map(function (x) { return x.slice(0, 200); })
        };
      });
      return clean.length ? clean : clone(DEFAULT_PIPELINE);
    } catch (e) {
      return clone(DEFAULT_PIPELINE);
    }
  }

  var api = {
    DEFAULT_PIPELINE: DEFAULT_PIPELINE, clone: clone,
    validateStageName: validateStageName, validateStep: validateStep,
    yamlQuote: yamlQuote, toYaml: toYaml, parseStored: parseStored
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Pipeline = api;
})(typeof window !== 'undefined' ? window : globalThis);
